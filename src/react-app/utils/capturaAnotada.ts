/**
 * Captura anotada (SPEC-40 E039): as contas da tela de captura ficam aqui, puras e testadas — a caixa do recorte,
 * a passagem do ponto na tela para o pixel da imagem, a ponta da seta e a lista de anotações com desfazer.
 * A tela fica em pages/FerramentaCapturaAnotada.tsx.
 */
export interface Ponto { x: number; y: number }
export interface Caixa { x: number; y: number; w: number; h: number }
export type TipoAnotacao = "seta" | "retangulo" | "destaque" | "texto" | "numero";
export interface Anotacao { tipo: TipoAnotacao; de: Ponto; ate: Ponto; cor: string; texto?: string; numero?: number }

export const CORES = ["#dc2626", "#2563eb", "#16a34a", "#f59e0b", "#111827"] as const;
/** Menor recorte aceito, em pixels da imagem: abaixo disso o arraste foi um clique. */
export const RECORTE_MINIMO = 8;

/** A caixa entre dois pontos, com largura e altura positivas e presa dentro da imagem. */
export function caixaEntre(a: Ponto, b: Ponto, largura: number, altura: number): Caixa {
  const x0 = Math.max(0, Math.min(a.x, b.x)), y0 = Math.max(0, Math.min(a.y, b.y));
  const x1 = Math.min(largura, Math.max(a.x, b.x)), y1 = Math.min(altura, Math.max(a.y, b.y));
  return { x: Math.round(x0), y: Math.round(y0), w: Math.max(0, Math.round(x1 - x0)), h: Math.max(0, Math.round(y1 - y0)) };
}

export function recorteValido(c: Caixa): boolean {
  return c.w >= RECORTE_MINIMO && c.h >= RECORTE_MINIMO;
}

/** O ponto do mouse (na imagem mostrada em `mostrada`) em pixels da imagem de verdade. */
export function pontoNaImagem(cliente: Ponto, mostrada: Pick<DOMRect, "left" | "top" | "width" | "height">, largura: number, altura: number): Ponto {
  const x = ((cliente.x - mostrada.left) / (mostrada.width || 1)) * largura;
  const y = ((cliente.y - mostrada.top) / (mostrada.height || 1)) * altura;
  return { x: Math.min(largura, Math.max(0, x)), y: Math.min(altura, Math.max(0, y)) };
}

/** Os dois cantos da ponta da seta que sai de `de` e chega em `ate`. */
export function pontaDaSeta(de: Ponto, ate: Ponto, tamanho: number): [Ponto, Ponto] {
  const ang = Math.atan2(ate.y - de.y, ate.x - de.x), abre = Math.PI / 7;
  return [
    { x: ate.x - tamanho * Math.cos(ang - abre), y: ate.y - tamanho * Math.sin(ang - abre) },
    { x: ate.x - tamanho * Math.cos(ang + abre), y: ate.y - tamanho * Math.sin(ang + abre) },
  ];
}

/** Espessura do traço que acompanha o tamanho da imagem, para a anotação não sumir numa tela 4K. */
export function espessura(largura: number, altura: number): number {
  return Math.max(2, Math.round(Math.max(largura, altura) / 400));
}

/** O próximo número dos marcadores 1, 2, 3, contando os que já estão na imagem. */
export function proximoNumero(lista: Anotacao[]): number {
  return lista.reduce((m, a) => (a.tipo === "numero" && a.numero ? Math.max(m, a.numero) : m), 0) + 1;
}

/** Uma anotação só entra se tiver tamanho (texto e número entram com um clique). */
export function anotacaoValida(a: Anotacao): boolean {
  if (a.tipo === "texto") return !!a.texto?.trim();
  if (a.tipo === "numero") return true;
  return Math.hypot(a.ate.x - a.de.x, a.ate.y - a.de.y) >= 4;
}

/** Nome do arquivo da captura: "captura-2027-01-01-12-05-09.png" no horário local. */
export function nomeDaCaptura(data: Date): string {
  const d = (n: number) => String(n).padStart(2, "0");
  return `captura-${data.getFullYear()}-${d(data.getMonth() + 1)}-${d(data.getDate())}-${d(data.getHours())}-${d(data.getMinutes())}-${d(data.getSeconds())}.png`;
}

/** Pilha de estados para desfazer e refazer, com limite. */
export class Historico<T> {
  private passado: T[] = [];
  private futuro: T[] = [];
  private limite: number;
  constructor(limite = 50) { this.limite = limite; }
  guardar(atual: T) { this.passado.push(atual); if (this.passado.length > this.limite) this.passado.shift(); this.futuro = []; }
  desfazer(atual: T): T | null { const v = this.passado.pop(); if (v === undefined) return null; this.futuro.push(atual); return v; }
  refazer(atual: T): T | null { const v = this.futuro.pop(); if (v === undefined) return null; this.passado.push(atual); return v; }
  get podeDesfazer() { return this.passado.length > 0; }
  get podeRefazer() { return this.futuro.length > 0; }
}
