import type { PerfilNordRender } from "./nordRender.ts";

/**
 * Qualidade em 4 níveis, etapa 13 do plano NordGames. Baixa, Média e Alta são escolhidas sozinhas pelos
 * 3 primeiros segundos de jogo; Ultra só por escolha da pessoa. O nível fica salvo por aparelho.
 * Regra do plano: ao descer, sai o efeito antes do conteúdo. Por isso os perfis mexem em resolução, sombra
 * e (nas próximas etapas) pós e partículas, nunca em peças, inimigos ou cenário que o jogo precisa mostrar.
 */
export type NivelQualidade = "baixa" | "media" | "alta" | "ultra";
export const NIVEIS: readonly NivelQualidade[] = ["baixa", "media", "alta", "ultra"];

export const PERFIS: Readonly<Record<NivelQualidade, PerfilNordRender & { pos: boolean }>> = {
  baixa: { orcamentoPixels: 520_000, escalaMaxima: 1, sombras: false, mapaSombra: 512, pos: false },
  media: { orcamentoPixels: 850_000, escalaMaxima: 1.25, sombras: true, mapaSombra: 1024, pos: false },
  alta: { orcamentoPixels: 1_130_000, escalaMaxima: 1.5, sombras: true, mapaSombra: 2048, pos: true },
  ultra: { orcamentoPixels: 2_400_000, escalaMaxima: 2, sombras: true, mapaSombra: 4096, pos: true },
};

/**
 * Nível pelo tempo de quadro medido: p95 até 20 ms (50 fps) fica Alta; até 33 ms (30 fps), Média; acima, Baixa.
 * Travadas longas com a aba visível contam (limitadas a 1 s, para uma só não dominar); só o que não é número
 * finito e positivo fica de fora. A aba oculta quem filtra é {@link ControleQualidade.registrar}.
 */
export function nivelPorQuadros(quadrosMs: readonly number[]): NivelQualidade {
  const validos = quadrosMs.filter(q => Number.isFinite(q) && q > 0).map(q => Math.min(q, 1000)).sort((a, b) => a - b);
  if (validos.length < 10) return "media";
  const p95 = validos[Math.min(validos.length - 1, Math.floor(validos.length * 0.95))];
  return p95 <= 20 ? "alta" : p95 <= 33.4 ? "media" : "baixa";
}

export interface Armazenamento { getItem(chave: string): string | null; setItem(chave: string, valor: string): void }

