export interface Ret { x: number; y: number; w: number; h: number }

/** Área inteira, duas colunas ou quatro quadrantes. Não envia dimensões vazias ao renderer. */
export function retangulosTelaDividida(w: number, h: number, n: number): Ret[] | null {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1) return null;
  if (n <= 1) return [{ x: 0, y: 0, w, h }];
  if (w < 2 || (n > 2 && h < 2)) return null;
  const gx = Math.min(4, w - 2), esquerda = Math.floor((w - gx) / 2);
  const direita = w - gx - esquerda, x2 = esquerda + gx;
  if (n === 2) return [{ x: 0, y: 0, w: esquerda, h }, { x: x2, y: 0, w: direita, h }];
  const gy = Math.min(4, h - 2), cima = Math.floor((h - gy) / 2);
  const baixo = h - gy - cima, y2 = cima + gy;
  return [{ x: 0, y: 0, w: esquerda, h: cima }, { x: x2, y: 0, w: direita, h: cima },
    { x: 0, y: y2, w: esquerda, h: baixo }, { x: x2, y: y2, w: direita, h: baixo }];
}

/** Catálogos vazios são erros de configuração, detectados antes de montar o DOM ou escolher uma opção. */
export function validarCatalogosTelaDividida(veiculos: number, cenarios?: number): void {
  if (!veiculos) throw new RangeError("Tela dividida exige ao menos um veículo.");
  if (cenarios === 0) throw new RangeError("O menu de cenário exige ao menos um cenário.");
}
