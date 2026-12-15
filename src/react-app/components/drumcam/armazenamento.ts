/**
 * Armazenamento do Drumcam ao vivo no próprio aparelho (IndexedDB):
 * - "galeria": vídeos e fotos do estúdio e do monitoramento, para assistir sem baixar;
 * - "partes": pedaços da gravação em alta qualidade da câmera (gravados a cada segundo, para não estourar a memória
 *   do celular numa gravação longa);
 * - "faixas" (v5): o vídeo de cada câmera separado e os áudios importados no editor;
 * - "edicoes" (v5): o projeto do editor de cada vídeo (cortes, layouts, mixagem, textos), para continuar depois.
 */
import type { Camada, Canal, Filtro, Formato } from "@/react-app/utils/drumcamAoVivo";

import { contaGaleria, elegivelNuvem, enviarGravacaoNuvem, podeEnviarGravacoes } from "./gravacoesNuvem";

const BANCO = "nordtool-drumcam";
const VERSAO = 2;

/** Drumcam v5: o vídeo de cada câmera, guardado junto da gravação, para o editor montar de novo. */
export interface Multicam {
  faixas: { camera: string; nome: string; faixaId: string; /** Segundo do arquivo da câmera que é o 0 da gravação. */ inicio: number }[];
  camadas: Camada[];
  filtros: Record<string, Filtro>;
  canais: Record<string, Canal>;
  formato: Formato;
  /** Trocas de layout feitas durante a gravação (segundos desde o começo), para o editor começar igual ao ao vivo. */
  trocas?: { t: number; camadas: Camada[] }[];
  /** Drumcam v6: música de fundo que tocou na gravação (o editor já abre com ela como áudio importado). */
  musica?: MusicaGravada;
  /** Drumcam v8: trilhas de áudio isoladas (metrônomo e cada participante da Sala de Voz). */
  audios?: FaixaAudioGravada[];
}

/** `inicio`: segundo do arquivo que é o 0 da gravação (negativo: a trilha começou depois). */
export interface FaixaAudioGravada { id: string; tipo: "metronomo" | "participante" | "camera" | "mesa"; nome: string; faixaId: string; inicio: number }

/** Drumcam v6: a música de fundo de uma gravação. `deslocamento`: segundo da música no 0 da gravação. */
export interface MusicaGravada {
  faixaId: string; nome: string; deslocamento: number; volume: number;
  /** Drumcam v8: atraso das câmeras compensado na gravação (segundos); já descontado do `deslocamento`. */
  atraso?: number;
}

export interface ItemGaleria {
  id: string;
  conta?: number;
  tipo: "video" | "foto";
  nome: string;
  origem: "estudio" | "montagem" | "movimento" | "foto" | "clipe" | "edicao";
  camera?: string;
  criadoEm: number;
  duracao?: number;
  tamanho: number;
  mime: string;
  blob: Blob;
  miniatura?: string;
  multicam?: Multicam;
}

let aberto: Promise<IDBDatabase> | null = null;
function banco(): Promise<IDBDatabase> {
  if (!aberto) {
    aberto = new Promise((ok, erro) => {
      const r = indexedDB.open(BANCO, VERSAO);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains("galeria")) db.createObjectStore("galeria", { keyPath: "id" });
        if (!db.objectStoreNames.contains("partes")) db.createObjectStore("partes", { keyPath: ["sessao", "n"] });
        if (!db.objectStoreNames.contains("faixas")) db.createObjectStore("faixas", { keyPath: "id" });
        if (!db.objectStoreNames.contains("edicoes")) db.createObjectStore("edicoes", { keyPath: "id" });
      };
      r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); aberto = null; }; ok(r.result); };
      r.onerror = () => { aberto = null; erro(r.error); };
    });
  }
  return aberto;
}

function pedido<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
}

async function loja(nome: "galeria" | "partes" | "faixas" | "edicoes", modo: IDBTransactionMode) {
  return (await banco()).transaction(nome, modo).objectStore(nome);
}

function confirmarTransacao(tx: IDBTransaction): Promise<void> {
  return new Promise((ok, erro) => {
    tx.oncomplete = () => ok();
    tx.onabort = () => erro(tx.error ?? new Error("Transação interrompida."));
  });
}

