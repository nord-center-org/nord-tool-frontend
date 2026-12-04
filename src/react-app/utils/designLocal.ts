/**
 * Design livre como ferramenta (grupo Ferramentas): o rascunho e as imagens ficam só neste aparelho (IndexedDB),
 * sem passar pelo servidor. Cada conta tem o próprio armazenamento neste navegador.
 */
import { lerDesign, type Design } from "./design.ts";

/** O banco antigo (nordtool-design) não registrava dono; nunca é aberto, atribuído ou apagado aqui. */
export function nomeBancoDesignLocal(idUsuario: number): string {
  if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) throw new Error("Conta inválida para o Design livre");
  return `nordtool-design-conta-${idUsuario}`;
}
const IMAGENS = "imagens";
const RASCUNHOS = "rascunhos";
/** Imagens oferecidas na aba Imagens (as mais recentes). */
export const MAX_IMAGENS_LOCAIS = 60;

function abrir(nome: string): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const pedido = indexedDB.open(nome, 1);
    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains(IMAGENS)) db.createObjectStore(IMAGENS);
      if (!db.objectStoreNames.contains(RASCUNHOS)) db.createObjectStore(RASCUNHOS);
    };
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => falha(pedido.error);
  });
}

async function operar<T>(nome: string, loja: string, modo: IDBTransactionMode, fazer: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir(nome);
  try {
    return await new Promise<T>((ok, falha) => {
      const tx = db.transaction(loja, modo);
      const pedido = fazer(tx.objectStore(loja));
      // Um pedido pode ter sucesso e a transação ainda abortar antes de persistir.
      tx.oncomplete = () => ok(pedido.result);
      tx.onabort = () => falha(tx.error ?? pedido.error ?? new Error("Não foi possível guardar neste aparelho"));
    });
  } finally {
    db.close();
  }
}

let ultimoId = 0;
/** Id crescente (milissegundos), nunca repetido na mesma sessão. */
export function novoIdLocal(agora = Date.now()): number {
  ultimoId = Math.max(agora, ultimoId + 1);
  return ultimoId;
}

/** Ids das imagens guardadas, da mais nova para a mais velha. */
export function idsRecentes(ids: IDBValidKey[], max = MAX_IMAGENS_LOCAIS): number[] {
  return ids.filter((i): i is number => typeof i === "number").sort((a, b) => b - a).slice(0, max);
}

/** Operações vinculadas à conta já autenticada; não há fallback sem dono. */
export function armazenamentoDesignLocal(idUsuario: number) {
  const nome = nomeBancoDesignLocal(idUsuario);
  return {
    async guardarImagem(arquivo: Blob): Promise<number> {
      const id = novoIdLocal();
      await operar(nome, IMAGENS, "readwrite", s => s.put(arquivo, id));
      return id;
    },

    async lerImagem(id: number): Promise<Blob> {
      const b = await operar<Blob | undefined>(nome, IMAGENS, "readonly", s => s.get(id));
      if (!b) throw new Error("Imagem não encontrada para esta conta neste aparelho");
      return b;
    },

    async listarImagens(): Promise<number[]> {
      return idsRecentes(await operar(nome, IMAGENS, "readonly", s => s.getAllKeys()));
    },

    async guardarRascunho(d: Design): Promise<void> {
      await operar(nome, RASCUNHOS, "readwrite", s => s.put(JSON.stringify(d), "atual"));
    },

    async lerRascunho(): Promise<Design | null> {
      const bruto = await operar<string | undefined>(nome, RASCUNHOS, "readonly", s => s.get("atual"));
      return bruto ? lerDesign(JSON.parse(bruto)) : null;
    },
  };
}
