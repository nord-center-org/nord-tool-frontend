/** Escolhe até três pistas distintas de todo o catálogo, sem embaralhar o restante. */
export function sortearSerieFormula<T>(catalogo: readonly T[], aleatorio = Math.random): T[] {
  const pistas = [...new Set(catalogo)];
  const quantidade = Math.min(3, pistas.length);
  for (let i = 0; i < quantidade; i++) {
    const j = i + Math.floor(aleatorio() * (pistas.length - i));
    [pistas[i], pistas[j]] = [pistas[j], pistas[i]];
  }
  return pistas.slice(0, quantidade);
}