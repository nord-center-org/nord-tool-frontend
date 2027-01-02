import type { EstadoCartas } from "./cartas.ts";

/** Espelho não é autoridade de servidor. Só a vaga destinatária vê a própria mão,
 * inclusive no fim da rodada. Campos novos do host não são propagados por spread. */
export function quadroCartasPrivado(e: EstadoCartas, para: number) {
  const vaga = Number.isInteger(para) && para >= 0 && para < e.jogadores.length ? para : -1;
  const esconder = (n: number) => Array.from({ length: n }, () => "x");
  return {
    modo: e.modo, monte: esconder(e.monte.length), descarte: [...e.descarte],
    corAtual: e.corAtual, sentido: e.sentido, vez: e.vez, acumulado: e.acumulado,
    etapa: e.etapa, selCor: e.vez === vaga ? e.selCor : 0,
    comprada: e.vez === vaga ? e.comprada : null,
    // O coringa pendente já saiu da mão e está visível sobre a mesa.
    pendente: e.pendente, passo: e.passo, inicioVez: e.inicioVez,
    pensamentoBot: e.pensamentoBot ? { inicio: e.pensamentoBot.inicio, fim: e.pensamentoBot.fim, etapa: e.pensamentoBot.etapa } : null,
    esperaAte: e.esperaAte, tempoVez: e.tempoVez,
    eventos: [], terminado: e.terminado, ordemChegada: [...e.ordemChegada],
    pontosPrimeiro: e.terminado ? e.pontosPrimeiro : 0, vencedor: e.vencedor,
    jogadores: e.jogadores.map(j => ({
      id: j.id, bot: j.bot, interno: j.interno, nome: j.nome,
      mao: j.id === vaga ? [...j.mao] : esconder(j.mao.length),
      sel: j.id === vaga ? j.sel : 0, selecaoLote: j.id === vaga && j.selecaoLote ? [...j.selecaoLote] : undefined,
      avisou: j.avisou, avisoAte: j.avisoAte, vaiEsquecer: false,
      dirAnterior: null, dirDesde: 0, aAnterior: false, bAnterior: false,
    })),
  };
}

/** Não serializa semente; a mesa local continua reproduzível pelo RNG original. */
export function sorteioCartasSeguro(): () => number {
  const a = new Uint32Array(1);
  return () => { globalThis.crypto.getRandomValues(a); return a[0] / 0x1_0000_0000; };
}
