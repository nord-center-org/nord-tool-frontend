import type { FinanceiroImportacao } from "@/shared/types";

/** Extensões que o servidor sabe ler (SPEC-39 E03). */
export const EXTENSOES_EXTRATO = [".ofx", ".csv", ".txt", ".xlsx", ".xls", ".pdf"];

export const TAMANHO_MAXIMO_EXTRATO = 5 * 1024 * 1024;

/** Recusa antes de enviar: extensão que o servidor não lê ou arquivo acima de 5 MB. Nulo = pode enviar. */
export function problemaDoArquivo(nome: string, tamanho: number): string | null {
  const minusculo = nome.toLowerCase();
  if (!EXTENSOES_EXTRATO.some(e => minusculo.endsWith(e))) {
    return "Use o extrato em OFX, CSV, XLSX ou PDF (no app ou site do banco, procure \"exportar extrato\").";
  }
  if (tamanho > TAMANHO_MAXIMO_EXTRATO) return "O extrato deve ter até 5 MB.";
  if (tamanho === 0) return "O arquivo está vazio.";
  return null;
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Uma frase com o que aconteceu, para mostrar logo depois de anexar. */
export function fraseDaImportacao(i: FinanceiroImportacao): string {
  const partes = [plural(i.qtLancadas, "lançamento novo", "lançamentos novos")];
  if (i.qtRepetidas) partes.push(`${plural(i.qtRepetidas, "já estava", "já estavam")} no NordTool`);
  if (i.qtMesFechado) partes.push(`${plural(i.qtMesFechado, "ficou", "ficaram")} de fora por ser de mês fechado`);
  const periodo = i.dtInicio && i.dtFim ? ` (${i.dtInicio === i.dtFim ? i.dtInicio : `${i.dtInicio} a ${i.dtFim}`})` : "";
  return `${partes.join(", ")}${periodo}.`;
}

/** Desfazer só faz sentido para a importação concluída que lançou alguma coisa. */
export function podeDesfazer(i: FinanceiroImportacao): boolean {
  return i.cdSituacao === "CONCLUIDA" && i.qtLancadas > 0;
}

/** dd/MM/yyyy → yyyy-MM-dd (vazio se não for data). */
function iso(dataBr: string | null): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataBr ?? "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

/**
 * SPEC-39 E08: um extrato já anexado chega até o fim do mês (yyyy-MM), com folga de 3 dias porque o último dia
 * pode não ter movimentação. Então o mês pode ser conferido e fechado sem esperar o dia de conferência.
 */
export function extratoCobreOMes(importacoes: FinanceiroImportacao[], competencia: string): boolean {
  const [ano, mes] = competencia.split("-").map(Number);
  if (!ano || !mes) return false;
  const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const limite = `${competencia}-${String(Math.max(1, ultimo - 3)).padStart(2, "0")}`;
  return importacoes.some(i => i.cdSituacao === "CONCLUIDA" && i.qtLinhas > 0 && iso(i.dtFim) >= limite && iso(i.dtInicio) <= `${competencia}-31`);
}
