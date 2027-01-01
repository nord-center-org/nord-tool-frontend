/**
 * Tamanhos prontos para começar uma imagem do zero no editor (SPEC-40 E071): capas de apresentação e de
 * relatório, post, story e miniatura de vídeo, com a cor de fundo escolhida.
 */
export interface Capa { id: string; rotulo: string; w: number; h: number; uso: string }

export const CAPAS: Capa[] = [
  { id: "apresentacao", rotulo: "Capa de apresentação", w: 1920, h: 1080, uso: "slide 16:9, tela cheia" },
  { id: "relatorio", rotulo: "Capa de relatório A4", w: 1240, h: 1754, uso: "A4 em pé, 150 dpi" },
  { id: "relatorio-deitado", rotulo: "Folha A4 deitada", w: 1754, h: 1240, uso: "A4 deitada, 150 dpi" },
  { id: "post", rotulo: "Post quadrado", w: 1080, h: 1080, uso: "Instagram e WhatsApp" },
  { id: "story", rotulo: "Story", w: 1080, h: 1920, uso: "stories e status, em pé" },
  { id: "miniatura", rotulo: "Miniatura de vídeo", w: 1280, h: 720, uso: "YouTube e vídeos" },
];

export const CORES_FUNDO = ["#ffffff", "#0f172a", "#1d4ed8", "#f59e0b", "#15803d"] as const;

/** Aceita só cor hexadecimal de 6 dígitos; qualquer outra coisa vira branco. */
export function corDeFundo(cor: string): string {
  return /^#[0-9a-f]{6}$/i.test(cor) ? cor.toLowerCase() : "#ffffff";
}

/** Tamanho livre escolhido pela pessoa, preso entre 16 e o maior lado que o editor abre. */
export function tamanhoLivre(w: number, h: number, maximo = 4096): { w: number; h: number } {
  const prender = (v: number) => Math.min(maximo, Math.max(16, Math.round(Number.isFinite(v) ? v : 0)));
  return { w: prender(w), h: prender(h) };
}

/** "1920 × 1080" com a proporção quando ela é conhecida: "1920 × 1080 (16:9)". */
export function descreverTamanho(w: number, h: number): string {
  const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
  const d = mdc(w, h), rw = w / d, rh = h / d;
  return rw <= 21 && rh <= 21 ? `${w} × ${h} (${rw}:${rh})` : `${w} × ${h}`;
}
