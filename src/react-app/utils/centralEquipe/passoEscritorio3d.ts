/** Transformação inversa da planta isométrica para metros do escritório. */
export function piso3d(x: number, y: number) {
  const lado = (x - 1024) / 110;
  const fundo = (y - 740) / 59;
  return { x: (lado + fundo) / Math.SQRT2, z: (fundo - lado) / Math.SQRT2 };
}

export const FASES_PASSO_3D = 64;
const tau = Math.PI * 2;
const suave = (x: number) => x * x * (3 - 2 * x);

/** Duas pernas, transferência de peso e apoio fixo durante 60% da passada.
 * A fase vem da distância na rota, e não do relógio. Nada de andar parado. */
export function passo3d(fase: number) {
  const t = ((fase % 1) + 1) % 1;
  function perna(offset: number) {
    const p = (t + offset) % 1;
    if (p < .6) return { frente: .29 - .58 * (p / .6), altura: 0 };
    const balanço = (p - .6) / .4;
    return { frente: -.29 + .58 * suave(balanço), altura: .17 * Math.sin(Math.PI * balanço) ** 2 };
  }
  return { esquerda: perna(0), direita: perna(.5), peso: Math.sin(t * tau) * .041,
    quique: (1 - Math.cos(t * tau * 2)) * .018, braco: Math.sin(t * tau) * .30, ombros: Math.sin(t * tau) * .10 };
}
