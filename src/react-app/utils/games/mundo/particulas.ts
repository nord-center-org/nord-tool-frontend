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
/** Fronteira de preferencias persistidas: dados invalidos nunca ampliam a cota. */
function nivelSeguro(nivel: NivelQualidade): NivelQualidade {
  return nivel === 1 || nivel === 2 || nivel === 3 ? nivel : 0;
}

export function quantidadeNoNivel(p: Preset, nivel: NivelQualidade): number {
  const fator = [1 - p.descartavel * 0.75, 1 - p.descartavel * 0.4, 1, 1][nivelSeguro(nivel)];
  return Math.max(1, Math.round(p.quantidade * fator));
}

// Campos por partícula: x y z vx vy vz vida vidaTotal tamanho gravidade arrasto.
const CAMPOS = 11;

/** Floats por partícula que `escrever` entrega: x, y, z, tamanho, opacidade, r, g, b. */
export const FLOATS_POR_PARTICULA = 8;

const finito = (v: number) => Number.isFinite(v);
const par = (v: [number, number]) => finito(v[0]) && finito(v[1]);

/** Preset utilizável: números finitos, quantidade positiva e vida maior que zero. A direção zero vale como "para cima". */
export function presetValido(p: Preset): boolean {
  return finito(p.quantidade) && p.quantidade > 0 && par(p.vida) && p.vida[0] > 0 && p.vida[1] > 0 && par(p.velocidade) && par(p.tamanho)
    && finito(p.abertura) && finito(p.gravidade) && finito(p.arrasto) && p.direcao.every(finito) && p.cor.every(finito)
    && finito(p.descartavel) && p.descartavel >= 0 && p.descartavel <= 1;
}

/**
 * Sistema com memória fixa: os blocos são criados no construtor, e o caminho quente (`disparar`, `passo` e
 * `escrever`) escreve direto nos arrays, sem criar objeto por partícula. `ler` cria um objeto por chamada e serve
 * só para teste e ferramenta, não para o quadro. Quando lota, as partículas mais perto do fim cedem lugar.
 */
export class SistemaParticulas {
  readonly capacidade: number;
  private dados: Float32Array;
  private cor: Float32Array;
  /** Rascunho para achar as mais velhas num disparo lotado, uma vez por disparo e não uma vez por partícula. */
  private rascunho: Float32Array;
  private giro = new Float64Array(3);
  private vivas = 0;
  private limite: number;
  private sorteio: () => number;

  constructor(nivel: NivelQualidade, semente = 1) {
    this.capacidade = LIMITE_POR_NIVEL[3];
    this.dados = new Float32Array(this.capacidade * CAMPOS);
    this.cor = new Float32Array(this.capacidade * 3);
    this.rascunho = new Float32Array(this.capacidade);
    this.limite = LIMITE_POR_NIVEL[nivelSeguro(nivel)];
    this.sorteio = rng(semente);
  }

  get quantidade(): number { return this.vivas; }
  get limiteAtual(): number { return this.limite; }

  /** Troca o nível; se o novo limite for menor, as partículas que sobram saem já. */
  mudarNivel(nivel: NivelQualidade): void {
    this.limite = LIMITE_POR_NIVEL[nivelSeguro(nivel)];
    if (this.vivas > this.limite) this.vivas = this.limite;
  }

  /** Dispara um efeito. Preset inválido não dispara nada e devolve 0. */
  disparar(preset: Preset, origem: [number, number, number], nivel: NivelQualidade, cores?: readonly [number, number, number][]): number {
    if (!presetValido(preset) || !origem.every(finito)) return 0;
    if (cores && !cores.every(c => c.every(finito))) return 0;
    const n = Math.min(quantidadeNoNivel(preset, nivel), this.limite);
    const sobra = this.vivas + n - this.limite;
    if (sobra > 0) this.liberarMaisVelhas(sobra);
    const s = this.sorteio, d = this.dados, g = this.giro;
    const cosMin = Math.cos(Math.min(Math.PI, preset.abertura));
    for (let k = 0; k < n; k++) {
      const i = this.vivas++, o = i * CAMPOS;
      const teta = s() * Math.PI * 2, cos = 1 - s() * (1 - cosMin);
      const sen = Math.sqrt(Math.max(0, 1 - cos * cos));
      girarDeY(sen * Math.cos(teta), cos, sen * Math.sin(teta), preset.direcao, g);
      const v = preset.velocidade[0] + (preset.velocidade[1] - preset.velocidade[0]) * s();
      const vida = preset.vida[0] + (preset.vida[1] - preset.vida[0]) * s();
      d[o] = origem[0]; d[o + 1] = origem[1]; d[o + 2] = origem[2];
      d[o + 3] = g[0] * v; d[o + 4] = g[1] * v; d[o + 5] = g[2] * v;
      d[o + 6] = vida; d[o + 7] = vida;
      d[o + 8] = preset.tamanho[0] + (preset.tamanho[1] - preset.tamanho[0]) * s();
      d[o + 9] = preset.gravidade; d[o + 10] = preset.arrasto;
      const c = cores?.length ? cores[Math.floor(s() * cores.length)] : preset.cor;
      this.cor[i * 3] = c[0]; this.cor[i * 3 + 1] = c[1]; this.cor[i * 3 + 2] = c[2];
    }
    return n;
  }

