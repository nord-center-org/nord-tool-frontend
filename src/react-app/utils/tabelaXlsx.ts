/**
 * Planilha com acabamento (SPEC-40 E070): título na primeira linha, cabeçalho com filtro, largura de cada coluna
 * pelo conteúdo e formato de número, moeda, porcentagem e data do jeito brasileiro.
 */
import * as XLSX from "xlsx";

import { formatar, type Celula, type Coluna } from "./tabelaExportar.ts";

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const FORMATOS: Record<string, string> = { numero: "#,##0.00", inteiro: "0", moeda: '"R$" #,##0.00', porcentagem: "0.0%", data: "dd/mm/yyyy" };

export function tabelaEmXlsx(aba: string, titulo: string, colunas: Coluna[], linhas: Celula[][]): ArrayBuffer {
  const dados: Celula[][] = [[titulo], [], colunas.map(c => c.titulo), ...linhas];
  const folha = XLSX.utils.aoa_to_sheet(dados, { cellDates: true });
  colunas.forEach((c, k) => {
    const z = FORMATOS[c.tipo ?? "texto"];
    if (!z) return;
    for (let r = 3; r < dados.length; r++) {
      const celula = folha[XLSX.utils.encode_cell({ r, c: k })] as XLSX.CellObject | undefined;
      if (celula && (celula.t === "n" || celula.t === "d")) celula.z = z;
    }
  });
  folha["!cols"] = colunas.map((c, k) => ({
    wch: Math.min(60, Math.max(8, c.titulo.length + 2, ...linhas.slice(0, 500).map(l => formatar(l[k], c.tipo).length + 2))),
  }));
  if (colunas.length) folha["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 2, c: 0 }, e: { r: Math.max(2, dados.length - 1), c: colunas.length - 1 } }) };
  folha["!merges"] = colunas.length > 1 ? [{ s: { r: 0, c: 0 }, e: { r: 0, c: colunas.length - 1 } }] : [];
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, folha, aba.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Dados");
  return XLSX.write(livro, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}
