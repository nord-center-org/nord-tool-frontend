/** Auto-clique no Windows, parte 1 (SPEC-40 E061): confere o que o Exe devolve e a configuração antes de mandar. */

export type BotaoMouse = "esquerdo" | "direito" | "meio";
export interface ConfigAutoClique { intervalo_ms: number; botao: BotaoMouse; duplo: boolean; limite: number }
export interface EstadoAutoClique { config: ConfigAutoClique; rodando: boolean; feitos: number; atalho: boolean; tecla: string; pontos: [number, number][] }

export const MAX_PONTOS = 20;

export const MIN_MS = 20;
export const MAX_MS = 60 * 60 * 1000;
export const MAX_CLIQUES = 1_000_000;
export const PADRAO: ConfigAutoClique = { intervalo_ms: 100, botao: "esquerdo", duplo: false, limite: 0 };
export const BOTOES: { id: BotaoMouse; nome: string }[] = [{ id: "esquerdo", nome: "Esquerdo" }, { id: "direito", nome: "Direito" }, { id: "meio", nome: "Do meio" }];

const inteiro = (v: unknown, min: number, max: number, padrao: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : padrao;

export function lerConfig(v: unknown): ConfigAutoClique {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const botao = BOTOES.some(b => b.id === x.botao) ? (x.botao as BotaoMouse) : PADRAO.botao;
  return { intervalo_ms: inteiro(x.intervalo_ms, MIN_MS, MAX_MS, PADRAO.intervalo_ms), botao, duplo: x.duplo === true, limite: inteiro(x.limite, 0, MAX_CLIQUES, 0) };
}

export function lerEstado(v: unknown): EstadoAutoClique {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { config: lerConfig(x.config), rodando: x.rodando === true, feitos: inteiro(x.feitos, 0, Number.MAX_SAFE_INTEGER, 0), atalho: x.atalho === true, tecla: typeof x.tecla === "string" && x.tecla ? x.tecla : "Control+Alt+KeyK", pontos: lerPontos(x.pontos) };
}

/** "10 cliques por segundo" ou "1 clique a cada 5 segundos", para a pessoa ver o ritmo. */
export function ritmo(ms: number): string {
  if (ms < 1000) {
    const n = Math.round((1000 / ms) * 10) / 10;
    return `${String(n).replace(".", ",")} cliques por segundo`;
  }
  const s = Math.round(ms / 100) / 10;
  return s === 1 ? "1 clique por segundo" : `1 clique a cada ${String(s).replace(".", ",")} segundos`;
}

/** Parte 2: os pontos marcados, em pixels da tela; o que não for um par de inteiros fica de fora. */
export function lerPontos(v: unknown): [number, number][] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(p => (Array.isArray(p) && p.length === 2 && p.every(n => Number.isInteger(n)) ? [[p[0], p[1]] as [number, number]] : [])).slice(0, MAX_PONTOS);
}
