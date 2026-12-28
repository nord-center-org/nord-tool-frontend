import type { FinanceiroAnalise, FinanceiroAnaliseCategoria } from "@/shared/types";

const RESERVA = "@NordTool:financeiro_reserva_pc";
export const RESERVA_PADRAO = 10;

/** Percentual guardado das entradas, editável na tela e lembrado no aparelho (P10). */
export function lerReserva(): number {
  try {
    const v = Number(localStorage.getItem(RESERVA));
    return localStorage.getItem(RESERVA) !== null && Number.isFinite(v) && v >= 0 && v <= 90 ? v : RESERVA_PADRAO;
  } catch {
    return RESERVA_PADRAO;
  }
}

export function gravarReserva(pc: number) {
  try { localStorage.setItem(RESERVA, String(pc)); } catch { /* sem armazenamento: volta ao padrão */ }
}

/** Aceita só inteiros de 0 a 90; o resto vira nulo (a tela não consulta). */
export function reservaValida(texto: string): number | null {
  if (!/^\d{1,2}$/.test(texto.trim())) return null;
  const n = Number(texto.trim());
  return n <= 90 ? n : null;
}

export const rotuloTendencia: Record<FinanceiroAnaliseCategoria["cdTendencia"], string> = {
  SUBINDO: "subindo",
  ESTAVEL: "estável",
  CAINDO: "caindo",
};

const pct = (v: number) => `${String(Math.round(v * 1000) / 10).replace(".", ",")}%`;

/** A conta do topo, em uma frase: de onde vêm as entradas, a reserva e se precisou cortar. */
export function fraseDaConta(a: FinanceiroAnalise, moeda: (v: number) => string): string {
  const origem = a.cdOrigemEntradas === "RECORRENCIAS" ? "entradas fixas" : "mediana das entradas";
  const base = `${moeda(a.vlEntradas)} de ${origem}, menos ${a.pcReserva}% de reserva, deixa ${moeda(a.vlLimite)} para gastar.`;
  if (a.fatorAjuste >= 1) return `${base} As medianas cabem, então o sugerido é a mediana de cada categoria.`;
  return `${base} As medianas somam ${moeda(a.vlSomaMedianas)}, então a parte acima do fixo foi cortada para ${pct(a.fatorAjuste)}.`;
}

/** A conta de uma categoria, em uma linha. */
export function contaDaCategoria(c: FinanceiroAnaliseCategoria, fator: number, moeda: (v: number) => string): string {
  const partes = [`mediana ${moeda(c.vlMediana6)}`];
  if (c.vlProjetado > 0) partes.push(`fixo ${moeda(c.vlProjetado)}`);
  if (fator < 1 && c.vlMediana6 > c.vlProjetado) partes.push(`variável × ${pct(fator)}`);
  partes.push(`3 meses ${moeda(c.vlMedia3)}`, rotuloTendencia[c.cdTendencia]);
  return partes.join(" · ");
}
