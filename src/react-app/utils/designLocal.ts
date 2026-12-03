/**
 * Design livre como ferramenta (grupo Ferramentas): o rascunho e as imagens ficam só neste aparelho (IndexedDB),
 * sem passar pelo servidor. Para guardar na conta, use a Placa livre em Placas.
 */
import { lerDesign, type Design } from "./design.ts";

const BANCO = "nordtool-design";
const IMAGENS = "imagens";
const RASCUNHOS = "rascunhos";
/** Imagens oferecidas na aba Imagens (as mais recentes). */
export const MAX_IMAGENS_LOCAIS = 60;

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const pedido = indexedDB.open(BANCO, 1);
    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains(IMAGENS)) db.createObjectStore(IMAGENS);
      if (!db.objectStoreNames.contains(RASCUNHOS)) db.createObjectStore(RASCUNHOS);
    };
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => falha(pedido.error);
  });
}

async function operar<T>(loja: string, modo: IDBTransactionMode, fazer: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  try {
    return await new Promise<T>((ok, falha) => {
      const pedido = fazer(db.transaction(loja, modo).objectStore(loja));
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => falha(pedido.error);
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

export async function guardarImagemLocal(arquivo: Blob): Promise<number> {
  const id = novoIdLocal();
  await operar(IMAGENS, "readwrite", s => s.put(arquivo, id));
  return id;
}

export async function lerImagemLocal(id: number): Promise<Blob> {
  const b = await operar<Blob | undefined>(IMAGENS, "readonly", s => s.get(id));
  if (!b) throw new Error("Imagem não encontrada neste aparelho");
  return b;
}

/** Ids das imagens guardadas, da mais nova para a mais velha. */
export function idsRecentes(ids: IDBValidKey[], max = MAX_IMAGENS_LOCAIS): number[] {
  return ids.filter((i): i is number => typeof i === "number").sort((a, b) => b - a).slice(0, max);
}

export async function imagensLocais(): Promise<number[]> {
  return idsRecentes(await operar(IMAGENS, "readonly", s => s.getAllKeys()));
}

export async function guardarRascunho(d: Design): Promise<void> {
  await operar(RASCUNHOS, "readwrite", s => s.put(JSON.stringify(d), "atual"));
}

export async function lerRascunho(): Promise<Design | null> {
  const bruto = await operar<string | undefined>(RASCUNHOS, "readonly", s => s.get("atual"));
  if (!bruto) return null;
  try {
    return lerDesign(JSON.parse(bruto));
  } catch {
    return null;
  }
}
