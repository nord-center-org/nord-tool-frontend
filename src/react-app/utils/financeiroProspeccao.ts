const CHAVE = "@NordTool:financeiro_prospeccao";

export interface ParametrosProspeccao {
  valor: number;
  anos: number;
  pcCdb: number;
  pcLci: number;
}

export const PARAMETROS_PADRAO: ParametrosProspeccao = { valor: 10000, anos: 3, pcCdb: 100, pcLci: 90 };

/** Os limites são os mesmos do servidor; fora deles a tela não consulta. */
export function parametrosValidos(p: ParametrosProspeccao): boolean {
  return p.valor >= 100 && p.valor <= 100_000_000 && Number.isInteger(p.anos) && p.anos >= 1 && p.anos <= 30
    && p.pcCdb >= 50 && p.pcCdb <= 150 && p.pcLci >= 50 && p.pcLci <= 150;
}

export function lerParametros(): ParametrosProspeccao {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    const p = { ...PARAMETROS_PADRAO, ...(v && typeof v === "object" ? v : {}) } as ParametrosProspeccao;
    return parametrosValidos(p) ? p : PARAMETROS_PADRAO;
  } catch {
    return PARAMETROS_PADRAO;
  }
}

export function gravarParametros(p: ParametrosProspeccao) {
  try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}

/** "10.000,50" ou "10000.5" → número; vazio ou inválido → NaN. */
export function numeroDigitado(texto: string): number {
  const t = texto.trim().replace(/\s|R\$/g, "");
  if (!t) return NaN;
  const normal = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  return /^\d+(\.\d+)?$/.test(normal) ? Number(normal) : NaN;
}
