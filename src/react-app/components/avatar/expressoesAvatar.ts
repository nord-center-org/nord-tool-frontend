/**
 * Expressões do rosto em movimento: sorriso, boca entreaberta, sobrancelhas que sobem ou franzem e o piscar.
 *
 * Cada canal é um campo de deslocamento pequeno, só nos vértices do rosto, medido nos marcos do próprio
 * corpo (olhos, boca, largura da cabeça), então serve para qualquer medida e gênero. A cada quadro a
 * animação soma os canais na pose de repouso antes de vestir a pele nos ossos. As expressões trocam
 * sozinhas, ao acaso, de poucos em poucos segundos, e o piscar vem por cima, como numa pessoa parada.
 */
import * as T from "three";
import { marco } from "./detalhesBaseAvatarBlender.ts";

export const CANAIS_ROSTO = ["sorriso", "abre", "sobe", "franze", "piscar"] as const;
export type CanalRosto = (typeof CANAIS_ROSTO)[number];
export type PesosRosto = Record<CanalRosto, number>;

/** Expressões que se alternam: cada uma é uma mistura dos canais. */
export const EXPRESSOES_ROSTO: { chave: string; pesos: Partial<PesosRosto> }[] = [
  { chave: "neutra", pesos: {} },
  { chave: "sorriso", pesos: { sorriso: .8 } },
  { chave: "alegre", pesos: { sorriso: 1, abre: .45, sobe: .35 } },
  { chave: "surpresa", pesos: { sobe: 1, abre: .7 } },
  { chave: "pensativa", pesos: { franze: .7, sorriso: -.25 } },
  { chave: "simpatia", pesos: { sorriso: .5, sobe: .5 } },
  { chave: "concentrada", pesos: { franze: .45 } },
];

const gauss = (n: number, m: number, l: number) => Math.exp(-(((n - m) / l) ** 2));
const suave = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b);

export type CamposRosto = { indices: Uint32Array; deltas: Record<CanalRosto, Float32Array>; sobrancelha: number };

/** Campos de deslocamento de cada canal, para a malha do corpo em repouso (13.380 vértices ou mais). */
export function camposRosto(pos: Float32Array): CamposRosto | undefined {
  if (pos.length / 3 < 13380) return undefined;
  const { olho, boca, sx, sy } = marco(new T.BufferAttribute(pos, 3));
  const lista: number[] = [];
  const brutos: Record<CanalRosto, number[]> = { sorriso: [], abre: [], sobe: [], franze: [], piscar: [] };
  for (let i = 0; i < pos.length / 3; i++) {
    const x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2];
    if (y < boca.y - .06 * sy || y > olho[0].y + .06 * sy || z < .045) continue;
    const lado = x < 0 ? -1 : 1, o = olho[lado < 0 ? 0 : 1], frente = suave(.05, .085, z);
    if (frente <= 0) continue;
    // Boca: os cantos sobem e abrem, mais quanto mais perto do canto; o meio fica parado e a bochecha sobe junto.
    const ax = Math.abs(x), bocaY = gauss(y, boca.y + .004 * sy, .017 * sy) * frente;
    const rumoCanto = suave(.004 * sx, .025 * sx, ax) * Math.exp(-((Math.max(0, ax - .027 * sx) / (.011 * sx)) ** 2));
    const bochecha = gauss(ax, .034 * sx, .016 * sx) * gauss(y, boca.y + .028 * sy, .017 * sy) * frente;
    const sorriso = [lado * bocaY * rumoCanto * .0032 * sx, bocaY * rumoCanto * .0058 * sy + bochecha * .0024 * sy, bochecha * .0016 * sy];
    // Boca entreaberta: lábio de baixo e queixo descem, o de cima sobe um quase nada.
    const b = gauss(x, 0, .03 * sx) * gauss(y, boca.y + .004 * sy, .02 * sy) * frente;
    const queixo = gauss(x, 0, .05 * sx) * gauss(y, boca.y - .03 * sy, .035 * sy) * frente;
    const cima = (Math.tanh((y - boca.y - .004 * sy) / (.0025 * sy)) + 1) / 2;
    const abre = [0, b * (cima * .0012 - (1 - cima) * .0034) * sy - queixo * .003 * sy * (y < boca.y ? 1 : 0), 0];
    // Sobrancelhas: sobem inteiras ou franzem (a ponta de dentro desce e chega para o meio).
    const testa = gauss(x, o.x, .03 * sx) * gauss(y, o.y + .02 * sy, .016 * sy) * frente;
    const sobe = [0, testa * .0042 * sy, 0];
    const dentro = gauss(x, o.x - lado * .014 * sx, .016 * sx) * gauss(y, o.y + .016 * sy, .011 * sy) * frente;
    const franze = [-lado * dentro * .0016 * sx, -dentro * .0032 * sy, dentro * .001 * sy];
    // Piscar: a pálpebra de cima desce até a linha de baixo e passa um pouco à frente do olho.
    const centro = o.y - .0052 * sy, linha = centro - .0035 * sy;
    const palpebra = gauss(x, o.x, .017 * sx) * suave(linha - .002 * sy, linha + .002 * sy, y) * (1 - suave(o.y + .004 * sy, o.y + .016 * sy, y)) * frente;
    const piscar = [0, -(y - linha) * palpebra, palpebra * .0025 * sy];
    const todos = { sorriso, abre, sobe, franze, piscar };
    if (Object.values(todos).every(d => Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) < 2e-5)) continue;
    lista.push(i);
    for (const c of CANAIS_ROSTO) brutos[c].push(...todos[c]);
  }
  const deltas = Object.fromEntries(CANAIS_ROSTO.map(c => [c, Float32Array.from(brutos[c])])) as Record<CanalRosto, Float32Array>;
  return { indices: Uint32Array.from(lista), deltas, sobrancelha: .0042 * sy };
}

