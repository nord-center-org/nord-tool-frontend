const ALVOS = "@NordTool:financeiro_aporte_alvos";
const PESOS = "@NordTool:financeiro_aporte_pesos";
export const PESOS_PADRAO: [number, number, number] = [50, 30, 20];

/** Alvos em % por ticker, guardados no aparelho. */
export function lerAlvos(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(ALVOS) ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v).filter(([k, n]) => /^[A-Z0-9]{3,12}$/.test(k) && typeof n === "number" && n >= 0 && n <= 100)) as Record<string, number>;
  } catch {
    return {};
  }
}

export function gravarAlvos(alvos: Record<string, number>) {
  try { localStorage.setItem(ALVOS, JSON.stringify(alvos)); } catch { /* sem armazenamento */ }
}

export function lerPesos(): [number, number, number] {
  try {
    const v = JSON.parse(localStorage.getItem(PESOS) ?? "null");
    return Array.isArray(v) && v.length === 3 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 100) && v.some(n => n > 0)
      ? [v[0], v[1], v[2]] : PESOS_PADRAO;
  } catch {
    return PESOS_PADRAO;
  }
}

export function gravarPesos(p: [number, number, number]) {
  try { localStorage.setItem(PESOS, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}

/** "HGLG11:30,MXRF11:20", só com alvo maior que zero; vazio quando não há nenhum. */
export function alvosParaParametro(alvos: Record<string, number>): string {
  return Object.entries(alvos).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(",");
}

/** Inteiro de 0 a 100 digitado, ou nulo. */
export function percentualValido(texto: string): number | null {
  if (!/^\d{1,3}$/.test(texto.trim())) return null;
  const n = Number(texto.trim());
  return n <= 100 ? n : null;
}

export const formatarPct = (v: number | null) => (v === null ? "sem dado" : `${String(v).replace(".", ",")}%`);
