/**
 * Preferências e acessibilidade dos games, etapa 35 do plano NordGames. Um perfil por conta, guardado no aparelho
 * (o localStorage já é por aparelho): vibração, texto grande, cores seguras para daltonismo, menos flash e menos
 * movimento. O volume separado por música, efeitos e interface fica em {@code audio/mixagem.ts} (etapa 21).
 *
 * Só dados e regras puras: os jogos leem daqui quando forem ligados, um piloto por vez.
 */
export type Daltonismo = "nenhum" | "protanopia" | "deuteranopia" | "tritanopia";
export interface PreferenciasGames {
  vibracao: boolean;
  textoGrande: boolean;
  daltonismo: Daltonismo;
  menosFlash: boolean;
  menosMovimento: boolean;
}

const DALTONISMOS: readonly Daltonismo[] = ["nenhum", "protanopia", "deuteranopia", "tritanopia"];
const prefixo = "nordgames:preferencias:";

/** O sistema pede menos movimento? Sem navegador, não. */
export function sistemaPedeMenosMovimento(): boolean {
  try { return !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}

export function preferenciasPadrao(menosMovimento = sistemaPedeMenosMovimento()): PreferenciasGames {
  return { vibracao: true, textoGrande: false, daltonismo: "nenhum", menosFlash: menosMovimento, menosMovimento };
}

export function validarPreferencias(bruto: unknown, padrao = preferenciasPadrao()): PreferenciasGames {
  const o = bruto && typeof bruto === "object" ? bruto as Record<string, unknown> : {};
  const bool = (k: keyof PreferenciasGames) => typeof o[k] === "boolean" ? o[k] as boolean : padrao[k] as boolean;
  return {
    vibracao: bool("vibracao"), textoGrande: bool("textoGrande"), menosFlash: bool("menosFlash"), menosMovimento: bool("menosMovimento"),
    daltonismo: DALTONISMOS.includes(o.daltonismo as Daltonismo) ? o.daltonismo as Daltonismo : padrao.daltonismo,
  };
}

const chave = (conta: number | string) => `${prefixo}${conta}`;

export function carregarPreferencias(conta: number | string): PreferenciasGames {
  try {
    const t = globalThis.localStorage?.getItem(chave(conta));
    return validarPreferencias(t ? JSON.parse(t) : null);
  } catch { return preferenciasPadrao(); }
}

/** Ouvintes por conta: quem acompanha a conta A nunca recebe a preferência da conta B, mesmo na mesma aba. */
const ouvintes = new Map<string, Set<(p: PreferenciasGames) => void>>();

export function salvarPreferencias(conta: number | string, p: PreferenciasGames) {
  const valida = validarPreferencias(p);
  try { globalThis.localStorage?.setItem(chave(conta), JSON.stringify(valida)); } catch { /* aba anônima: vale até fechar */ }
  ouvintes.get(String(conta))?.forEach(f => f(valida));
}

export function aoMudarPreferencias(conta: number | string, f: (p: PreferenciasGames) => void): () => void {
  const k = String(conta);
  const lista = ouvintes.get(k) ?? new Set();
  lista.add(f);
  ouvintes.set(k, lista);
  return () => {
    lista.delete(f);
    if (!lista.size && ouvintes.get(k) === lista) ouvintes.delete(k);
  };
}

/**
 * Cores por vaga. Com daltonismo, a paleta de Okabe e Ito (feita para os três tipos) trocando o preto por cinza
 * claro, que aparece no fundo escuro. A cor nunca é o único sinal: cada vaga tem também um símbolo.
 */
const CORES_PADRAO = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316", "#06b6d4", "#ec4899"];
const CORES_SEGURAS = ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7", "#D9D9D9"];
export const SIMBOLOS_VAGA = ["●", "■", "▲", "◆", "★", "✚", "⬟", "⬢"];

export function corDaVaga(vaga: number, p: Pick<PreferenciasGames, "daltonismo">): string {
  const lista = p.daltonismo === "nenhum" ? CORES_PADRAO : CORES_SEGURAS;
  return lista[((vaga % 8) + 8) % 8];
}

export function simboloDaVaga(vaga: number): string { return SIMBOLOS_VAGA[((vaga % 8) + 8) % 8]; }

/** Clarão de tela (explosão, dano): com menos flash, no máximo 25% de opacidade. */
export function intensidadeFlash(alfa: number, p: Pick<PreferenciasGames, "menosFlash">): number {
  const a = Math.max(0, Math.min(1, alfa));
  return p.menosFlash ? Math.min(a, 0.25) : a;
}

/**
 * Limita os clarões a 3 por segundo, o teto que as normas de acessibilidade usam para não provocar crise.
 * Vale sempre, com ou sem a preferência ligada.
 *
 * O teto vale para quem usa a mesma instância. Clarões de efeitos diferentes só ficam somados no teto se todos
 * passarem por uma instância só da tela, como {@code LIMITE_FLASHES_DA_TELA}; instâncias separadas não garantem
 * nada sobre a soma. A redução de flash e de movimento só vale de fato quando o render do jogo usa estas funções.
 */
export class LimiteFlashes {
  private instantes: number[] = [];
  permitir(agoraMs: number): boolean {
    this.instantes = this.instantes.filter(t => agoraMs - t < 1000);
    if (this.instantes.length >= 3) return false;
    this.instantes.push(agoraMs);
    return true;
  }
}

/** Uma instância para a tela inteira: todos os efeitos que piscam passam por ela, e o teto vale para a soma. */
export const LIMITE_FLASHES_DA_TELA = new LimiteFlashes();

export function escalaTexto(p: Pick<PreferenciasGames, "textoGrande">): number { return p.textoGrande ? 1.25 : 1; }

/** Tremor de câmera e balanço: zero com menos movimento. */
export function fatorMovimento(p: Pick<PreferenciasGames, "menosMovimento">): number { return p.menosMovimento ? 0 : 1; }

/**
 * Navegação sem mouse numa grade de itens (menu, catálogo, vagas): direcional move, sem dar a volta, e a última linha
 * incompleta prende na última posição.
 */
export function moverFoco(indice: number, direcao: "cima" | "baixo" | "esquerda" | "direita", colunas: number, total: number): number {
  if (total <= 0) return -1;
  const c = Math.max(1, Math.floor(colunas));
  const i = Math.max(0, Math.min(total - 1, indice));
  const linha = Math.floor(i / c), coluna = i % c;
  if (direcao === "esquerda") return coluna > 0 ? i - 1 : i;
  if (direcao === "direita") return coluna < c - 1 && i + 1 < total ? i + 1 : i;
  if (direcao === "cima") return linha > 0 ? i - c : i;
  const abaixo = Math.min(total - 1, i + c);
  return Math.floor(abaixo / c) > linha ? abaixo : i;
}
