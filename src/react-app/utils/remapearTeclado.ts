/** Remapear o teclado (SPEC-40 E064): as teclas que podem ser trocadas, iguais às do Exe, e a conferência da lista. */

export type Par = [number, number];
export interface MapaTeclado { atual: Par[] | null; desfazer: boolean }

export const MAX_PARES = 20;
export const TECLAS: [number, string][] = [
  [0x0001, "Esc"], [0x003a, "Caps Lock"], [0x001d, "Ctrl esquerdo"], [0xe01d, "Ctrl direito"], [0x002a, "Shift esquerdo"],
  [0x0036, "Shift direito"], [0x0038, "Alt esquerdo"], [0xe038, "Alt direito (AltGr)"], [0xe05b, "Windows esquerdo"],
  [0xe05c, "Windows direito"], [0xe05d, "Menu"], [0xe052, "Insert"], [0x0046, "Scroll Lock"], [0x0045, "Num Lock"],
  [0xe037, "Print Screen"], [0xe047, "Home"], [0xe04f, "End"], [0xe049, "Page Up"], [0xe051, "Page Down"],
  [0x003b, "F1"], [0x003c, "F2"], [0x003d, "F3"], [0x003e, "F4"], [0x003f, "F5"], [0x0040, "F6"], [0x0041, "F7"],
  [0x0042, "F8"], [0x0043, "F9"], [0x0044, "F10"], [0x0057, "F11"], [0x0058, "F12"], [0xe053, "Delete"], [0x000e, "Backspace"],
];

export const nomeTecla = (c: number) => (c === 0 ? "nada (desligada)" : TECLAS.find(t => t[0] === c)?.[1] ?? `tecla ${c.toString(16)}`);

const par = (v: unknown): Par | null =>
  Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 0xffff) ? [v[0], v[1]] : null;

export function lerMapaTeclado(v: unknown): MapaTeclado {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const atual = Array.isArray(x.atual) ? x.atual.map(par).filter((p): p is Par => p !== null) : null;
  return { atual, desfazer: x.desfazer === true };
}

/** O primeiro problema das trocas, como o Exe confere. */
export function problemaDasTrocas(pares: Par[]): string | null {
  if (pares.length > MAX_PARES) return `São até ${MAX_PARES} trocas.`;
  for (const [i, [de, para]] of pares.entries()) {
    if (de === para) return `${nomeTecla(de)} trocada por ela mesma não muda nada.`;
    if (pares.slice(0, i).some(([d]) => d === de)) return `${nomeTecla(de)} aparece em duas trocas.`;
  }
  return null;
}

export const mesmas = (a: Par[], b: Par[]) => a.length === b.length && a.every((p, i) => p[0] === b[i]?.[0] && p[1] === b[i]?.[1]);
