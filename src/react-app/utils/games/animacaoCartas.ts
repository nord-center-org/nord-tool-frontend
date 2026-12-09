/** Efeitos sem aleatoriedade ou mutação das regras. Segundos no render; ticks só no motor. */
export const UNO_EMBARALHA = .9;
export const UNO_ABERTURA = 3.45;
export const UNO_VOO_JOGADA = .53;
export const UNO_VOO_COMPRA = .34;
export const UNO_ATRASO_COMPRA = .055;
export const UNO_ULTIMO_VOO_TICKS = Math.ceil(UNO_VOO_JOGADA * 60) + 2;
export const unidade = (n: number) => Math.max(0, Math.min(1, n));

export interface PontoCarta { x: number; y: number; w: number; ang: number }
export function interpolarCarta(de: PontoCarta, para: PontoCarta, p: number, arco: number, curva: number) {
  const t = unidade(p), q = t * t * (3 - 2 * t);
  const onda = t === 1 ? 0 : Math.sin(Math.PI * t);
  return {
    x: de.x + (para.x - de.x) * q + onda * curva,
    y: de.y + (para.y - de.y) * q - onda * arco,
    w: de.w + (para.w - de.w) * q + onda * de.w * .18,
    ang: de.ang + (para.ang - de.ang) * q + onda * .24 * Math.sign(curva),
  };
}

export function cartasDistribuidas(t: number, lugares: number, cartas: number) {
  const n = Math.max(1, lugares), total = n * cartas;
  const intervalo = Math.min(.19, 1.91 / Math.max(1, total - 1));
  const voo = .46;
  const inicio = (vaga: number, carta: number) => UNO_EMBARALHA + intervalo * (carta * n + vaga);
  const pousadas = (vaga: number) => {
    if (cartas === 0 || t < inicio(vaga, 0) + voo) return 0;
    return Math.min(cartas, 1 + Math.floor((t - inicio(vaga, 0) - voo + 1e-9) / (n * intervalo)));
  };
  const revelar = t >= UNO_ABERTURA ? 1 : unidade((t - (UNO_ABERTURA - .19)) / .19);
  return { inicio, pousadas, voo, revelar };
}
