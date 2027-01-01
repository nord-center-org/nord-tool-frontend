/** Cofre do histórico do clipboard (SPEC-40 E036, parte 1): cifra a lista com AES-GCM e uma chave que não sai do aparelho. */
import { lerLista, type ItemClipboard } from "./historicoClipboard.ts";

export interface Cifrado { iv: Uint8Array<ArrayBuffer>; dados: ArrayBuffer }

export const novaChave = () => crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);

export async function cifrar(chave: CryptoKey, lista: ItemClipboard[]): Promise<Cifrado> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chave, new TextEncoder().encode(JSON.stringify(lista)));
  return { iv, dados };
}

export async function decifrar(chave: CryptoKey, c: Cifrado): Promise<ItemClipboard[]> {
  const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: c.iv }, chave, c.dados);
  return lerLista(JSON.parse(new TextDecoder().decode(claro)));
}

const LOJA = "cofre";

/** Guarda a chave (não exportável) e a lista cifrada no IndexedDB do aparelho, separado por conta. */
export function cofreClipboard(conta: number) {
  if (!Number.isSafeInteger(conta) || conta <= 0) throw new Error("Conta inválida.");
  const abrir = () => new Promise<IDBDatabase>((resolve, reject) => {
    const pedido = indexedDB.open(`nordtool-clipboard-${conta}`, 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(LOJA);
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
  const op = async <T,>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => {
    const db = await abrir();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(LOJA, modo);
        const req = fn(tx.objectStore(LOJA));
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error ?? new Error("O armazenamento do aparelho não confirmou a operação."));
      });
    } finally { db.close(); }
  };
  const chave = async () => {
    const atual = await op<CryptoKey | undefined>("readonly", s => s.get("chave"));
    if (atual) return atual;
    const nova = await novaChave();
    await op("readwrite", s => s.put(nova, "chave"));
    return nova;
  };
  return {
    async ler(): Promise<ItemClipboard[]> {
      const c = await op<Cifrado | undefined>("readonly", s => s.get("lista"));
      if (!c) return [];
      try { return await decifrar(await chave(), c); } catch { return []; }
    },
    async gravar(lista: ItemClipboard[]) { const c = await cifrar(await chave(), lista); await op("readwrite", s => s.put(c, "lista")); },
    /** Apaga a lista e a chave: o que estava guardado deixa de poder ser lido. */
    async apagarTudo() { await op("readwrite", s => s.clear()); },
  };
}
