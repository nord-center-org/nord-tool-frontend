import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import * as XLSX from "xlsx";

import type { RetiradaControleChaves } from "../services/ControleChavesService";
import { COLUNAS_EXPORTACAO, linhasExportacao, textoEtiqueta } from "./controleChaves.ts";
import { gerarQr } from "./games/qrcode.ts";

const A4_DEITADO: [number, number] = [841.89, 595.28];
const A4: [number, number] = [595.28, 841.89];
const MARGEM = 28;
const TINTA = rgb(0.08, 0.16, 0.25);
const SUAVE = rgb(0.35, 0.41, 0.46);
const LINHA = rgb(0.85, 0.88, 0.91);
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Helvetica (WinAnsi) não cobre todo Unicode: caracteres sem glifo viram "?". */
const limpar = (f: PDFFont, t: string) => Array.from(t).map(c => { try { f.encodeText(c); return c; } catch { return "?"; } }).join("");

const truncar = (f: PDFFont, t: string, largura: number, tamanho: number) => {
  let v = limpar(f, t);
  if (f.widthOfTextAtSize(v, tamanho) <= largura) return v;
  while (v && f.widthOfTextAtSize(`${v}…`, tamanho) > largura) v = v.slice(0, -1);
  return v ? `${v}…` : "";
};

/** Planilha (.xlsx) com o histórico filtrado. */
export function planilhaHistorico(retiradas: RetiradaControleChaves[], nome: string): File {
  const folha = XLSX.utils.aoa_to_sheet([[...COLUNAS_EXPORTACAO], ...linhasExportacao(retiradas)]);
  folha["!cols"] = COLUNAS_EXPORTACAO.map((_, i) => ({ wch: i === 1 || i === 7 || i === 12 ? 28 : 18 }));
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, folha, "Histórico");
  const dados = XLSX.write(livro, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  return new File([dados], `${nome}.xlsx`, { type: XLSX_MIME });
}

/** Colunas do PDF (cabem numa página deitada): índice em COLUNAS_EXPORTACAO e largura relativa. */
const COLUNAS_PDF: [number, number][] = [[0, 1.3], [1, 1.4], [3, 1.6], [5, 1.1], [6, 1.1], [7, 1.2], [9, 1.4], [10, 1.1], [11, 0.9]];

/** PDF do histórico filtrado (A4 deitado, cabeçalho repetido em cada página). */
export async function pdfHistorico(retiradas: RetiradaControleChaves[], titulo: string, subtitulo: string, nome: string): Promise<File> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(titulo);
  pdf.setCreator("NordTool");
  const fonte = await pdf.embedFont(StandardFonts.Helvetica);
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const linhas = linhasExportacao(retiradas);
  const largura = A4_DEITADO[0] - MARGEM * 2;
  const soma = COLUNAS_PDF.reduce((t, [, w]) => t + w, 0);
  const larguras = COLUNAS_PDF.map(([, w]) => (w / soma) * largura);
  const alturaLinha = 16;
  let pagina = pdf.addPage(A4_DEITADO);
  let y = 0;
  const cabecalho = () => {
    y = A4_DEITADO[1] - MARGEM;
    pagina.drawText(limpar(negrito, titulo), { x: MARGEM, y: y - 12, size: 14, font: negrito, color: TINTA });
    pagina.drawText(limpar(fonte, subtitulo), { x: MARGEM, y: y - 28, size: 9, font: fonte, color: SUAVE });
    y -= 48;
    let x = MARGEM;
    COLUNAS_PDF.forEach(([indice], i) => {
      pagina.drawText(truncar(negrito, COLUNAS_EXPORTACAO[indice], larguras[i] - 4, 8), { x, y, size: 8, font: negrito, color: SUAVE });
      x += larguras[i];
    });
    y -= 6;
    pagina.drawLine({ start: { x: MARGEM, y }, end: { x: MARGEM + largura, y }, thickness: 0.6, color: LINHA });
    y -= alturaLinha - 4;
  };
  cabecalho();
  if (!linhas.length) pagina.drawText("Nenhuma retirada com esses filtros.", { x: MARGEM, y, size: 9, font: fonte, color: SUAVE });
  for (const linha of linhas) {
    if (y < MARGEM + alturaLinha) {
      pagina = pdf.addPage(A4_DEITADO);
      cabecalho();
    }
    let x = MARGEM;
    COLUNAS_PDF.forEach(([indice], i) => {
      pagina.drawText(truncar(fonte, linha[indice] ?? "", larguras[i] - 4, 8), { x, y, size: 8, font: fonte, color: TINTA });
      x += larguras[i];
    });
    pagina.drawLine({ start: { x: MARGEM, y: y - 5 }, end: { x: MARGEM + largura, y: y - 5 }, thickness: 0.3, color: LINHA });
    y -= alturaLinha;
  }
  const bytes = await pdf.save();
  return new File([bytes as BlobPart], `${nome}.pdf`, { type: "application/pdf" });
}

/**
 * Etiquetas para imprimir e colar no chaveiro: um QR com "CHAVE:<apartamento>" e o nome embaixo.
 * Ler a etiqueta no campo "Receber por código" acha a retirada em campo desse apartamento.
 */
export async function pdfEtiquetas(nomes: string[], nome: string): Promise<File> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Etiquetas das chaves");
  pdf.setCreator("NordTool");
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const colunas = 4;
  const linhasPorPagina = 6;
  const celulaL = (A4[0] - MARGEM * 2) / colunas;
  const celulaA = (A4[1] - MARGEM * 2) / linhasPorPagina;
  const ladoQr = Math.min(celulaL, celulaA) - 34;
  let pagina = pdf.addPage(A4);
  nomes.forEach((apartamento, i) => {
    const posicao = i % (colunas * linhasPorPagina);
    if (i > 0 && posicao === 0) pagina = pdf.addPage(A4);
    const coluna = posicao % colunas;
    const linha = Math.floor(posicao / colunas);
    const x0 = MARGEM + coluna * celulaL;
    const yTopo = A4[1] - MARGEM - linha * celulaA;
    pagina.drawRectangle({ x: x0 + 2, y: yTopo - celulaA + 2, width: celulaL - 4, height: celulaA - 4, borderColor: LINHA, borderWidth: 0.5 });
    const qr = gerarQr(textoEtiqueta(apartamento));
    const margemQr = 2;
    const modulos = qr.tamanho + margemQr * 2;
    const passo = ladoQr / modulos;
    const xQr = x0 + (celulaL - ladoQr) / 2;
    const yQr = yTopo - 8 - ladoQr;
    qr.modulos.forEach((linhaQr, yy) => linhaQr.forEach((escuro, xx) => {
      if (escuro) {
        pagina.drawRectangle({
          x: xQr + (xx + margemQr) * passo, y: yQr + ladoQr - (yy + margemQr + 1) * passo,
          width: passo, height: passo, color: TINTA,
        });
      }
    }));
    const texto = truncar(negrito, apartamento, celulaL - 12, 11);
    const larguraTexto = negrito.widthOfTextAtSize(texto, 11);
    pagina.drawText(texto, { x: x0 + (celulaL - larguraTexto) / 2, y: yQr - 16, size: 11, font: negrito, color: TINTA });
  });
  const bytes = await pdf.save();
  return new File([bytes as BlobPart], `${nome}.pdf`, { type: "application/pdf" });
}
