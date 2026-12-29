/**
 * Etapa 20 do NordGames: partículas e efeitos com limite adaptativo por qualidade.
 * Este é o caminho de reserva (fallback) que roda em qualquer aparelho, sem biblioteca: simula num bloco de memória
 * fixo e entrega posições, cores e tamanhos para o renderizador desenhar como quiser. Um motor dedicado
 * (Effekseer) pode entrar depois por cima dos mesmos presets, onde o aparelho aguentar.
 */
import { rng } from "../rngEstado.ts";

/** Nível de qualidade de 0 (mínimo) a 3 (ultra), o mesmo esquema de 4 níveis da etapa 13. */
export type NivelQualidade = 0 | 1 | 2 | 3;

/** Quantas partículas vivas cabem por nível. */
export const LIMITE_POR_NIVEL: Readonly<Record<NivelQualidade, number>> = { 0: 150, 1: 400, 2: 1000, 3: 2500 };

export interface Preset {
  /** Partículas por disparo, antes do corte por qualidade. */
  quantidade: number;
  vida: [number, number];
  velocidade: [number, number];
  /** Abertura do cone em radianos em torno da direção; π ou mais espalha para todo lado. */
  abertura: number;
  direcao: [number, number, number];
  gravidade: number;
  arrasto: number;
  tamanho: [number, number];
  cor: [number, number, number];
  /** Parte decorativa, de 0 a 1, que os níveis baixos cortam primeiro. */
  descartavel: number;
}

export const PRESETS: Readonly<Record<string, Preset>> = {
  poeira: { quantidade: 24, vida: [0.6, 1.2], velocidade: [0.3, 1.2], abertura: Math.PI, direcao: [0, 1, 0], gravidade: -0.5, arrasto: 2, tamanho: [0.08, 0.2], cor: [0.72, 0.64, 0.52], descartavel: 0.8 },
  faisca: { quantidade: 30, vida: [0.2, 0.5], velocidade: [3, 7], abertura: Math.PI / 3, direcao: [0, 1, 0], gravidade: -9.8, arrasto: 0.5, tamanho: [0.02, 0.05], cor: [1, 0.78, 0.3], descartavel: 0.5 },
  fumaca: { quantidade: 16, vida: [1.5, 3], velocidade: [0.3, 0.8], abertura: Math.PI / 5, direcao: [0, 1, 0], gravidade: 0.4, arrasto: 1, tamanho: [0.3, 0.7], cor: [0.42, 0.42, 0.44], descartavel: 0.7 },
  chuva: { quantidade: 60, vida: [0.6, 0.9], velocidade: [8, 11], abertura: 0.08, direcao: [0, -1, 0], gravidade: -2, arrasto: 0, tamanho: [0.01, 0.02], cor: [0.7, 0.8, 0.95], descartavel: 0.9 },
  agua: { quantidade: 28, vida: [0.4, 0.8], velocidade: [1.5, 3.5], abertura: Math.PI / 2.5, direcao: [0, 1, 0], gravidade: -9.8, arrasto: 0.3, tamanho: [0.03, 0.08], cor: [0.45, 0.7, 0.95], descartavel: 0.6 },
  explosao: { quantidade: 80, vida: [0.3, 0.9], velocidade: [2, 9], abertura: Math.PI, direcao: [0, 1, 0], gravidade: -3, arrasto: 1.5, tamanho: [0.1, 0.35], cor: [1, 0.55, 0.15], descartavel: 0.4 },
  confete: { quantidade: 70, vida: [1.5, 2.5], velocidade: [2, 5], abertura: Math.PI / 2, direcao: [0, 1, 0], gravidade: -2.5, arrasto: 1.2, tamanho: [0.04, 0.08], cor: [1, 1, 1], descartavel: 0.7 },
};

/** Quantas partículas de um disparo entram no nível: no mínimo e no baixo, corta a parte decorativa. */
export function quantidadeNoNivel(p: Preset, nivel: NivelQualidade): number {
  const fator = [1 - p.descartavel * 0.75, 1 - p.descartavel * 0.4, 1, 1][nivel];
  return Math.max(1, Math.round(p.quantidade * fator));
}

// Campos por partícula: x y z vx vy vz vida vidaTotal tamanho gravidade arrasto.
const CAMPOS = 11;

/** Sistema com memória fixa: não aloca durante o jogo, e a partícula mais perto do fim cede lugar quando lota. */
export class SistemaParticulas {
  readonly capacidade: number;
  private dados: Float32Array;
  private cor: Float32Array;
  private vivas = 0;
  private limite: number;
  private sorteio: () => number;

