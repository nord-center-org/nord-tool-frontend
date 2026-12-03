/**
 * Caixinha v2: a planilha modelo de cada pessoa fica guardada neste aparelho (IndexedDB), com o mapeamento das
 * colunas. Não passa pelo servidor.
 */
import type { ConfigModelo } from "./planilhaModelo.ts";

export interface ModeloSalvo { nome: string; arquivo: Blob; config: ConfigModelo; salvoEm: number }

const BANCO = "nordtool-caixinha";
const LOJA = "modelos";

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const p = indexedDB.open(BANCO, 1);
    p.onupgradeneeded = () => { if (!p.result.objectStoreNames.contains(LOJA)) p.result.createObjectStore(LOJA); };
    p.onsuccess = () => ok(p.result);
    p.onerror = () => falha(p.error);
  });
}

async function operar<T>(modo: IDBTransactionMode, fazer: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  try {
    return await new Promise<T>((ok, falha) => {
      const r = fazer(db.transaction(LOJA, modo).objectStore(LOJA));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falha(r.error);
    });
  } finally {
    db.close();
  }
}

/** Uma chave por conta: no mesmo aparelho, cada pessoa tem o próprio modelo. */
export const chaveModelo = (idUsuario: number | string | null | undefined) => `modelo-${idUsuario ?? "anonimo"}`;

export const lerModelo = (idUsuario: number | string | null | undefined) =>
  operar<ModeloSalvo | undefined>("readonly", s => s.get(chaveModelo(idUsuario))).then(m => m ?? null);
export const salvarModelo = (idUsuario: number | string | null | undefined, m: ModeloSalvo) =>
  operar("readwrite", s => s.put(m, chaveModelo(idUsuario))).then(() => undefined);
export const apagarModelo = (idUsuario: number | string | null | undefined) =>
  operar("readwrite", s => s.delete(chaveModelo(idUsuario))).then(() => undefined);