  /** Avança dt segundos. Passo não finito ou negativo é ignorado. */
  passo(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) return;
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

  /**
   * Caminho do renderizador: escreve as partículas vivas em `saida`, um buffer que a cena reaproveita a cada quadro
   * (8 floats por partícula, ver `FLOATS_POR_PARTICULA`). Devolve quantas couberam. Não cria nenhum objeto.
   */
  escrever(saida: Float32Array): number {
    const d = this.dados, c = this.cor;
    const n = Math.min(this.vivas, Math.floor(saida.length / FLOATS_POR_PARTICULA));
    for (let i = 0; i < n; i++) {
      const o = i * CAMPOS, w = i * FLOATS_POR_PARTICULA;
      saida[w] = d[o]; saida[w + 1] = d[o + 1]; saida[w + 2] = d[o + 2]; saida[w + 3] = d[o + 8];
      saida[w + 4] = Math.max(0, d[o + 6] / d[o + 7]);
      saida[w + 5] = c[i * 3]; saida[w + 6] = c[i * 3 + 1]; saida[w + 7] = c[i * 3 + 2];
    }
    return n;
  }

  /** Lê a partícula i como objeto. Cria um objeto por chamada: para teste e ferramenta; no quadro, use `escrever`. */
  ler(i: number): { x: number; y: number; z: number; tamanho: number; opacidade: number; cor: [number, number, number] } {
    const o = i * CAMPOS, d = this.dados;
    return { x: d[o], y: d[o + 1], z: d[o + 2], tamanho: d[o + 8], opacidade: Math.max(0, d[o + 6] / d[o + 7]), cor: [this.cor[i * 3], this.cor[i * 3 + 1], this.cor[i * 3 + 2]] };
  }

  /**
   * Libera as `quantas` partículas com menos vida numa passada só: copia as vidas para o rascunho fixo, acha o
   * corte por seleção parcial (sem criar array nem view, em tempo linear na média) e remove até completar.
   */
  private liberarMaisVelhas(quantas: number): void {
    if (quantas >= this.vivas) { this.vivas = 0; return; }
    const r = this.rascunho, n = this.vivas;
    for (let i = 0; i < n; i++) r[i] = this.dados[i * CAMPOS + 6];
    const corte = enesimoMenor(r, n, quantas - 1);
    let faltam = quantas;
    // Primeiro as que têm vida abaixo do corte (todas saem), depois completa com as que empatam no corte.
    for (const soIguais of [false, true]) {
      for (let i = 0; i < this.vivas && faltam > 0;) {
        const vida = this.dados[i * CAMPOS + 6];
        if (soIguais ? vida === corte : vida < corte) { this.mover(this.vivas - 1, i); this.vivas--; faltam--; } else i++;
      }
    }
  }

  private mover(de: number, para: number): void {
    if (de === para) return;
    this.dados.copyWithin(para * CAMPOS, de * CAMPOS, de * CAMPOS + CAMPOS);
    this.cor.copyWithin(para * 3, de * 3, de * 3 + 3);
  }
}

/**
 * Gira o vetor local (com Y para cima) para que o Y aponte na direção d (rotação de Rodrigues) e escreve em `saida`.
 * Direção zero ou não finita vale como "para cima", para nunca dividir por zero.
 */
function girarDeY(x: number, y: number, z: number, d: readonly [number, number, number], saida: Float64Array): void {
  const len = Math.hypot(d[0], d[1], d[2]);
  const ok = Number.isFinite(len) && len > 1e-9;
  const ux = ok ? d[0] / len : 0, uy = ok ? d[1] / len : 1, uz = ok ? d[2] / len : 0;
  if (uy > 0.9999) { saida[0] = x; saida[1] = y; saida[2] = z; return; }
  if (uy < -0.9999) { saida[0] = x; saida[1] = -y; saida[2] = -z; return; }
  const s = Math.hypot(ux, uz), c = uy, kx = uz / s, kz = -ux / s, um = 1 - c;
  saida[0] = x * (c + kx * kx * um) + y * (-kz * s) + z * (kx * kz * um);
  saida[1] = x * (kz * s) + y * c + z * (-kx * s);
  saida[2] = x * (kz * kx * um) + y * (kx * s) + z * (c + kz * kz * um);
}

/** O k-ésimo menor valor entre os `n` primeiros de `a` (k a partir de 0), por seleção parcial no próprio array. */
function enesimoMenor(a: Float32Array, n: number, k: number): number {
  let lo = 0, hi = n - 1;
  while (lo < hi) {
    const pivo = a[(lo + hi) >> 1];
    let i = lo, j = hi;
    while (i <= j) {
      while (a[i] < pivo) i++;
      while (a[j] > pivo) j--;
      if (i <= j) { const t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }
    }
    if (k <= j) hi = j; else if (k >= i) lo = i; else return a[k];
  }
  return a[k];
}
