/**
 * Etapa 313 do NordGames, release seguro: liberar um jogo por lote e voltar de versão sem perder save.
 *
 * - Cada jogo tem uma chave de liberação: desligado, para um lote (percentual estável por conta) ou para todos.
 * - No develop tudo fica ligado, para o smoke real; em produção vale a chave.
 * - Um save gravado por uma versão mais nova do formato não é lido nem apagado por uma versão mais velha:
 *   fica guardado intacto até o app voltar a entender aquele formato. Assim o rollback preserva o progresso.
 */

export type Ambiente = "develop" | "producao";

export interface ChaveJogo {
  /** Desligado tira o jogo da Central sem novo deploy. */
  ligado: boolean;
  /** Percentual de contas que veem o jogo, de 0 a 100. */
  lote: number;
}

export type ChavesJogos = Readonly<Record<string, ChaveJogo>>;

/** Hash FNV-1a de 32 bits: o mesmo texto cai sempre no mesmo número, em qualquer aparelho. */
export function hashEstavel(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Posição da conta no lote daquele jogo, de 0 a 99. O jogo entra na conta para cada lote sortear contas diferentes. */
export function posicaoNoLote(conta: string, jogo: string): number {
  return hashEstavel(`${jogo}:${conta}`) % 100;
}

export function jogoLiberado(chaves: ChavesJogos, jogo: string, conta: string, ambiente: Ambiente): boolean {
  if (ambiente === "develop") return true;
  const chave = chaves[jogo];
  // Jogo sem chave segue o que já estava publicado: liberado para todos.
  if (!chave) return true;
  if (!chave.ligado) return false;
  const lote = Math.max(0, Math.min(100, Math.floor(chave.lote)));
  return posicaoNoLote(conta, jogo) < lote;
}

export type DecisaoSave = "carregar" | "guardar-intacto" | "descartar";

export interface CabecalhoSave {
  /** Versão do formato do save, um inteiro que só sobe. */
  formato: number;
}

/**
 * O que fazer com um save encontrado no aparelho.
 * - formato até o atual e a partir do mínimo: carregar (o jogo migra se precisar);
 * - formato mais novo que o app: guardar intacto, sem ler e sem sobrescrever (rollback);
 * - formato abaixo do mínimo ou cabeçalho estragado: descartar, porque nenhuma versão vai ler.
 */
export function decidirSave(cabecalho: unknown, formatoAtual: number, formatoMinimo = 1): DecisaoSave {
  const f = (cabecalho as Partial<CabecalhoSave> | null)?.formato;
  if (typeof f !== "number" || !Number.isInteger(f) || f < 1) return "descartar";
  if (f > formatoAtual) return "guardar-intacto";
  if (f < formatoMinimo) return "descartar";
  return "carregar";
}

/** Gravar só quando o save do aparelho não for de um formato mais novo: a versão velha nunca apaga o progresso da nova. */
export function podeGravarSave(cabecalhoExistente: unknown, formatoAtual: number): boolean {
  return decidirSave(cabecalhoExistente, formatoAtual) !== "guardar-intacto";
}
