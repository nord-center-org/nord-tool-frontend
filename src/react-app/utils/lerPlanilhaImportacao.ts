import * as XLSX from "xlsx";

/**
 * Primeira aba de um Excel ou CSV como matriz de células, com o número da primeira linha no arquivo
 * (a planilha pode não começar na linha 1). Linhas em branco entram para a numeração bater com o Excel.
 */
export function matrizDaPrimeiraAba(dados: ArrayBuffer | Uint8Array): { matriz: unknown[][]; inicio: number } {
  const livro = XLSX.read(dados, { type: "array", cellDates: true });
  const aba = livro.Sheets[livro.SheetNames[0]];
  if (!aba) return { matriz: [], inicio: 1 };
  const inicio = aba["!ref"] ? XLSX.utils.decode_range(aba["!ref"]).s.r + 1 : 1;
  return { matriz: XLSX.utils.sheet_to_json<unknown[]>(aba, { header: 1, defval: "", raw: true, blankrows: true }), inicio };
}
