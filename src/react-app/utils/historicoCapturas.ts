/** Histórico da Captura anotada (SPEC-40 E040, parte 1): as últimas capturas, só neste aparelho e separadas por conta. */
export const LIMITE_HISTORICO = 30;
export const LEGENDA_CAPTURA_MAX = 300;

export interface ResumoCaptura { id: string; criado: number; largura: number; altura: number; miniatura: Blob }

/** Quem sai quando a lista passa do limite: as mais antigas. */
export function quaisSaem(lista: Pick<ResumoCaptura, "id" | "criado">[], limite = LIMITE_HISTORICO): string[] {
  return [...lista].sort((a, b) => b.criado - a.criado).slice(Math.max(0, limite)).map(x => x.id);
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");
export function tituloDaCaptura(criado: number): string {
  const d = new Date(criado);
  return `Captura de ${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()} às ${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
}

/** Legenda da foto no diário: o texto de quem envia ou o título da captura, no limite do diário. */
export function legendaDaCaptura(texto: string, criado: number, limite = LEGENDA_CAPTURA_MAX): string {
  const t = texto.replace(/\s+/g, " ").trim() || tituloDaCaptura(criado);
  return t.length <= limite ? t : `${t.slice(0, limite - 1).trimEnd()}…`;
}

/** Tamanho da miniatura mantendo a proporção. */
export function tamanhoMiniatura(largura: number, altura: number, lado = 240): { w: number; h: number } {
  const e = Math.min(1, lado / Math.max(largura, altura, 1));
  return { w: Math.max(1, Math.round(largura * e)), h: Math.max(1, Math.round(altura * e)) };
}

const IMAGENS = "imagens";
const LISTA = "lista";

export function historicoCapturasLocais(conta: number) {
  if (!Number.isSafeInteger(conta) || conta <= 0) throw new Error("Conta inválida.");
  const abrir = () => new Promise<IDBDatabase>((resolve, reject) => {
    const pedido = indexedDB.open(`nordtool-capturas-${conta}`, 1);
    pedido.onupgradeneeded = () => { for (const loja of [IMAGENS, LISTA]) pedido.result.createObjectStore(loja); };
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
  async function operar<T>(modo: IDBTransactionMode, fn: (tx: IDBTransaction) => () => T): Promise<T> {
    const db = await abrir();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction([IMAGENS, LISTA], modo);
        tx.onabort = () => reject(tx.error ?? new Error("O armazenamento do aparelho não confirmou a operação."));
        let resultado: () => T;
        try { resultado = fn(tx); } catch (erro) { tx.abort(); reject(erro); return; }
        tx.oncomplete = () => resolve(resultado());
      });
    } finally { db.close(); }
  }
  return {
    listar: () => operar("readonly", tx => {
      const req = tx.objectStore(LISTA).getAll() as IDBRequest<ResumoCaptura[]>;
      return () => req.result.sort((a, b) => b.criado - a.criado);
    }),
    ler: (id: string) => operar("readonly", tx => {
      const req = tx.objectStore(IMAGENS).get(id) as IDBRequest<Blob | undefined>;
      return () => req.result ?? null;
    }),
    guardar: (imagem: Blob, resumo: Omit<ResumoCaptura, "id">) => operar("readwrite", tx => {
      const novo: ResumoCaptura = { ...resumo, id: crypto.randomUUID() };
      const lista = tx.objectStore(LISTA), imagens = tx.objectStore(IMAGENS);
      imagens.put(imagem, novo.id); lista.put(novo, novo.id);
      const todos = lista.getAll() as IDBRequest<ResumoCaptura[]>;
      todos.onsuccess = () => { for (const id of quaisSaem(todos.result)) { lista.delete(id); imagens.delete(id); } };
      return () => novo;
    }),
    apagar: (id: string) => operar("readwrite", tx => { tx.objectStore(LISTA).delete(id); tx.objectStore(IMAGENS).delete(id); return () => undefined; }),
    apagarTodas: () => operar("readwrite", tx => { tx.objectStore(LISTA).clear(); tx.objectStore(IMAGENS).clear(); return () => undefined; }),
  };
}
export type HistoricoCapturas = ReturnType<typeof historicoCapturasLocais>;
