import { PDFDocument } from "pdf-lib";

import { imagensDoDesign, svgDoDesign, type Design, type ValoresCampos } from "@/react-app/utils/design";

let contexto: CanvasRenderingContext2D | null = null;
/** Mede o texto com a fonte real do navegador (a mesma que o SVG usa). */
export function medirTexto(texto: string, fonteCss: string): number {
  contexto ??= document.createElement("canvas").getContext("2d");
  if (!contexto) return texto.length * 10;
  contexto.font = fonteCss;
  return contexto.measureText(texto).width;
}

const paraDataUrl = (b: Blob) => new Promise<string>((ok, falha) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result));
  r.onerror = () => falha(r.error);
  r.readAsDataURL(b);
});

/**
 * PNG do design: as imagens entram embutidas (data:) para o SVG poder virar imagem sem bloqueio do navegador.
 * `escala` 2 dá ~190 dpi numa A4, bom para imprimir.
 */
export async function pngDoDesign(d: Design, campos: ValoresCampos, carregar: (id: number) => Promise<Blob>, escala = 2): Promise<Blob> {
  const urls = new Map<number, string>();
  await Promise.all(imagensDoDesign(d).map(async id => {
    try { urls.set(id, await paraDataUrl(await carregar(id))); } catch { /* sem a imagem, fica o quadro cinza */ }
  }));
  const svg = svgDoDesign(d, { campos, urlImagem: id => urls.get(id), medir: medirTexto });
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((ok, falha) => { img.onload = () => ok(); img.onerror = () => falha(new Error("Não foi possível desenhar o design.")); img.src = url; });
    const c = document.createElement("canvas");
    c.width = Math.round(d.folha.largura * escala);
    c.height = Math.round(d.folha.altura * escala);
    const g = c.getContext("2d");
    if (!g) throw new Error("Este aparelho não conseguiu gerar a imagem.");
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>(ok => c.toBlob(ok, "image/png"));
    if (!blob) throw new Error("Não foi possível gerar o PNG.");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** PDF de uma página com o design ocupando a folha toda (A4 sai em A4; o resto na proporção, 96 dpi → pontos). */
export async function pdfDoDesign(png: Blob, d: Design): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const w = d.folha.largura * 0.75, h = d.folha.altura * 0.75;
  const pagina = pdf.addPage([w, h]);
  const imagem = await pdf.embedPng(new Uint8Array(await png.arrayBuffer()));
  pagina.drawImage(imagem, { x: 0, y: 0, width: w, height: h });
  return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
}
