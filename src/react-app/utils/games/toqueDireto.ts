/**
 * Modo "Toque" dos Games: a pessoa joga direto na tela, sem controle desenhado.
 * Metade da tela move (o analógico nasce onde o dedo encosta) e a outra metade tem os botões: embaixo é A, em cima é B.
 * Canhoto troca as metades. Só cálculo aqui; o componente cuida dos eventos e do desenho.
 */
import type { Direcao } from "./bombas.ts";
import { eixoAnalogicoToque } from "./configControles.ts";
import { atualizarOrigemToque, type BaseAnalogicoToque, type PosicaoToque } from "./layoutToque.ts";

export type AlvoToqueDireto = "movimento" | "a" | "b";

/** Qual alvo um dedo que encostou em (x, y) aciona, dentro da área de jogo (coordenadas relativas a ela). */
export function alvoDoToque(x: number, y: number, largura: number, altura: number, canhoto = false): AlvoToqueDireto {
  const esquerda = x < largura / 2;
  const movimento = canhoto ? !esquerda : esquerda;
  if (movimento) return "movimento";
  // A fica na parte de baixo, onde o polegar descansa; B ocupa o terço de cima.
  return y < altura * 0.38 ? "b" : "a";
}

/** Raio do analógico invisível, em px, conforme o tamanho escolhido nas preferências. */
export const RAIO_TOQUE_DIRETO = { p: 46, m: 58, g: 72 } as const;

/**
 * Movimento do analógico invisível. A base nasce onde o dedo encostou; em "infinita" ela acompanha arrastos longos,
 * para o dedo nunca "sair" do controle. Retorna vetor (–1 a 1), direção dominante e a posição do pino para desenhar.
 */
export function moverToqueDireto(
  origem: PosicaoToque, atual: PosicaoToque, raio: number, base: BaseAnalogicoToque, zonaMorta: number, sensibilidade: number,
): { origem: PosicaoToque; eixoX: number; eixoY: number; direcao: Direcao | null; pinoX: number; pinoY: number } {
  const mov = atualizarOrigemToque(base === "infinita" ? "infinita" : "dinamica", origem, atual, raio);
  const v = eixoAnalogicoToque(mov.dx / raio, mov.dy / raio, zonaMorta, sensibilidade);
  const direcao: Direcao | null = !v.eixoX && !v.eixoY ? null
    : Math.abs(mov.dx) > Math.abs(mov.dy) ? (mov.dx > 0 ? "direita" : "esquerda") : (mov.dy > 0 ? "baixo" : "cima");
  return { origem: mov.origem, eixoX: v.eixoX, eixoY: v.eixoY, direcao, pinoX: mov.pinoX, pinoY: mov.pinoY };
}
