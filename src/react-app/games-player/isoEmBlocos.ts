/** Transporte da ISO em blocos limitados. Nao depende de React ou de uma conta real. */
export const ISO_BLOCO = 4 * 1024 ** 2;
export const ISO_MAXIMO = 9 * 1024 ** 3;
export type IsoManifesto = { bytes: number; hashes: readonly string[] };
export type ControleIso = {
  signal?: AbortSignal;
  progresso?: (gravados: number, total: number) => void;
};
const SHA = /^[0-9a-f]{64}$/;
const pausa = (c: ControleIso) => c.signal?.throwIfAborted();

export function contarBlocosIso(bytes: number): number {
  if (!Number.isSafeInteger(bytes) || bytes < 65536 || bytes > ISO_MAXIMO || bytes % 2048 !== 0) {
    throw new Error("Tamanho de ISO invalido.");
  }
  return Math.ceil(bytes / ISO_BLOCO);
}

export async function hashBlocoIso(bloco: Blob): Promise<string> {
  if (!bloco.size || bloco.size > ISO_BLOCO) throw new Error("Bloco de ISO fora do limite.");
  const hash = await crypto.subtle.digest("SHA-256", await bloco.arrayBuffer());
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

/** Confere cada pedaco do arquivo escolhido, inclusive os que ja estao no servidor. */
export async function enviarIsoEmBlocos(
  arquivo: Blob, remotos: readonly (string | null)[],
  enviar: (indice: number, bloco: Blob, hash: string) => Promise<void>, c: ControleIso = {},
): Promise<IsoManifesto> {
  const total = contarBlocosIso(arquivo.size);
  if (remotos.length > total || remotos.some(h => h !== null && !SHA.test(h))) throw new Error("Sessao de envio invalida.");
  const hashes: string[] = [];
  for (let i = 0; i < total; i++) {
    pausa(c);
    const fim = Math.min(arquivo.size, (i + 1) * ISO_BLOCO);
    const bloco = arquivo.slice(i * ISO_BLOCO, fim);
    const hash = await hashBlocoIso(bloco);
    pausa(c);
    if (remotos[i] != null && remotos[i] !== hash) throw new Error("Escolha a mesma ISO para retomar este envio.");
    if (remotos[i] == null) await enviar(i, bloco, hash);
    hashes.push(hash);
    c.progresso?.(fim, arquivo.size);
  }
  pausa(c);
  return { bytes: arquivo.size, hashes };
}

/** Entrega somente blocos integras ao cache do player; quem chama finaliza ou descarta o temporario. */
export async function receberIsoEmBlocos(
  manifesto: IsoManifesto, receber: (i: number) => Promise<Blob>,
  escrever: (bloco: Blob, inicio: number) => Promise<void>, c: ControleIso = {},
): Promise<void> {
  const total = contarBlocosIso(manifesto.bytes);
  if (manifesto.hashes.length !== total || manifesto.hashes.some(h => !SHA.test(h))) {
    throw new Error("Manifesto de ISO invalido.");
  }
  for (let i = 0; i < total; i++) {
    pausa(c);
    const inicio = i * ISO_BLOCO;
    const esperado = Math.min(ISO_BLOCO, manifesto.bytes - inicio);
    const bloco = await receber(i);
    if (bloco.size !== esperado || await hashBlocoIso(bloco) !== manifesto.hashes[i]) {
      throw new Error("Um bloco da ISO nao passou na conferencia.");
    }
    pausa(c);
    await escrever(bloco, inicio);
    c.progresso?.(inicio + bloco.size, manifesto.bytes);
  }
  pausa(c);
}
