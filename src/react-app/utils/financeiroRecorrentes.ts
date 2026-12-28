import type { FinanceiroRecorrenteSugerido } from "@/shared/types";
import type { RecorrenciaForm } from "@/react-app/services/FinanceiroService";

const IGNORADOS = "@NordTool:financeiro_recorrentes_ignorados";

/** Chave estável de uma sugestão (tipo + descrição sem números). */
export const chaveRecorrente = (s: Pick<FinanceiroRecorrenteSugerido, "cdTipo" | "dsPadrao">) => `${s.cdTipo}|${s.dsPadrao}`;

/** A recorrência começa no mês seguinte ao de hoje (yyyy-MM-dd de hoje em São Paulo), no dia sugerido. */
export function formDaSugestao(s: FinanceiroRecorrenteSugerido, hojeIso: string): RecorrenciaForm {
  const [ano, mes] = hojeIso.slice(0, 7).split("-").map(Number);
  const proximo = mes === 12 ? `${ano + 1}-01` : `${ano}-${String(mes + 1).padStart(2, "0")}`;
  return {
    idCategoria: s.idCategoria, idPessoa: s.idPessoa, dsRecorrencia: s.dsExemplo.slice(0, 500), vlRecorrencia: s.vlSugerido,
    nrDia: s.nrDia, dtInicio: `${proximo}-01`, dtFim: null, inAtivo: true,
  };
}

/** Separa entradas e saídas, sem as que a pessoa mandou ignorar. */
export function separarRecorrentes(lista: FinanceiroRecorrenteSugerido[], ignorados: string[]) {
  const visiveis = lista.filter(s => !ignorados.includes(chaveRecorrente(s)));
  return { entradas: visiveis.filter(s => s.cdTipo === "ENTRADA"), saidas: visiveis.filter(s => s.cdTipo === "SAIDA") };
}

export function lerIgnorados(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(IGNORADOS) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function gravarIgnorados(lista: string[]) {
  try { localStorage.setItem(IGNORADOS, JSON.stringify(lista.slice(-200))); } catch { /* sem armazenamento: volta a aparecer */ }
}