const PREFIXO = "nordgames:qualidade:";
/** Preferência explícita da página: permite aplicar do painel à arena sem leituras de storage por quadro. */
type Preferencia = NivelQualidade | null;
const preferencias = new Map<string, { nivel: Preferencia }>();
/** Chave curta do aparelho: tela e navegador, sem nada da conta. */
export function chaveAparelho(ua: string, largura: number, altura: number, dpr: number): string {
  let h = 2166136261;
  for (const c of `${ua}|${Math.max(largura, altura)}x${Math.min(largura, altura)}@${dpr}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return PREFIXO + (h >>> 0).toString(36);
}

/** {@code pendente}: a pessoa voltou ao automático e a medição ainda não terminou; ao abrir de novo, mede outra vez. */
export interface EscolhaSalva { nivel: NivelQualidade; manual: boolean; pendente?: boolean }
/** Quadros guardados na medição: 3 s a 240 fps, com folga. */
const MAX_QUADROS = 1000;

export function lerEscolha(armazenamento: Armazenamento | null, chave: string): EscolhaSalva | null {
  try {
    const bruto = armazenamento?.getItem(chave);
    if (!bruto) return null;
    const v = JSON.parse(bruto) as Partial<EscolhaSalva>;
    if (!v || !NIVEIS.includes(v.nivel as NivelQualidade)) return null;
    const escolha: EscolhaSalva = { nivel: v.nivel as NivelQualidade, manual: v.manual === true };
    // Ultra só existe por escolha da pessoa: um Ultra automático salvo é inválido e faz medir de novo.
    if (escolha.nivel === "ultra" && !escolha.manual) return null;
    if (v.pendente === true && !escolha.manual) escolha.pendente = true;
    return escolha;
  } catch { return null; }
}

export function salvarEscolha(armazenamento: Armazenamento | null, chave: string, escolha: EscolhaSalva) {
  try { armazenamento?.setItem(chave, JSON.stringify(escolha)); } catch { /* sem armazenamento: vale só nesta partida */ }
}

/** Configura o aparelho atual. O automático recomeça o diagnóstico, inclusive após recarregar. */
export function configurarQualidade(armazenamento: Armazenamento | null, chave: string, nivel: Preferencia) {
  preferencias.set(chave, { nivel });
  salvarEscolha(armazenamento, chave, nivel === null
    ? { nivel: "media", manual: false, pendente: true }
    : { nivel, manual: true });
}

export function preferenciaQualidade(armazenamento: Armazenamento | null, chave: string): Preferencia {
  const local = preferencias.get(chave);
  if (local) return local.nivel;
  const salvo = lerEscolha(armazenamento, chave);
  return salvo?.manual ? salvo.nivel : null;
}

/**
 * Controle do nível de um aparelho. Sem escolha salva, começa em Média, mede os 3 primeiros segundos e decide.
 * Escolha manual (inclusive Ultra) vale até a pessoa voltar para o automático.
 */
export class ControleQualidade {
  private medidos: number[] = [];
  private decorrido = 0;
  private decidido: boolean;
  private ultimaPreferencia: { nivel: Preferencia } | undefined;
  nivel: NivelQualidade;
  manual: boolean;
  private readonly armazenamento: Armazenamento | null;
  private readonly chave: string;
  private readonly aoMudar: (nivel: NivelQualidade) => void;
  private readonly janelaMs: number;
  constructor(armazenamento: Armazenamento | null, chave: string, aoMudar: (nivel: NivelQualidade) => void, janelaMs = 3000) {
    this.armazenamento = armazenamento; this.chave = chave; this.aoMudar = aoMudar; this.janelaMs = janelaMs;
    const local = preferencias.get(chave);
    this.ultimaPreferencia = local;
    const persistido = lerEscolha(armazenamento, chave);
    const salvo = local?.nivel ? { nivel: local.nivel, manual: true }
      : local && persistido?.manual ? null : persistido;
    // Medição pendente recomeça em Média, para não medir o aparelho com o nível que estava antes.
    this.nivel = salvo && !salvo.pendente ? salvo.nivel : "media";
    this.manual = salvo?.manual ?? false;
    this.decidido = salvo !== null && !salvo.pendente;
  }
  /**
   * Chame a cada quadro com o dt em ms e se a aba está visível. Quadro com a aba oculta (ou o primeiro depois de
   * voltar) não conta nem no tempo da medição; dt que não é número finito e positivo é ignorado. Travada com a aba
   * visível conta. Volta true quando decidiu o nível agora.
   */
  registrar(dtMs: number, visivel = true): boolean {
    const preferencia = preferencias.get(this.chave);
    if (preferencia && preferencia !== this.ultimaPreferencia) {
      this.ultimaPreferencia = preferencia;
      this.escolher(preferencia.nivel);
      // Não use o quadro anterior à mudança para medir o novo perfil.
      return false;
    }
    if (this.decidido || !visivel || !Number.isFinite(dtMs) || dtMs <= 0) return false;
    this.decorrido += Math.min(dtMs, 1000);
    if (this.medidos.length < MAX_QUADROS) this.medidos.push(dtMs);
    if (this.decorrido < this.janelaMs) return false;
    this.decidido = true;
    // A janela terminou: poucos quadros lentos são evidência de FPS baixo, não ausência de amostra.
    const nivel = this.medidos.length < 10 && this.medidos.some(ms => ms > 33.4)
      ? "baixa" : nivelPorQuadros(this.medidos);
    this.medidos = [];
    salvarEscolha(this.armazenamento, this.chave, { nivel, manual: false });
    if (nivel !== this.nivel) { this.nivel = nivel; this.aoMudar(nivel); }
    return true;
  }
  /**
   * Escolha da pessoa; {@code null} volta ao automático: desce (ou sobe) para Média na hora e mede de novo, para a
   * medição não sair de um Ultra que sobrecarrega o aparelho.
   */
  escolher(nivel: NivelQualidade | null) {
    if (nivel === null) {
      this.manual = false; this.decidido = false; this.decorrido = 0; this.medidos = [];
      // Fica marcado como pendente: se a página recarregar antes de medir, mede de novo em vez de virar automático.
      salvarEscolha(this.armazenamento, this.chave, { nivel: "media", manual: false, pendente: true });
      if (this.nivel !== "media") { this.nivel = "media"; this.aoMudar("media"); }
      return;
    }
    this.manual = true; this.decidido = true;
    salvarEscolha(this.armazenamento, this.chave, { nivel, manual: true });
    if (nivel !== this.nivel) { this.nivel = nivel; this.aoMudar(nivel); }
  }
}
