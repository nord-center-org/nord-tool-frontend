/**
 * Caixa de PDF (SPEC-40 E067, parte 1): juntar, separar páginas e transformar imagens em PDF, com o pdf-lib que o
 * NordTool já usa. Tudo no aparelho; PDF com senha não abre aqui. A tela fica em pages/FerramentaCaixaPdf.tsx.
 */
import { PDFDocument } from "pdf-lib";

export const LIMITE_ARQUIVOS = 50;
export const LIMITE_BYTES = 200 * 1024 * 1024;

/**
 * Lê "1-3, 5, 8-" numa lista de grupos de páginas (base 0), cada grupo vira um PDF. "8-" vai até a última.
 * Devolve null quando alguma parte não é página válida.
 */
export function lerIntervalos(texto: string, total: number): number[][] | null {
  const partes = texto.split(/[,;]/).map(p => p.trim()).filter(Boolean);
  if (!partes.length || total < 1) return null;
  const grupos: number[][] = [];
  for (const p of partes) {
    const m = /^(\d+)\s*(?:-\s*(\d*))?$/.exec(p);
    if (!m) return null;
    const de = Number(m[1]), ate = m[2] === undefined ? de : m[2] === "" ? total : Number(m[2]);
    if (de < 1 || ate < de || ate > total) return null;
    grupos.push(Array.from({ length: ate - de + 1 }, (_, i) => de - 1 + i));
  }
  return grupos;
}

/** Cada página num grupo próprio: [[0], [1], …]. */
export const umaPorPagina = (total: number): number[][] => Array.from({ length: total }, (_, i) => [i]);

async function abrir(bytes: Uint8Array): Promise<PDFDocument> {
  try { return await PDFDocument.load(bytes); }
  catch (e) {
    throw new Error(/encrypt/i.test(String(e)) ? "Este PDF tem senha. Tire a senha no programa que o gerou e tente de novo." : "Este arquivo não parece um PDF válido.", { cause: e });
  }
}

export async function contarPaginas(bytes: Uint8Array): Promise<number> {
  return (await abrir(bytes)).getPageCount();
}

/** Junta os PDFs na ordem dada num só. */
export async function juntarPdfs(arquivos: Uint8Array[]): Promise<Uint8Array> {
  const saida = await PDFDocument.create();
  for (const bytes of arquivos) {
    const doc = await abrir(bytes);
    for (const p of await saida.copyPages(doc, doc.getPageIndices())) saida.addPage(p);
  }
  return saida.save();
}

/** Um PDF para cada grupo de páginas. */
export async function separarPdf(bytes: Uint8Array, grupos: number[][]): Promise<Uint8Array[]> {
  const doc = await abrir(bytes);
  const saidas: Uint8Array[] = [];
  for (const g of grupos) {
    const novo = await PDFDocument.create();
    for (const p of await novo.copyPages(doc, g)) novo.addPage(p);
    saidas.push(await novo.save());
  }
  return saidas;
}

export interface Imagem { bytes: Uint8Array; tipo: "png" | "jpg"; w: number; h: number }
export type TamanhoPagina = "a4" | "imagem";

/** Cada imagem numa página: em A4 (em pé ou deitada, como a imagem) com margem, ou no tamanho da própria imagem. */
export async function imagensEmPdf(imagens: Imagem[], tamanho: TamanhoPagina): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  for (const img of imagens) {
    const emb = img.tipo === "png" ? await pdf.embedPng(img.bytes) : await pdf.embedJpg(img.bytes);
    if (tamanho === "imagem") {
      const k = 72 / 150;
      pdf.addPage([img.w * k, img.h * k]).drawImage(emb, { x: 0, y: 0, width: img.w * k, height: img.h * k });
      continue;
    }
    const [pw, ph] = img.w > img.h ? [842, 595] : [595, 842];
    const k = Math.min((pw - 56) / img.w, (ph - 56) / img.h);
    pdf.addPage([pw, ph]).drawImage(emb, { x: (pw - img.w * k) / 2, y: (ph - img.h * k) / 2, width: img.w * k, height: img.h * k });
  }
  return pdf.save();
}

/** "obra.pdf" + grupo [2,3,4] → "obra-p3-5.pdf". */
export function nomeDaParte(original: string, grupo: number[]): string {
  const base = original.replace(/\.pdf$/i, "") || "documento";
  const de = grupo[0] + 1, ate = grupo[grupo.length - 1] + 1;
  return `${base}-p${de}${ate !== de ? `-${ate}` : ""}.pdf`;
}
