import type { FinanceiroImportacao } from "@/shared/types";

/** Extensões que o servidor sabe ler (SPEC-39 E03). */
export const EXTENSOES_EXTRATO = [".ofx", ".csv", ".txt", ".xlsx", ".xls"];

export const TAMANHO_MAXIMO_EXTRATO = 5 * 1024 * 1024;

/** Recusa antes de enviar: extensão que o servidor não lê ou arquivo acima de 5 MB. Nulo = pode enviar. */
export function problemaDoArquivo(nome: string, tamanho: number): string | null {
  const minusculo = nome.toLowerCase();
  if (!EXTENSOES_EXTRATO.some(e => minusculo.endsWith(e))) {
    return "Use o extrato em OFX, CSV ou XLSX (no app ou site do banco, procure \"exportar extrato\").";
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
