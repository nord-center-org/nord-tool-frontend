/**
 * Seletor de cores completo (FUNC-08): hexadecimal, RGB e as cores usadas por último, guardadas no aparelho.
 */

/** "#abc", "abc", "#AABBCC" → "#aabbcc"; o que não for cor → null. */
export function normalizarHex(valor: string): string | null {
  const v = valor.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) return `#${v.split("").map(c => c + c).join("")}`;
  if (/^[0-9a-f]{6}$/.test(v)) return `#${v}`;
  return null;
}

export function hexParaRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = normalizarHex(hex);
  if (!h) return null;
  return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
}

const canal = (n: number) => Math.max(0, Math.min(255, Math.round(Number.isFinite(n) ? n : 0)));
export const rgbParaHex = (r: number, g: number, b: number) => `#${[r, g, b].map(n => canal(n).toString(16).padStart(2, "0")).join("")}`;

export const MAX_RECENTES = 10;
/** A cor usada vai para o começo, sem repetir, no máximo 10. */
export function comRecente(lista: string[], cor: string): string[] {
  const h = normalizarHex(cor);
  if (!h) return lista;
  return [h, ...lista.filter(c => c !== h)].slice(0, MAX_RECENTES);
}

export const CHAVE_RECENTES = "@NordTool:cores_recentes";
type Guarda = Pick<Storage, "getItem" | "setItem"> | undefined;
export function lerRecentes(guarda: Guarda): string[] {
  try {
    const v = JSON.parse(guarda?.getItem(CHAVE_RECENTES) ?? "[]");
    return Array.isArray(v) ? v.map(String).map(normalizarHex).filter((c): c is string => !!c).slice(0, MAX_RECENTES) : [];
  } catch { return []; }
}
export function gravarRecentes(guarda: Guarda, lista: string[]): void {
  try { guarda?.setItem(CHAVE_RECENTES, JSON.stringify(lista.slice(0, MAX_RECENTES))); } catch { /* sem armazenamento: só não lembra */ }
}
