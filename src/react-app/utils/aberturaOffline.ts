/** Uso sem internet (SPEC-40 E115, parte 2): o que a tela de Configurações sabe do que o service worker guardou. */
export const PREFIXO_CACHE_ABERTURA = "nordtool-abertura-";

interface CachesLike { keys(): Promise<string[]>; delete(nome: string): Promise<boolean> }

const cachesAqui = (): CachesLike | null => (typeof caches !== "undefined" ? caches : null);

/** Nomes dos caches de abertura guardados neste aparelho. */
export async function cachesDeAbertura(c: CachesLike | null = cachesAqui()): Promise<string[]> {
  if (!c) return [];
  return (await c.keys()).filter(n => n.startsWith(PREFIXO_CACHE_ABERTURA));
}

/** Apaga tudo o que o service worker guardou para abrir sem internet. Devolve quantos caches saíram. */
export async function limparAbertura(c: CachesLike | null = cachesAqui()): Promise<number> {
  const nomes = await cachesDeAbertura(c);
  await Promise.all(nomes.map(n => c!.delete(n)));
  return nomes.length;
}
