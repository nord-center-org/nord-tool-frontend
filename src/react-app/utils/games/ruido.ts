import FastNoiseLite from "fastnoise-lite";

/**
 * Ruído contínuo (FastNoiseLite, OpenSimplex2 com fractal FBm) para terreno, texturas procedurais e o "jeito" dos
 * bots: valores entre -1 e 1 que mudam suavemente, sem saltos como um sorteio a cada passo. Determinístico pela semente.
 */
export function criarRuido(semente: number, frequencia: number, oitavas = 1) {
  const n = new FastNoiseLite(semente);
  n.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2);
  n.SetFrequency(frequencia);
  if (oitavas > 1) { n.SetFractalType(FastNoiseLite.FractalType.FBm); n.SetFractalOctaves(oitavas); }
  return (x: number, y: number) => n.GetNoise(x, y);
}