/** Soma os canais na pose de repouso: `destino` recebe `repouso` com o rosto mexido. */
export function aplicarRosto(campos: CamposRosto, repouso: Float32Array, destino: Float32Array, pesos: PesosRosto) {
  const { indices, deltas } = campos;
  for (let k = 0; k < indices.length; k++) {
    const o = 3 * indices[k];
    for (let e = 0; e < 3; e++) {
      let d = 0;
      for (const c of CANAIS_ROSTO) if (pesos[c]) d += pesos[c] * deltas[c][3 * k + e];
      destino[o + e] = repouso[o + e] + d;
    }
  }
}

const acaso = (n: number, s: number) => { const h = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return h - Math.floor(h); };

/**
 * Pesos do rosto no tempo t (s): uma expressão ao acaso a cada 2,5 a 4,5 s, com troca suave de meio
 * segundo, e piscadas de 150 ms a cada 2 a 5 s. `semente` muda a sequência entre avatares.
 */
export function pesosRostoNoTempo(t: number, semente = 0, preferida?: string): PesosRosto {
  const pesos: PesosRosto = { sorriso: 0, abre: 0, sobe: 0, franze: 0, piscar: 0 };
  // Momentos de troca: cada intervalo tem duração própria.
  let inicio = 0, n = 0;
  while (true) { const dur = 2.5 + 2 * acaso(n, semente); if (inicio + dur > t) break; inicio += dur; n++; }
  const escolha = (k: number) => {
    if (k === 0) return EXPRESSOES_ROSTO[0];
    if (preferida && acaso(k, semente + 9) < .45) return EXPRESSOES_ROSTO.find(e => e.chave === preferida) ?? EXPRESSOES_ROSTO[0];
    return EXPRESSOES_ROSTO[Math.floor(acaso(k, semente + 3) * EXPRESSOES_ROSTO.length)];
  };
  const atual = escolha(n), anterior = n > 0 ? escolha(n - 1) : atual, f = suave(0, .5, t - inicio);
  for (const c of CANAIS_ROSTO) pesos[c] = (anterior.pesos[c] ?? 0) * (1 - f) + (atual.pesos[c] ?? 0) * f;
  // Piscar: fecha em 60 ms, abre em 90 ms.
  let p = .8 + 1.5 * acaso(0, semente + 5), k = 0;
  while (p + .15 < t) { k++; p += 2 + 3 * acaso(k, semente + 5); }
  const dt = t - p;
  if (dt >= 0 && dt < .15) pesos.piscar = dt < .06 ? dt / .06 : 1 - (dt - .06) / .09;
  return pesos;
}
