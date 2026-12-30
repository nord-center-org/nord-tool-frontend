/**
 * Etapa 17 do NordGames: modelos com peso medido e reduzido pelo nível de qualidade.
 * Trabalha direto nos arrays que o three.js usa (posições x, y, z e índices de triângulo), sem biblioteca:
 * mede o peso, solda vértices repetidos e simplifica por agrupamento em grade até caber no orçamento do nível.
 * O meshoptimizer pode substituir a simplificação depois, onde houver malha grande que justifique.
 */

export type NivelQualidade = 0 | 1 | 2 | 3;

/** Triângulos por modelo em cada nível, de celular fraco (0) a PC forte (3). */
export const TRIANGULOS_POR_NIVEL: Readonly<Record<NivelQualidade, number>> = { 0: 2_000, 1: 8_000, 2: 30_000, 3: 100_000 };

/**
 * Geometria estática sem atributos: só posições (x, y, z) e índices de triângulo. A solda e a simplificação juntam
 * vértices pela posição, então fundiriam costura de UV, normal de quina, material e peso de rig. Por isso estas
 * funções recusam malha com qualquer outro atributo. Depois de simplificar, recalcule as normais com
 * `recalcularNormais`. Malha com UV, normais ou rig precisa de outro simplificador (como o meshoptimizer).
 */
export interface Malha { posicoes: Float32Array; indices: Uint32Array }

export interface PesoMalha {
  vertices: number;
  triangulos: number;
  /** Bytes que a malha ocupa agora: posições em float32 mais os índices no tipo atual do array. */
  bytes: number;
  /** Bytes se os índices forem convertidos para 16 bits, quando couber (até 65 535 vértices); senão, igual a `bytes`. */
  bytesComIndice16: number;
  /** Triângulos com índice repetido ou com área zero (os três pontos na mesma linha). */
  degenerados: number;
}

/** Recusa malha com atributo além de posições e índices, em vez de fundir UV, normal ou rig sem avisar. */
function exigirSemAtributos(m: Malha): void {
  const extras = Object.keys(m).filter(k => k !== "posicoes" && k !== "indices");
  if (extras.length) throw new Error(`malha com atributos (${extras.join(", ")}): use só geometria estática sem atributos`);
}

function areaDupla(p: Float32Array, a: number, b: number, c: number): number {
  const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
  const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
  return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
}

/** Vértices, triângulos, bytes reais e com índice de 16 bits, e triângulos degenerados. */
export function medirMalha(m: Malha): PesoMalha {
  const vertices = m.posicoes.length / 3, triangulos = m.indices.length / 3;
  let degenerados = 0;
  for (let t = 0; t < m.indices.length; t += 3) {
    const a = m.indices[t], b = m.indices[t + 1], c = m.indices[t + 2];
    if (a === b || b === c || a === c || areaDupla(m.posicoes, a, b, c) <= 1e-12) degenerados++;
  }
  const bytes = m.posicoes.byteLength + m.indices.byteLength;
  const bytesComIndice16 = vertices <= 65535 ? m.posicoes.byteLength + m.indices.length * 2 : bytes;
  return { vertices, triangulos, bytes, bytesComIndice16, degenerados };
}

/**
 * Normais por vértice, somando a normal de cada triângulo pela área. Use depois de soldar ou simplificar. Num plano
 * de frente e verso que divide os mesmos vértices, as duas faces se anulam e a normal sai sem direção: nesse caso
 * use material de dois lados com uma face só, ou vértices separados para cada lado.
 */