export const galeria = {
  async listar(): Promise<ItemGaleria[]> {
    const itens = await pedido((await loja("galeria", "readonly")).getAll()) as ItemGaleria[];
    const conta = contaGaleria();
    return itens.filter(i => i.conta === undefined || i.conta === conta).sort((a, b) => b.criadoEm - a.criadoEm);
  },
  async salvar(item: ItemGaleria) {
    const conta = contaGaleria();
    const comDono = { ...item, conta: item.conta ?? conta };
    const tx = (await banco()).transaction("galeria", "readwrite");
    const fim = confirmarTransacao(tx);
    tx.objectStore("galeria").put(comDono);
    await fim;
    notificar();
    if (conta && contaGaleria() === conta && podeEnviarGravacoes() && elegivelNuvem(comDono)) {
      void enviarGravacaoNuvem(comDono).catch(() => { /* A Galeria oferece nova tentativa e preserva o original. */ });
    }
  },
  async renomear(id: string, nome: string) {
    const l = await loja("galeria", "readwrite");
    const item = await pedido(l.get(id)) as ItemGaleria | undefined;
    if (item) await pedido(l.put({ ...item, nome }));
    notificar();
  },
  async ler(id: string): Promise<ItemGaleria | undefined> { return await pedido((await loja("galeria", "readonly")).get(id)) as ItemGaleria | undefined; },
  /** Apaga o item e o que é só dele: as câmeras separadas, o projeto do editor e o áudio importado nele. */
  async apagar(id: string) {
    const tx = (await banco()).transaction(["galeria", "edicoes", "faixas"], "readwrite");
    const fim = confirmarTransacao(tx);
    const g = tx.objectStore("galeria"), e = tx.objectStore("edicoes"), f = tx.objectStore("faixas");
    const item = g.get(id), edicao = e.get(id);
    edicao.onsuccess = () => {
      const take = item.result as ItemGaleria | undefined;
      const salvo = edicao.result as EdicaoGuardada | undefined;
      const ids = new Set([...(take?.multicam?.faixas.map(x => x.faixaId) ?? []),
        ...(take?.multicam?.audios?.map(x => x.faixaId) ?? []),
        ...(take?.multicam?.musica ? [take.multicam.musica.faixaId] : []), ...(salvo?.faixas ?? [])]);
      ids.forEach(faixaId => f.delete(faixaId));
      e.delete(id);
      g.delete(id);
    };
    await fim;
    notificar();
  },
};

/** Drumcam v5: arquivos guardados à parte (câmera separada, áudio da mesa). */
export const faixas = {
  async guardar(id: string, blob: Blob) { await pedido((await loja("faixas", "readwrite")).put({ id, blob })); },
  async ler(id: string): Promise<Blob | null> { return ((await pedido((await loja("faixas", "readonly")).get(id))) as { blob: Blob } | undefined)?.blob ?? null; },
  async apagar(id: string) { await pedido((await loja("faixas", "readwrite")).delete(id)); },
};

/** Drumcam v5: projeto do editor de cada vídeo (pelo id do item da galeria). */
export interface EdicaoGuardada { id: string; projeto: unknown; atualizadoEm: number; /** Faixas importadas no editor (apagam junto). */ faixas: string[] }
export const edicoes = {
  async ler(id: string): Promise<EdicaoGuardada | undefined> { return await pedido((await loja("edicoes", "readonly")).get(id)) as EdicaoGuardada | undefined; },
  async guardar(e: EdicaoGuardada) {
    const db = await banco();
    await new Promise<void>((ok, erro) => {
      const tx = db.transaction("edicoes", "readwrite");
      tx.oncomplete = () => ok();
      tx.onabort = () => erro(tx.error ?? new Error("O salvamento foi interrompido."));
      tx.objectStore("edicoes").put(e);
    });
  },
  async apagar(id: string) { await pedido((await loja("edicoes", "readwrite")).delete(id)); },
};

/** Avisa as telas abertas (estúdio, monitoramento, galeria) que a galeria mudou. */
const ouvintes = new Set<() => void>();
function notificar() { for (const f of ouvintes) f(); }
export function aoMudarGaleria(f: () => void) { ouvintes.add(f); return () => { ouvintes.delete(f); }; }

/** Partes da gravação em alta qualidade, na câmera. */
export const partes = {
  async guardar(sessao: string, n: number, blob: Blob) {
    const tx = (await banco()).transaction("partes", "readwrite");
    const fim = confirmarTransacao(tx);
    tx.objectStore("partes").put({ sessao, n, blob });
    await fim;
  },
  async juntar(sessao: string, mime: string): Promise<Blob> {
    const faixa = IDBKeyRange.bound([sessao, 0], [sessao, Number.MAX_SAFE_INTEGER]);
    const lista = await pedido((await loja("partes", "readonly")).getAll(faixa)) as { n: number; blob: Blob }[];
    return new Blob(lista.sort((a, b) => a.n - b.n).map(p => p.blob), { type: mime });
  },
  async apagar(sessao: string) {
    const faixa = IDBKeyRange.bound([sessao, 0], [sessao, Number.MAX_SAFE_INTEGER]);
    await pedido((await loja("partes", "readwrite")).delete(faixa));
  },
  /** Apaga gravações antigas que ficaram (sobra de uma câmera que caiu no meio). */
  async limparMenos(sessaoAtual: string | null) {
    const l = await loja("partes", "readwrite");
    const chaves = await pedido(l.getAllKeys()) as [string, number][];
    for (const [s, n] of chaves) if (s !== sessaoAtual) l.delete([s, n]);
  },
};

export const idAleatorio = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
