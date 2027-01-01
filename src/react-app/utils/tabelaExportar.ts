/**
 * Exportar tabelas com acabamento (SPEC-40 E070): o mesmo formato para qualquer tela que exporta uma tabela. O PDF
 * sai em A4 deitado com título, data, cabeçalho repetido, linhas zebradas, números à direita e "página x de y".
 * A planilha fica em tabelaXlsx.ts. Tudo no aparelho.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export type TipoColuna = "texto" | "numero" | "inteiro" | "moeda" | "porcentagem" | "data";
export interface Coluna { titulo: string; tipo?: TipoColuna; peso?: number }
export type Celula = string | number | Date | null | undefined;

const NUMERICOS: TipoColuna[] = ["numero", "inteiro", "moeda", "porcentagem"];
export const alinhaDireita = (c: Coluna) => NUMERICOS.includes(c.tipo ?? "texto");

/** A célula como aparece no PDF, no jeito brasileiro. */
export function formatar(v: Celula, tipo: TipoColuna = "texto"): string {
  if (v === null || v === undefined || v === "") return "";
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? "" : v.toLocaleDateString("pt-BR");
  if (typeof v === "string") return v;
  if (!Number.isFinite(v)) return "";
  if (tipo === "moeda") return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  if (tipo === "inteiro") return Math.round(v).toLocaleString("pt-BR");
  if (tipo === "porcentagem") return `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
  return v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

const limpar = (f: PDFFont, t: string) => Array.from(t.replace(/[\r\n\t]+/g, " ")).map(c => { try { f.encodeText(c); return c; } catch { return "?"; } }).join("");
function truncar(f: PDFFont, t: string, largura: number, tam: number): string {
  let v = limpar(f, t);
  if (f.widthOfTextAtSize(v, tam) <= largura) return v;
  while (v && f.widthOfTextAtSize(`${v}…`, tam) > largura) v = v.slice(0, -1);
  return v ? `${v}…` : "";
}

const A4_DEITADO: [number, number] = [841.89, 595.28];
const MARGEM = 28, ALTURA = 16, TAM = 8.5;
const TINTA = rgb(0.08, 0.16, 0.25), SUAVE = rgb(0.35, 0.41, 0.46), ZEBRA = rgb(0.96, 0.97, 0.98), FAIXA = rgb(0.88, 0.92, 0.97);

/** Quantas linhas de dados cabem na primeira página e nas seguintes. */
export function linhasPorPagina(): { primeira: number; demais: number } {
  const util = A4_DEITADO[1] - MARGEM * 2 - 20;
  return { primeira: Math.floor((util - 44 - ALTURA) / ALTURA), demais: Math.floor((util - ALTURA) / ALTURA) };
}

export async function tabelaEmPdf(titulo: string, subtitulo: string, colunas: Coluna[], linhas: Celula[][], quando = new Date()): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(titulo); pdf.setCreator("NordTool");
  const fonte = await pdf.embedFont(StandardFonts.Helvetica), negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const largura = A4_DEITADO[0] - MARGEM * 2, soma = colunas.reduce((t, c) => t + (c.peso ?? 1), 0);
  const larguras = colunas.map(c => ((c.peso ?? 1) / soma) * largura);
  const { primeira, demais } = linhasPorPagina();
  const paginas: PDFPage[] = [];
  let i = 0;
  do {
    const pagina = pdf.addPage(A4_DEITADO);
    paginas.push(pagina);
    let y = A4_DEITADO[1] - MARGEM;
    if (paginas.length === 1) {
      pagina.drawText(truncar(negrito, titulo, largura, 14), { x: MARGEM, y: y - 14, size: 14, font: negrito, color: TINTA });
      const linha2 = [subtitulo, `Gerado pelo NordTool em ${quando.toLocaleString("pt-BR")}`].filter(Boolean).join(" · ");
      pagina.drawText(truncar(fonte, linha2, largura, 9), { x: MARGEM, y: y - 30, size: 9, font: fonte, color: SUAVE });
      y -= 44;
    }
    const cabecalho = y - ALTURA;
    pagina.drawRectangle({ x: MARGEM, y: cabecalho, width: largura, height: ALTURA, color: FAIXA });
    let x = MARGEM;
    colunas.forEach((c, k) => {
      const t = truncar(negrito, c.titulo, larguras[k] - 6, TAM);
      const tx = alinhaDireita(c) ? x + larguras[k] - 3 - negrito.widthOfTextAtSize(t, TAM) : x + 3;
      pagina.drawText(t, { x: tx, y: cabecalho + 5, size: TAM, font: negrito, color: TINTA });
      x += larguras[k];
    });
    y = cabecalho;
    const cabem = paginas.length === 1 ? primeira : demais;
    for (let n = 0; n < cabem && i < linhas.length; n++, i++) {
      y -= ALTURA;
      if (i % 2) pagina.drawRectangle({ x: MARGEM, y, width: largura, height: ALTURA, color: ZEBRA });
      x = MARGEM;
      colunas.forEach((c, k) => {
        const t = truncar(fonte, formatar(linhas[i][k], c.tipo), larguras[k] - 6, TAM);
        const tx = alinhaDireita(c) ? x + larguras[k] - 3 - fonte.widthOfTextAtSize(t, TAM) : x + 3;
        pagina.drawText(t, { x: tx, y: y + 5, size: TAM, font: fonte, color: TINTA });
        x += larguras[k];
      });
    }
  } while (i < linhas.length);
  paginas.forEach((p, k) => {
    const t = `${linhas.length} ${linhas.length === 1 ? "linha" : "linhas"} · página ${k + 1} de ${paginas.length}`;
    p.drawText(t, { x: A4_DEITADO[0] - MARGEM - fonte.widthOfTextAtSize(t, 8), y: MARGEM - 12, size: 8, font: fonte, color: SUAVE });
  });
  return pdf.save();
}
