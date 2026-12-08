import type { PaginaPdf } from "./editorPdf";

type AlteracaoImagem = { bytes: Uint8Array; tipo: "png" | "jpg" } | { remover: true };
export type Alteracoes = Record<number, {
  textos: Record<string, { texto: string; escala: number }>;
  imagens: Record<string, AlteracaoImagem>;
}>;
export type ModoPdf = "uma" | "continuo" | "duas";
export type EstadoRascunhoPdf = { paginas: PaginaPdf[]; indice: number; alteracoes: Alteracoes; modo: ModoPdf; zoom: number };
export type ResumoRascunhoPdf = { id: string; nome: string; atualizado: number };

const ORIGINAL = "originais";
const ESTADO = "estados";
const LISTA = "lista";

export function rascunhosPdfLocais(conta: number) {
  if (!Number.isSafeInteger(conta) || conta <= 0) throw new Error("Conta inválida.");
  function abrir(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const pedido = indexedDB.open("nordtool-pdf-rascunhos-" + conta, 1);
      pedido.onupgradeneeded = () => {
        for (const loja of [ORIGINAL, ESTADO, LISTA]) pedido.result.createObjectStore(loja);
      };
      pedido.onsuccess = () => resolve(pedido.result);
      pedido.onerror = () => reject(pedido.error);
    });
  }
  async function operar<T>(lojas: string[], modo: IDBTransactionMode, fn: (tx: IDBTransaction) => () => T): Promise<T> {
    const db = await abrir();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(lojas, modo);
        tx.onabort = () => reject(tx.error ?? new Error("O armazenamento local não confirmou a operação."));
        let resultado: () => T;
        try { resultado = fn(tx); } catch (erro) { tx.abort(); reject(erro); return; }
        tx.oncomplete = () => resolve(resultado());
      });
    } finally { db.close(); }
  }
  return {
    listar: () => operar([LISTA], "readonly", tx => {
      const req = tx.objectStore(LISTA).getAll() as IDBRequest<ResumoRascunhoPdf[]>;
      return () => req.result.sort((a, b) => b.atualizado - a.atualizado);
    }),
    ler: (id: string) => operar([ORIGINAL, ESTADO], "readonly", tx => {
      const original = tx.objectStore(ORIGINAL).get(id) as IDBRequest<Blob | undefined>;
      const estado = tx.objectStore(ESTADO).get(id) as IDBRequest<EstadoRascunhoPdf | undefined>;
      return () => estado.result && original.result ? { estado: estado.result, original: original.result } : null;
    }),
    guardar: (resumo: ResumoRascunhoPdf, estado: EstadoRascunhoPdf, original?: Blob) =>
      operar([ORIGINAL, ESTADO, LISTA], "readwrite", tx => {
        const originais = tx.objectStore(ORIGINAL);
        if (original) originais.put(original, resumo.id);
        else {
          const existe = originais.getKey(resumo.id);
          // Nunca recriar um rascunho que foi apagado em outra aba.
          existe.onsuccess = () => { if (existe.result === undefined) tx.abort(); };
        }
        tx.objectStore(ESTADO).put(estado, resumo.id);
        tx.objectStore(LISTA).put(resumo, resumo.id);
        return () => undefined;
      }),
    excluir: (id: string) => operar([ORIGINAL, ESTADO, LISTA], "readwrite", tx => {
      for (const loja of [ORIGINAL, ESTADO, LISTA]) tx.objectStore(loja).delete(id);
      return () => undefined;
    }),
  };
}
