/**
 * Etapa 18 do NordGames: terreno, colisão e navegação como fonte da verdade, sem depender da aparência.
 * O jogo desenha o que quiser por cima; quem decide onde se pisa, o que bate e por onde se anda é este módulo.
 * Tudo é determinístico pela semente, então dois aparelhos na mesma sala geram o mesmo terreno.
 * Sem biblioteca nova: ruído de gradiente próprio. Jolt e Recast entram depois, só se um jogo provar que precisa.
 */
import { rng } from "../rngEstado.ts";

export interface Vec3 { x: number; y: number; z: number }

/** Ruído de gradiente 2D com semente (Perlin clássico), de -1 a 1. */
export function criarRuido(semente: number): (x: number, z: number) => number {
  const sorteio = rng(semente);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(sorteio() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h: number, x: number, z: number) => {
    const g = h & 7;
    const u = g < 4 ? x : z, v = g < 4 ? z : x;
    return ((g & 1) ? -u : u) + ((g & 2) ? -2 * v : 2 * v);
  };
  return (x, z) => {
    const xi = Math.floor(x) & 255, zi = Math.floor(z) & 255;
    const xf = x - Math.floor(x), zf = z - Math.floor(z);
    const u = suave(xf), v = suave(zf);
    const aa = perm[perm[xi] + zi], ab = perm[perm[xi] + zi + 1], ba = perm[perm[xi + 1] + zi], bb = perm[perm[xi + 1] + zi + 1];
    const l1 = grad(aa, xf, zf) + u * (grad(ba, xf - 1, zf) - grad(aa, xf, zf));
    const l2 = grad(ab, xf, zf - 1) + u * (grad(bb, xf - 1, zf - 1) - grad(ab, xf, zf - 1));
    return Math.max(-1, Math.min(1, (l1 + v * (l2 - l1)) / 2));
  };
}

export interface OpcoesTerreno { semente: number; tamanho: number; celula: number; altura: number; escala: number; oitavas?: number }

/** Campo de alturas em grade: (tamanho + 1)² vértices, com `celula` metros entre eles. */
export interface Terreno { tamanho: number; celula: number; alturas: Float32Array }

export function gerarTerreno(o: OpcoesTerreno): Terreno {
  const ruido = criarRuido(o.semente);
  const n = o.tamanho + 1, oitavas = o.oitavas ?? 4;
  const alturas = new Float32Array(n * n);
  for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) {
    let soma = 0, amp = 1, freq = 1, norma = 0;
    for (let k = 0; k < oitavas; k++) { soma += amp * ruido(ix * o.escala * freq, iz * o.escala * freq); norma += amp; amp /= 2; freq *= 2; }
    alturas[iz * n + ix] = (soma / norma) * o.altura;
  }
  return { tamanho: o.tamanho, celula: o.celula, alturas };
}

/** Altura no ponto (x, z) em metros, interpolada; fora do terreno usa a borda. */
export function alturaEm(t: Terreno, x: number, z: number): number {
  const n = t.tamanho + 1;
  const gx = Math.max(0, Math.min(t.tamanho, x / t.celula)), gz = Math.max(0, Math.min(t.tamanho, z / t.celula));
  const ix = Math.min(t.tamanho - 1, Math.floor(gx)), iz = Math.min(t.tamanho - 1, Math.floor(gz));
  const fx = gx - ix, fz = gz - iz;
  const h = (a: number, b: number) => t.alturas[b * n + a];
  const topo = h(ix, iz) + fx * (h(ix + 1, iz) - h(ix, iz));
  const base = h(ix, iz + 1) + fx * (h(ix + 1, iz + 1) - h(ix, iz + 1));
  return topo + fz * (base - topo);
}

/** Inclinação em graus no ponto, pela diferença de altura nas duas direções. */
export function inclinacaoEm(t: Terreno, x: number, z: number): number {
  const d = t.celula / 2;
  const dx = (alturaEm(t, x + d, z) - alturaEm(t, x - d, z)) / (2 * d);
  const dz = (alturaEm(t, x, z + d) - alturaEm(t, x, z - d)) / (2 * d);
  return Math.atan(Math.hypot(dx, dz)) * 180 / Math.PI;
}

/** Empurra uma esfera para fora do chão. Devolve a posição corrigida e se ela está apoiada. */
export function apoiarEsfera(t: Terreno, centro: Vec3, raio: number): { centro: Vec3; noChao: boolean } {
  const chao = alturaEm(t, centro.x, centro.z);
  if (centro.y - raio <= chao) return { centro: { ...centro, y: chao + raio }, noChao: true };
  return { centro, noChao: false };
}