export function recalcularNormais(m: Malha): Float32Array {
  const p = m.posicoes, n = new Float32Array(p.length);
  for (let t = 0; t < m.indices.length; t += 3) {
    const a = m.indices[t], b = m.indices[t + 1], c = m.indices[t + 2];
    const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
    const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) { n[v * 3] += nx; n[v * 3 + 1] += ny; n[v * 3 + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}

/** Junta vértices na mesma posição (dentro de `tolerancia`) e tira os triângulos que ficarem degenerados. */
export function soldarVertices(m: Malha, tolerancia = 1e-5): Malha {
  exigirSemAtributos(m);
  return agrupar(m, tolerancia);
}

/**
 * Agrupa vértices numa grade de lado `celula` e refaz os índices, descartando triângulo que vira linha ou ponto e
 * triângulo repetido. A repetição respeita o sentido: o mesmo triângulo com a frente para o outro lado (um plano
 * de frente e verso) continua.
 */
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
  const pos = new Float32Array(novaPos);
  const idx: number[] = [];
  const vistos = new Set<string>();
  for (let t = 0; t < m.indices.length; t += 3) {
    const a = remap[m.indices[t]], b = remap[m.indices[t + 1]], c = remap[m.indices[t + 2]];
    if (a === b || b === c || a === c || areaDupla(pos, a, b, c) <= 1e-12) continue;
    // Gira para o menor índice vir primeiro, sem trocar a ordem: abc, bca e cab são o mesmo; acb não.
    const chave = a < b && a < c ? `${a},${b},${c}` : b < c ? `${b},${c},${a}` : `${c},${a},${b}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    idx.push(a, b, c);
  }
  return { posicoes: pos, indices: new Uint32Array(idx) };
}

/** Tamanho da maior aresta da caixa que envolve a malha. */
function tamanho(m: Malha): number {
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < m.posicoes.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], m.posicoes[i + k]); max[k] = Math.max(max[k], m.posicoes[i + k]); }
  if (!Number.isFinite(min[0])) { min = [0, 0, 0]; max = [0, 0, 0]; }
  return Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
}

/**
 * Simplifica até caber em `maxTriangulos` (inteiro a partir de 1), aumentando a grade de agrupamento por busca
 * binária. Se a malha já cabe, só solda. `cabe` é falso quando a única forma de caber seria sumir com a malha: aí
 * volta a versão mais simples que ainda tem forma, acima do orçamento, para quem chamou decidir.
 */
export function simplificar(m: Malha, maxTriangulos: number): { malha: Malha; celula: number; cabe: boolean } {
  if (!Number.isInteger(maxTriangulos) || maxTriangulos < 1) throw new Error("orçamento de triângulos inválido");
  const soldada = soldarVertices(m);
  const total = soldada.indices.length / 3;
  if (total <= maxTriangulos) return { malha: soldada, celula: 0, cabe: true };
  const lado = tamanho(soldada) || 1;
  const contar = (x: Malha) => x.indices.length / 3;
  // Acha uma grade grossa que caiba, dobrando o lado se preciso; para quando a malha some.
  let hi = lado / 2, cheia = agrupar(soldada, hi);
  let ultimaComForma: { malha: Malha; celula: number } = { malha: soldada, celula: 0 };
  while (contar(cheia) > maxTriangulos) {
    ultimaComForma = { malha: cheia, celula: hi };
    hi *= 2;
    cheia = agrupar(soldada, hi);
    if (hi > lado * 64) break;
  }
  if (contar(cheia) === 0 || contar(cheia) > maxTriangulos) {
    // Nenhuma grade que caiba deixa forma: devolve a mais simples que ainda tem triângulos e avisa.
    let lo = lado / 4096, cima = hi, melhor = ultimaComForma;
    for (let k = 0; k < 24; k++) {
      const meio = Math.sqrt(lo * cima), t = agrupar(soldada, meio), n = contar(t);
      if (n === 0) cima = meio; else { lo = meio; if (n < contar(melhor.malha) || contar(melhor.malha) === 0) melhor = { malha: t, celula: meio }; }
    }
    return { ...melhor, cabe: false };
  }
  let lo = lado / 4096, melhor = cheia, celula = hi;
  for (let k = 0; k < 24; k++) {
    const meio = Math.sqrt(lo * hi);
    const tentativa = agrupar(soldada, meio), n = contar(tentativa);
    if (n <= maxTriangulos && n > 0) { melhor = tentativa; celula = meio; hi = meio; } else lo = meio;
  }
  return { malha: melhor, celula, cabe: true };
}

/** A malha cabe no nível? Se não, quanto precisa cortar. */
export function cabeNoNivel(m: Malha, nivel: NivelQualidade): { cabe: boolean; excesso: number } {
  const t = m.indices.length / 3, limite = TRIANGULOS_POR_NIVEL[nivel];
  return { cabe: t <= limite, excesso: Math.max(0, t - limite) };
}

/**
 * Uma versão da malha por nível (LOD). Cada nível sai do nível de cima, então o nível de baixo nunca tem mais
 * triângulos que o de cima, mesmo em forma desconexa. `cabe` diz, por nível, se a versão ficou dentro do
 * orçamento; quando é falso, a malha está acima dele e quem chama decide (trocar de modelo, usar impostor ou não
 * mostrar naquele nível).
 */
export function gerarLods(m: Malha): { malhas: Record<NivelQualidade, Malha>; cabe: Record<NivelQualidade, boolean> } {
  const r3 = simplificar(m, TRIANGULOS_POR_NIVEL[3]);
  const r2 = simplificar(r3.malha, TRIANGULOS_POR_NIVEL[2]);
  const r1 = simplificar(r2.malha, TRIANGULOS_POR_NIVEL[1]);
  const r0 = simplificar(r1.malha, TRIANGULOS_POR_NIVEL[0]);
  return {
    malhas: { 0: r0.malha, 1: r1.malha, 2: r2.malha, 3: r3.malha },
    cabe: { 0: r0.cabe, 1: r1.cabe, 2: r2.cabe, 3: r3.cabe },
  };
}
