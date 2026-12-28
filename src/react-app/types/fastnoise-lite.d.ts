/** Tipos mínimos do fastnoise-lite (o pacote npm não traz declarações). */
declare module "fastnoise-lite" {
  export default class FastNoiseLite {
    constructor(seed?: number);
    static NoiseType: { readonly OpenSimplex2: string; readonly OpenSimplex2S: string; readonly Cellular: string; readonly Perlin: string; readonly ValueCubic: string; readonly Value: string };
    static FractalType: { readonly None: string; readonly FBm: string; readonly Ridged: string; readonly PingPong: string };
    SetSeed(seed: number): void;
    SetFrequency(frequency: number): void;
    SetNoiseType(noiseType: string): void;
    SetFractalType(fractalType: string): void;
    SetFractalOctaves(octaves: number): void;
    GetNoise(x: number, y: number, z?: number): number;
  }
}