export interface Caixa { min: Vec3; max: Vec3 }

export function caixasSeTocam(a: Caixa, b: Caixa): boolean {
  return a.min.x <= b.max.x && a.max.x >= b.min.x && a.min.y <= b.max.y && a.max.y >= b.min.y && a.min.z <= b.max.z && a.max.z >= b.min.z;
}

/** Raio contra o terreno por passos e refino por bisseção. Devolve a distância do acerto ou null. */
export function raioNoTerreno(t: Terreno, origem: Vec3, direcao: Vec3, alcance: number): number | null {
  const len = Math.hypot(direcao.x, direcao.y, direcao.z) || 1;
  const d = { x: direcao.x / len, y: direcao.y / len, z: direcao.z / len };
  const acima = (s: number) => origem.y + d.y * s - alturaEm(t, origem.x + d.x * s, origem.z + d.z * s);
  if (acima(0) <= 0) return 0;
  const passo = t.celula / 4;
  for (let s = passo; s <= alcance + 1e-9; s += passo) {
    if (acima(s) <= 0) {
      let lo = s - passo, hi = s;
      for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (acima(m) > 0) lo = m; else hi = m; }
      return hi;
    }
  }
  return null;
}

/** Grade de navegação: célula andável quando a inclinação fica até o limite e nenhuma caixa ocupa o centro. */
export function gradeAndavel(t: Terreno, inclinacaoMaxima: number, obstaculos: readonly Caixa[] = []): Uint8Array {
  const g = new Uint8Array(t.tamanho * t.tamanho);
  for (let iz = 0; iz < t.tamanho; iz++) for (let ix = 0; ix < t.tamanho; ix++) {
    const x = (ix + 0.5) * t.celula, z = (iz + 0.5) * t.celula, y = alturaEm(t, x, z);
    const ponto = { min: { x, y, z }, max: { x, y: y + 1, z } };
    const livre = inclinacaoEm(t, x, z) <= inclinacaoMaxima && !obstaculos.some(c => caixasSeTocam(c, ponto));
    g[iz * t.tamanho + ix] = livre ? 1 : 0;
  }
  return g;
}

/** Caminho A* em 8 direções sobre a grade; sem cortar quina de célula bloqueada. Devolve as células [x, z] ou null. */
export function caminho(grade: Uint8Array, lado: number, de: [number, number], ate: [number, number]): [number, number][] | null {
  const idx = (x: number, z: number) => z * lado + x;
  const livre = (x: number, z: number) => x >= 0 && z >= 0 && x < lado && z < lado && grade[idx(x, z)] === 1;
  if (!livre(...de) || !livre(...ate)) return null;
  const h = (x: number, z: number) => { const dx = Math.abs(x - ate[0]), dz = Math.abs(z - ate[1]); return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz); };
  const custo = new Float64Array(lado * lado).fill(Infinity), veio = new Int32Array(lado * lado).fill(-1), fechado = new Uint8Array(lado * lado);
  const aberta: number[] = [idx(...de)];
  custo[idx(...de)] = 0;
  while (aberta.length) {
    let melhor = 0;
    for (let i = 1; i < aberta.length; i++) {
      const a = aberta[i], b = aberta[melhor];
      if (custo[a] + h(a % lado, Math.floor(a / lado)) < custo[b] + h(b % lado, Math.floor(b / lado))) melhor = i;
    }
    const atual = aberta.splice(melhor, 1)[0];
    const cx = atual % lado, cz = Math.floor(atual / lado);
    if (cx === ate[0] && cz === ate[1]) {
      const rota: [number, number][] = [];
      for (let c = atual; c !== -1; c = veio[c]) rota.push([c % lado, Math.floor(c / lado)]);
      return rota.reverse();
    }
    fechado[atual] = 1;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = cx + dx, nz = cz + dz;
      if (!livre(nx, nz) || fechado[idx(nx, nz)]) continue;
      if (dx && dz && (!livre(cx + dx, cz) || !livre(cx, cz + dz))) continue;
      const novo = custo[atual] + (dx && dz ? Math.SQRT2 : 1);
      if (novo < custo[idx(nx, nz)]) {
        if (custo[idx(nx, nz)] === Infinity) aberta.push(idx(nx, nz));
        custo[idx(nx, nz)] = novo; veio[idx(nx, nz)] = atual;
      }
    }
  }
  return null;
}
