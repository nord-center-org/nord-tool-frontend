/** Macros, parte 1 (SPEC-40 E062): confere o que o Exe devolve e descreve cada passo em palavras. */

export type Botao = "esquerdo" | "direito" | "meio";
export type Passo =
  | { tipo: "clique"; x: number; y: number; botao: Botao; espera_ms: number }
  | { tipo: "tecla"; vk: number; ctrl: boolean; alt: boolean; shift: boolean; win: boolean; espera_ms: number }
  | { tipo: "texto"; texto: string; espera_ms: number };
export interface Macro { nome: string; passos: Passo[] }
export interface EstadoMacros { gravando: boolean; gravados: number; repetindo: boolean }

export const MAX_ESPERA_MS = 60_000;
export const VELOCIDADES = [0.25, 0.5, 1, 2, 4];

const NOMES: Record<number, string> = {
  0x08: "Backspace", 0x09: "Tab", 0x0d: "Enter", 0x1b: "Esc", 0x20: "Espaço", 0x21: "Page Up", 0x22: "Page Down", 0x23: "End", 0x24: "Home",
  0x25: "←", 0x26: "↑", 0x27: "→", 0x28: "↓", 0x2d: "Insert", 0x2e: "Delete",
};

export function nomeTecla(vk: number): string {
  if (NOMES[vk]) return NOMES[vk];
  if ((vk >= 0x30 && vk <= 0x39) || (vk >= 0x41 && vk <= 0x5a)) return String.fromCharCode(vk);
  if (vk >= 0x70 && vk <= 0x87) return `F${vk - 0x6f}`;
  return `tecla ${vk}`;
}

const inteiro = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? v : null);
const espera = (v: unknown) => Math.min(MAX_ESPERA_MS, Math.max(0, inteiro(v) ?? 0));

export function lerPasso(v: unknown): Passo | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  if (x.tipo === "clique" && inteiro(x.x) !== null && inteiro(x.y) !== null && ["esquerdo", "direito", "meio"].includes(x.botao as string))
    return { tipo: "clique", x: x.x as number, y: x.y as number, botao: x.botao as Botao, espera_ms: espera(x.espera_ms) };
  if (x.tipo === "tecla" && inteiro(x.vk) !== null)
    return { tipo: "tecla", vk: x.vk as number, ctrl: x.ctrl === true, alt: x.alt === true, shift: x.shift === true, win: x.win === true, espera_ms: espera(x.espera_ms) };
  if (x.tipo === "texto" && typeof x.texto === "string" && x.texto) return { tipo: "texto", texto: x.texto, espera_ms: espera(x.espera_ms) };
  return null;
}

export function lerMacros(v: unknown): Macro[] {
  if (!Array.isArray(v)) return [];
  return (v as Record<string, unknown>[]).flatMap(m => {
    const passos = Array.isArray(m?.passos) ? m.passos.map(lerPasso).filter((p): p is Passo => p !== null) : [];
    return typeof m?.nome === "string" && passos.length ? [{ nome: m.nome, passos }] : [];
  });
}

export function lerEstadoMacros(v: unknown): EstadoMacros {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { gravando: x.gravando === true, gravados: Math.max(0, inteiro(x.gravados) ?? 0), repetindo: x.repetindo === true };
}

/** "Clique esquerdo em (120, 340)", "Ctrl+Shift+S", "Digitar “bom dia”". */
export function descreverPasso(p: Passo): string {
  if (p.tipo === "clique") return `Clique ${p.botao === "meio" ? "do meio" : p.botao} em (${p.x}, ${p.y})`;
  if (p.tipo === "tecla") return [p.ctrl && "Ctrl", p.alt && "Alt", p.shift && "Shift", p.win && "Win", nomeTecla(p.vk)].filter(Boolean).join("+");
  return `Digitar “${p.texto.length > 30 ? `${p.texto.slice(0, 30)}…` : p.texto}”`;
}

/** Quanto a macro leva numa volta, na velocidade 1x, em palavras. */
export function duracao(m: Macro): string {
  const s = Math.round(m.passos.reduce((t, p) => t + p.espera_ms, 0) / 100) / 10;
  return s < 60 ? `${String(s).replace(".", ",")} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
}