  constructor(nivel: NivelQualidade, semente = 1) {
    this.capacidade = LIMITE_POR_NIVEL[3];
    this.dados = new Float32Array(this.capacidade * CAMPOS);
    this.cor = new Float32Array(this.capacidade * 3);
    this.limite = LIMITE_POR_NIVEL[nivel];
    this.sorteio = rng(semente);
  }

  get quantidade(): number { return this.vivas; }
  get limiteAtual(): number { return this.limite; }

  /** Troca o nível; se o novo limite for menor, as partículas que sobram saem já. */
  mudarNivel(nivel: NivelQualidade): void {
    this.limite = LIMITE_POR_NIVEL[nivel];
    if (this.vivas > this.limite) this.vivas = this.limite;
  }

  disparar(preset: Preset, origem: [number, number, number], nivel: NivelQualidade, cores?: readonly [number, number, number][]): number {
    const n = quantidadeNoNivel(preset, nivel);
    const s = this.sorteio, entre = ([a, b]: [number, number]) => a + (b - a) * s();
    const [dx, dy, dz] = preset.direcao;
    for (let k = 0; k < n; k++) {
      if (this.vivas >= this.limite) this.removerMaisVelha();
      const i = this.vivas++;
      const teta = s() * Math.PI * 2, cos = 1 - s() * (1 - Math.cos(Math.min(Math.PI, preset.abertura)));
      const sen = Math.sqrt(Math.max(0, 1 - cos * cos));
      const [vx, vy, vz] = girarDeY(sen * Math.cos(teta), cos, sen * Math.sin(teta), dx, dy, dz);
      const v = entre(preset.velocidade), vida = entre(preset.vida);
      this.dados.set([origem[0], origem[1], origem[2], vx * v, vy * v, vz * v, vida, vida, entre(preset.tamanho), preset.gravidade, preset.arrasto], i * CAMPOS);
      const c = cores?.length ? cores[Math.floor(s() * cores.length)] : preset.cor;
      this.cor.set(c, i * 3);
    }
    return n;
  }

  /** Avança dt segundos. */
  passo(dt: number): void {
    const d = this.dados;
    for (let i = 0; i < this.vivas;) {
      const o = i * CAMPOS;
      d[o + 6] -= dt;
      if (d[o + 6] <= 0) { this.mover(this.vivas - 1, i); this.vivas--; continue; }
      const freio = Math.max(0, 1 - d[o + 10] * dt);
      d[o + 3] *= freio; d[o + 5] *= freio;
      d[o + 4] = d[o + 4] * freio + d[o + 9] * dt;
      d[o] += d[o + 3] * dt; d[o + 1] += d[o + 4] * dt; d[o + 2] += d[o + 5] * dt;
      i++;
    }
  }

  /** Lê a partícula i para desenhar: posição, tamanho, opacidade pela vida restante e cor. */
  ler(i: number): { x: number; y: number; z: number; tamanho: number; opacidade: number; cor: [number, number, number] } {
    const o = i * CAMPOS, d = this.dados;
    return { x: d[o], y: d[o + 1], z: d[o + 2], tamanho: d[o + 8], opacidade: Math.max(0, d[o + 6] / d[o + 7]), cor: [this.cor[i * 3], this.cor[i * 3 + 1], this.cor[i * 3 + 2]] };
  }

  private removerMaisVelha(): void {
    let pior = 0;
    for (let i = 1; i < this.vivas; i++) if (this.dados[i * CAMPOS + 6] < this.dados[pior * CAMPOS + 6]) pior = i;
    this.mover(this.vivas - 1, pior);
    this.vivas--;
  }

  private mover(de: number, para: number): void {
    if (de === para) return;
    this.dados.copyWithin(para * CAMPOS, de * CAMPOS, de * CAMPOS + CAMPOS);
    this.cor.copyWithin(para * 3, de * 3, de * 3 + 3);
  }
}

/** Gira o vetor local (com Y para cima) para que o Y aponte na direção d (rotação de Rodrigues). */
function girarDeY(x: number, y: number, z: number, dx: number, dy: number, dz: number): [number, number, number] {
  const len = Math.hypot(dx, dy, dz) || 1;
  const ux = dx / len, uy = dy / len, uz = dz / len;
  if (uy > 0.9999) return [x, y, z];
  if (uy < -0.9999) return [x, -y, -z];
  const s = Math.hypot(ux, uz), c = uy, kx = uz / s, kz = -ux / s, um = 1 - c;
  return [
    x * (c + kx * kx * um) + y * (-kz * s) + z * (kx * kz * um),
    x * (kz * s) + y * c + z * (-kx * s),
    x * (kz * kx * um) + y * (kx * s) + z * (c + kz * kz * um),
  ];
}
