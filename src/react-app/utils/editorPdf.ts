import { degrees, PDFDocument, PDFName } from "pdf-lib";

export const LIMITE_PDF = 48 * 1024 * 1024;
export const LIMITE_ASSINATURA = 3 * 1024 * 1024;
export const LIMITE_PAGINAS = 300;
export type ImagemAssinatura = { bytes: Uint8Array; tipo: "png" | "jpg"; url: string; proporcao: number };
export type AssinaturaPdf = { imagem: ImagemAssinatura; x: number; y: number; largura: number; giro?: number };
export type PaginaPdf = { indice: number; giro: number; assinaturas: AssinaturaPdf[] };

export const anguloPdf = (angulo: number) => ((angulo % 360) + 360) % 360;

export function moverPaginaPdf(paginas: PaginaPdf[], indice: number, passo: -1 | 1): PaginaPdf[] {
  const de = paginas.findIndex(p => p.indice === indice);
  const para = de + passo;
  if (de < 0 || para < 0 || para >= paginas.length) return paginas;
  const novas = paginas.slice();
  [novas[de], novas[para]] = [novas[para], novas[de]];
  return novas;
}

/** Posição e tamanho em fração da área visível. Mantém a imagem inteira dentro da página. */
export function caixaAssinatura(x: number, y: number, largura: number, aspecto: number, paginaAspecto: number) {
  const w = Math.min(largura, 0.98, 0.98 * aspecto / paginaAspecto);
  const h = w * paginaAspecto / aspecto;
  return {
    x: Math.max(0, Math.min(1 - w, x - w / 2)),
    y: Math.max(0, Math.min(1 - h, y - h / 2)),
    w, h,
  };
}

/** Caixa da imagem não girada, centrada para manter a assinatura inteira após girar. */
export function layoutAssinatura(a: AssinaturaPdf, aspecto: number) {
  const giro = anguloPdf(a.giro ?? 0);
  if (giro % 180 === 0) return caixaAssinatura(a.x, a.y, a.largura, a.imagem.proporcao, aspecto);
  const caixa = caixaAssinatura(a.x, a.y, a.largura / a.imagem.proporcao, 1 / a.imagem.proporcao, aspecto);
  const w = caixa.h / aspecto;
  const h = caixa.w * aspecto;
  return { x: caixa.x + (caixa.w - w) / 2, y: caixa.y + (caixa.h - h) / 2, w, h };
}

export function girarPaginaComAssinaturas(pagina: PaginaPdf, aspecto: number): PaginaPdf {
  return { ...pagina, giro: anguloPdf(pagina.giro + 90), assinaturas: pagina.assinaturas.map(a => {
    const c = layoutAssinatura(a, aspecto);
    return { ...a, x: 1 - (c.y + c.h / 2), y: c.x + c.w / 2, largura: c.w * aspecto, giro: anguloPdf((a.giro ?? 0) + 90) };
  }) };
}

export function desenhoAssinatura(dimensoes: { x: number; y: number; width: number; height: number }, rotacao: number, a: AssinaturaPdf) {
  const { x, y, width, height } = dimensoes;
  const giro = anguloPdf(rotacao);
  const invertida = giro === 90 || giro === 270;
  const w = invertida ? height : width;
  const h = invertida ? width : height;
  const caixa = layoutAssinatura(a, w / h);
  const assinaturaGiro = anguloPdf(a.giro ?? 0);
  // A origem do drawImage é o canto inferior esquerdo antes da rotação.
  const u = assinaturaGiro === 90 ? caixa.x + (caixa.w - caixa.h * h / w) / 2
    : assinaturaGiro === 180 ? caixa.x + caixa.w
      : assinaturaGiro === 270 ? caixa.x + (caixa.w + caixa.h * h / w) / 2 : caixa.x;
  const v = assinaturaGiro === 90 ? caixa.y + (caixa.h - caixa.w * w / h) / 2
    : assinaturaGiro === 180 ? caixa.y
      : assinaturaGiro === 270 ? caixa.y + (caixa.h + caixa.w * w / h) / 2 : caixa.y + caixa.h;
  const pos = giro === 90 ? [v * width, u * height]
    : giro === 180 ? [(1 - u) * width, v * height]
      : giro === 270 ? [(1 - v) * width, (1 - u) * height]
        : [u * width, (1 - v) * height];
  return { x: x + pos[0], y: y + pos[1], width: caixa.w * w, height: caixa.h * h, rotate: degrees(anguloPdf(giro - assinaturaGiro)) };
}

export async function lerPdfEditor(bytes: Uint8Array): Promise<PDFDocument> {
  if (bytes.length > LIMITE_PDF) throw new Error("Escolha um PDF de até 48 MB.");
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  if (!pdf.getPageCount() || pdf.getPageCount() > LIMITE_PAGINAS) throw new Error("Escolha um PDF de 1 a 300 páginas.");
  return pdf;
}

export async function exportarPdfEditado(origem: PDFDocument, paginas: PaginaPdf[]) {
  if (!paginas.length) throw new Error("Mantenha pelo menos uma página.");
  const destino = await PDFDocument.create();
  const imagens = new Map<ImagemAssinatura, Awaited<ReturnType<PDFDocument["embedPng"]>>>();
  const copiadas = await destino.copyPages(origem, paginas.map(p => p.indice));
  for (const [i, pg] of copiadas.entries()) {
    const config = paginas[i];
    const giro = anguloPdf(pg.getRotation().angle + config.giro);
    pg.setRotation(degrees(giro));
    // Não transportar ações nem widgets interativos (inclusive assinaturas de certificado).
    pg.node.delete(PDFName.of("AA"));
    pg.node.delete(PDFName.of("Annots"));
    for (const a of config.assinaturas) {
      let imagem = imagens.get(a.imagem);
      if (!imagem) {
        imagem = await (a.imagem.tipo === "png" ? destino.embedPng(a.imagem.bytes) : destino.embedJpg(a.imagem.bytes));
        imagens.set(a.imagem, imagem);
      }
      pg.drawImage(imagem, desenhoAssinatura(pg.getCropBox(), giro, a));
    }
    destino.addPage(pg);
  }
  return destino.save();
}
