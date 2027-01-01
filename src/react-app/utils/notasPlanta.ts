/**
 * Notas na planta (SPEC-40 E079, parte 1): comentários numerados, medidas guardadas e fotos presos a um ponto do
 * DXF, e o PDF com a vista da planta e a lista das notas. Tudo no aparelho; o envio para a obra é a parte 2.
 */
import type { PDFFont } from "pdf-lib";

import type { Ponto } from "./dxf.ts";

export interface Foto { bytes: Uint8Array; w: number; h: number }
export interface Nota { n: number; ponto: Ponto; texto: string; medida?: string; foto?: Foto }
export interface Planta { png: Uint8Array; w: number; h: number }

export const LADO_FOTO = 1280;
export const MAX_NOTAS = 200;

export function proximoNumero(notas: Nota[]): number {
  return notas.reduce((m, x) => Math.max(m, x.n), 0) + 1;
}

/** Tamanho da foto reduzida, com no máximo `lado` no maior lado e sem aumentar. */
export function tamanhoDaFoto(w: number, h: number, lado = LADO_FOTO): { w: number; h: number } {
  const k = Math.min(1, lado / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

const TROCAS: Record<string, string> = { "\u2212": "-", "\u2013": "-", "\u2014": "-", "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2026": "...", "\u2022": "-" };

/** O texto só com letras que a fonte padrão do PDF tem (Latin-1); o resto vira "?". */
export function textoParaPdf(s: string): string {
  return [...s.replace(/\r\n?/g, "\n")].map(c => TROCAS[c] ?? (c === "\n" || (c >= " " && c.charCodeAt(0) <= 0xff && c !== "\u007f") ? c : "?")).join("");
}

/** Quebra o texto em linhas que cabem em `largura`, respeitando as quebras que já existem. */
export function quebrarLinhas(texto: string, largura: number, medir: (s: string) => number): string[] {
  const linhas: string[] = [];
  for (const paragrafo of texto.split("\n")) {
    let atual = "";
    for (const palavra of paragrafo.split(/\s+/).filter(Boolean)) {
      const tentativa = atual ? `${atual} ${palavra}` : palavra;
      if (medir(tentativa) <= largura || !atual) atual = tentativa;
      else { linhas.push(atual); atual = palavra; }
    }
    linhas.push(atual);
  }
  return linhas;
}

/** O PDF: a vista da planta numa A4 deitada e depois as notas, com a medida e a foto de cada uma. */
export async function montarPdfPlanta(titulo: string, planta: Planta, notas: Nota[], data: Date): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const fonte = await pdf.embedFont(StandardFonts.Helvetica), negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const cinza = rgb(0.4, 0.45, 0.5), escrever = (f: PDFFont, t: string, x: number, y: number, size: number, cor = rgb(0.1, 0.12, 0.15)) =>
    ({ x, y, size, font: f, color: cor, text: textoParaPdf(t) });
  const quando = data.toLocaleString("pt-BR");
  pdf.setTitle(textoParaPdf(titulo)); pdf.setCreator("NordTool");

  const capa = pdf.addPage([842, 595]);
  const t1 = escrever(negrito, titulo, 32, 560, 14); capa.drawText(t1.text, t1);
  const t2 = escrever(fonte, `Gerado no NordTool em ${quando} · ${notas.length} ${notas.length === 1 ? "nota" : "notas"}`, 32, 544, 9, cinza); capa.drawText(t2.text, t2);
  const img = await pdf.embedPng(planta.png);
  const k = Math.min(778 / planta.w, 500 / planta.h);
  capa.drawImage(img, { x: 32 + (778 - planta.w * k) / 2, y: 28 + (500 - planta.h * k) / 2, width: planta.w * k, height: planta.h * k });

  let pagina = pdf.addPage([595, 842]), y = 800;
  const nova = () => { pagina = pdf.addPage([595, 842]); y = 800; };
  const cab = escrever(negrito, "Notas da planta", 40, y, 13); pagina.drawText(cab.text, cab); y -= 28;
  if (!notas.length) { const v = escrever(fonte, "Nenhuma nota nesta planta.", 40, y, 10, cinza); pagina.drawText(v.text, v); }
  for (const nota of [...notas].sort((a, b) => a.n - b.n)) {
    const corpo = [nota.medida, nota.texto.trim()].filter(Boolean).join("\n") || "(sem texto)";
    const linhas = quebrarLinhas(textoParaPdf(corpo), 480, s => fonte.widthOfTextAtSize(s, 10));
    const foto = nota.foto ? await pdf.embedJpg(nota.foto.bytes) : null;
    const fk = foto && nota.foto ? Math.min(240 / nota.foto.w, 180 / nota.foto.h) : 0;
    const altura = 18 + linhas.length * 13 + (foto && nota.foto ? nota.foto.h * fk + 8 : 0);
    if (y - altura < 40) nova();
    const n = escrever(negrito, `${nota.n}.`, 40, y, 11); pagina.drawText(n.text, n);
    for (const l of linhas) { const e = escrever(fonte, l, 64, y, 10); pagina.drawText(e.text, e); y -= 13; }
    if (foto && nota.foto) { const h = nota.foto.h * fk; pagina.drawImage(foto, { x: 64, y: y - h, width: nota.foto.w * fk, height: h }); y -= h + 8; }
    y -= 14;
  }
  return pdf.save();
}

/** Tamanho da legenda de foto do diário de obra (o mesmo do campo de legenda dele). */
export const LEGENDA_MAX = 300;

const cortar = (s: string, limite: number) => (s.length <= limite ? s : `${s.slice(0, limite - 1).trimEnd()}…`);
const resumo = (x: Nota) => [x.medida, x.texto.trim()].filter(Boolean).join(" · ") || "sem texto";

/** Legenda da vista da planta no diário: o nome e as notas em sequência, cortada no limite. */
export function legendaDaPlanta(nome: string, notas: Nota[], limite = LEGENDA_MAX): string {
  const lista = [...notas].sort((a, b) => a.n - b.n).map(x => `${x.n}) ${resumo(x)}`).join("; ");
  return cortar(`Planta ${nome}${notas.length ? `: ${lista}` : ""}`.replace(/\s+/g, " "), limite);
}

/** Legenda da foto de uma nota no diário. */
export function legendaDaNota(nome: string, nota: Nota, limite = LEGENDA_MAX): string {
  return cortar(`Nota ${nota.n} da planta ${nome}: ${resumo(nota)}`.replace(/\s+/g, " "), limite);
}
