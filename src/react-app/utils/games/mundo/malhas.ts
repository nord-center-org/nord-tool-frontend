/**
 * Etapa 17 do NordGames: modelos com peso medido e reduzido pelo nível de qualidade.
 * Trabalha direto nos arrays que o three.js usa (posições x, y, z e índices de triângulo), sem biblioteca:
 * mede o peso, solda vértices repetidos e simplifica por agrupamento em grade até caber no orçamento do nível.
 * O meshoptimizer pode substituir a simplificação depois, onde houver malha grande que justifique.
 */

export type NivelQualidade = 0 | 1 | 2 | 3;

/** Triângulos por modelo em cada nível, de celular fraco (0) a PC forte (3). */
export const TRIANGULOS_POR_NIVEL: Readonly<Record<NivelQualidade, number>> = { 0: 2_000, 1: 8_000, 2: 30_000, 3: 100_000 };

export interface Malha { posicoes: Float32Array; indices: Uint32Array }

export interface PesoMalha { vertices: number; triangulos: number; bytes: number; degenerados: number }

/** Vértices, triângulos, bytes na GPU (posição em float32 e índice em 16 ou 32 bits) e triângulos degenerados. */
export function medirMalha(m: Malha): PesoMalha {
  const vertices = m.posicoes.length / 3, triangulos = m.indices.length / 3;
  let degenerados = 0;
  for (let t = 0; t < m.indices.length; t += 3) {
    const [a, b, c] = [m.indices[t], m.indices[t + 1], m.indices[t + 2]];
    if (a === b || b === c || a === c) degenerados++;
  }
  const bytesIndice = vertices <= 65535 ? 2 : 4;
  return { vertices, triangulos, bytes: m.posicoes.byteLength + m.indices.length * bytesIndice, degenerados };
}

/** Junta vértices na mesma posição (dentro de `tolerancia`) e tira os triângulos que ficarem degenerados. */
export function soldarVertices(m: Malha, tolerancia = 1e-5): Malha {
  return agrupar(m, tolerancia);
}

/** Agrupa vértices numa grade de lado `celula` e refaz os índices, descartando triângulo que vira linha ou ponto. */
function agrupar(m: Malha, celula: number): Malha {
  const mapa = new Map<string, number>();
  const novaPos: number[] = [], soma: number[] = [], conta: number[] = [];
  const remap = new Uint32Array(m.posicoes.length / 3);
  for (let i = 0; i < remap.length; i++) {
    const x = m.posicoes[i * 3], y = m.posicoes[i * 3 + 1], z = m.posicoes[i * 3 + 2];
    const chave = `${Math.round(x / celula)},${Math.round(y / celula)},${Math.round(z / celula)}`;
    let id = mapa.get(chave);
    if (id === undefined) { id = conta.length; mapa.set(chave, id); soma.push(0, 0, 0); conta.push(0); }
    soma[id * 3] += x; soma[id * 3 + 1] += y; soma[id * 3 + 2] += z; conta[id]++;
    remap[i] = id;
  }
  for (let id = 0; id < conta.length; id++) novaPos.push(soma[id * 3] / conta[id], soma[id * 3 + 1] / conta[id], soma[id * 3 + 2] / conta[id]);
  const idx: number[] = [];
  const vistos = new Set<string>();
  for (let t = 0; t < m.indices.length; t += 3) {
    const a = remap[m.indices[t]], b = remap[m.indices[t + 1]], c = remap[m.indices[t + 2]];
    if (a === b || b === c || a === c) continue;
    const chave = [a, b, c].sort((p, q) => p - q).join(",");
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    idx.push(a, b, c);
  }
  return { posicoes: new Float32Array(novaPos), indices: new Uint32Array(idx) };
}

/** Tamanho da maior aresta da caixa que envolve a malha. */
function tamanho(m: Malha): number {
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < m.posicoes.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], m.posicoes[i + k]); max[k] = Math.max(max[k], m.posicoes[i + k]); }
  if (!Number.isFinite(min[0])) { min = [0, 0, 0]; max = [0, 0, 0]; }
  return Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
}

/**
 * Simplifica até caber em `maxTriangulos`, aumentando a grade de agrupamento por busca binária.
 * Se a malha já cabe, só solda. Devolve a malha e a grade usada (0 quando não precisou simplificar).
 */
export function simplificar(m: Malha, maxTriangulos: number): { malha: Malha; celula: number } {
  const soldada = soldarVertices(m);
  if (soldada.indices.length / 3 <= maxTriangulos) return { malha: soldada, celula: 0 };
  const lado = tamanho(soldada) || 1;
  let lo = lado / 4096, hi = lado / 2, melhor = agrupar(soldada, hi), celula = hi;
  for (let k = 0; k < 24; k++) {
    const meio = Math.sqrt(lo * hi);
    const tentativa = agrupar(soldada, meio);
    if (tentativa.indices.length / 3 <= maxTriangulos) { melhor = tentativa; celula = meio; hi = meio; } else lo = meio;
  }
  return { malha: melhor, celula };
}

/** A malha cabe no nível? Se não, quanto precisa cortar. */
export function cabeNoNivel(m: Malha, nivel: NivelQualidade): { cabe: boolean; excesso: number } {
  const t = m.indices.length / 3, limite = TRIANGULOS_POR_NIVEL[nivel];
  return { cabe: t <= limite, excesso: Math.max(0, t - limite) };
}

/** Uma versão da malha por nível (LOD), cada uma dentro do orçamento do seu nível. */
export function gerarLods(m: Malha): Record<NivelQualidade, Malha> {
  return {
    0: simplificar(m, TRIANGULOS_POR_NIVEL[0]).malha,
    1: simplificar(m, TRIANGULOS_POR_NIVEL[1]).malha,
    2: simplificar(m, TRIANGULOS_POR_NIVEL[2]).malha,
    3: simplificar(m, TRIANGULOS_POR_NIVEL[3]).malha,
  };
}
