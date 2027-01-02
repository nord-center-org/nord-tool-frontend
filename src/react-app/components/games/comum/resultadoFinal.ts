/** Em partidas de uma rodada ou finalizadas pelo motor, não exija uma meta
 * de vitórias que o regulamento não permite atingir. O motor decide o resultado. */
export function campeaoDaPartida(
  vitorias: readonly number[], meta: number,
  fim: { vencedor: number | null; time?: number | null; definitiva?: boolean } | null,
  umaRodada: boolean,
): number {
  if (!fim) return -1;
  if (umaRodada || fim.definitiva) {
    if (fim.time === 0 || fim.time === 1) return fim.time < vitorias.length ? fim.time : -1;
    return fim.vencedor !== null && Number.isInteger(fim.vencedor) && fim.vencedor >= 0 && fim.vencedor < vitorias.length ? fim.vencedor : -1;
  }
  return vitorias.findIndex(n => n >= meta);
}
