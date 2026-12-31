/**
 * Etapa 18 do NordGames: terreno, colisão e navegação como fonte da verdade, sem depender da aparência.
 * O jogo desenha o que quiser por cima; quem decide onde se pisa, o que bate e por onde se anda é este módulo.
 * Tudo é determinístico pela semente, então dois aparelhos na mesma sala geram o mesmo terreno.
 * FastNoiseLite já pinado no catálogo; Jolt e Recast entram onde o jogo provar que precisa.
 */
import { criarRuido as criarRuidoFast } from "../ruido.ts";

export interface Vec3 { x: number; y: number; z: number }

/** FastNoiseLite OpenSimplex2 comum ao Kart, pinado no lockfile. Coordenada
 * contínua em frequência 1; o terreno aplica sua própria escala/oitavas. */
export function criarRuido(semente: number): (x: number, z: number) => number {
  if (!Number.isSafeInteger(semente)) throw new RangeError("Semente inválida.");
  const ruido = criarRuidoFast(semente, 1);
  return (x, z) => {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
    const v = ruido(x, z);
    return Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
  };
}
/** Unidade minima de terreno: um milimetro, acima da folga da grade. */
const CELULA_MINIMA = .001;
/** Oito mil celulas (32768 amostras) ja excedem mapas de 512 lados. */
const MAX_AMOSTRAS_RAIO = 32768;

export interface OpcoesTerreno { semente: number; tamanho: number; celula: number; altura: number; escala: number; oitavas?: number }

/** Campo de alturas em grade: (tamanho + 1)² vértices, com `celula` metros entre eles. */
export interface Terreno { tamanho: number; celula: number; alturas: Float32Array }

export function gerarTerreno(o: OpcoesTerreno): Terreno {
  const oitavas = o.oitavas ?? 4;
  // Entrada de mapa vem de uma semente/configuração: limite antes de alocar.
  if (!Number.isInteger(o.tamanho) || o.tamanho < 1 || o.tamanho > 512 ||
      !Number.isFinite(o.celula) || o.celula < CELULA_MINIMA || !Number.isFinite(o.celula * o.tamanho) ||
      !Number.isFinite(Math.fround(o.altura)) || o.altura < 0 ||
      !Number.isFinite(o.escala) || o.escala < 0 ||
      !Number.isInteger(oitavas) || oitavas < 1 || oitavas > 8 ||
      !Number.isFinite(o.escala * o.tamanho * 2 ** (oitavas - 1))) throw new RangeError("Terreno fora dos limites.");
  const ruido = criarRuido(o.semente);
  const n = o.tamanho + 1;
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

/** Normal do chão no ponto (vetor de tamanho 1 apontando para cima), pela inclinação local nas duas direções. */
export function normalEm(t: Terreno, x: number, z: number): Vec3 {
  const d = t.celula / 2;
  const dx = (alturaEm(t, x + d, z) - alturaEm(t, x - d, z)) / (2 * d);
  const dz = (alturaEm(t, x, z + d) - alturaEm(t, x, z - d)) / (2 * d);
  const n = Math.hypot(dx, 1, dz);
  return { x: -dx / n, y: 1 / n, z: -dz / n };
}

/**
 * Apoio de esfera pelo plano tangente do chão sob o centro: a distância do centro ao plano, medida pela normal,
 * tem de ser pelo menos o raio. Numa rampa de 45°, isso pede subir raio / cos(45°) acima do chão, e não só o raio.
 * É uma aproximação local, boa para personagem e objeto que rola; não trata quina, degrau nem a esfera tocando o
 * chão longe do centro. Devolve a posição corrigida, se está apoiada e a normal do contato.
 */
export function apoiarEsfera(t: Terreno, centro: Vec3, raio: number): { centro: Vec3; noChao: boolean; normal: Vec3 } {
  const chao = alturaEm(t, centro.x, centro.z), normal = normalEm(t, centro.x, centro.z);
  const minimo = chao + raio / normal.y;
  if (centro.y <= minimo) return { centro: { ...centro, y: minimo }, noChao: true, normal };
  return { centro, noChao: false, normal };
}

export interface Caixa { min: Vec3; max: Vec3 }

export function caixasSeTocam(a: Caixa, b: Caixa): boolean {
  return a.min.x <= b.max.x && a.max.x >= b.min.x && a.min.y <= b.max.y && a.max.y >= b.min.y && a.min.z <= b.max.z && a.max.z >= b.min.z;
}

/** Raio contra o terreno por passos e refino por bisseção. Devolve a distância do acerto ou null. */
export function raioNoTerreno(t: Terreno, origem: Vec3, direcao: Vec3, alcance: number): number | null {
  // Entrada inválida não acerta nada, em vez de entrar em laço sem fim.
  const len = Math.hypot(direcao.x, direcao.y, direcao.z);
  const valido = Number.isFinite(len) && len > 1e-12 && Number.isFinite(alcance) && alcance >= 0
    && Number.isFinite(t.celula) && t.celula >= CELULA_MINIMA && Number.isFinite(origem.x) && Number.isFinite(origem.y) && Number.isFinite(origem.z);
  if (!valido) return null;
  const d = { x: direcao.x / len, y: direcao.y / len, z: direcao.z / len };
  const acima = (s: number) => origem.y + d.y * s - alturaEm(t, origem.x + d.x * s, origem.z + d.z * s);
  if (acima(0) <= 0) return 0;
  const passo = t.celula / 4;
  // Alcances fora do dominio do jogo sao invalidos; nao aumentar passo e perder colisao.
  if (alcance / passo > MAX_AMOSTRAS_RAIO) return null;
  // Anda em passos de um quarto de célula e amostra também o último trecho, mesmo que seja menor que um passo.
  for (let anterior = 0; anterior < alcance;) {
    const s = Math.min(anterior + passo, alcance);
    if (s <= anterior) return null;
    if (acima(s) <= 0) {
      let lo = anterior, hi = s;
      for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (acima(m) > 0) lo = m; else hi = m; }
      return hi;
    }
    anterior = s;
  }
  return null;
}

/**
 * Grade de navegação: célula andável quando a inclinação no centro fica até o limite e nenhuma caixa toca a célula
 * inteira, alargada pelo raio do agente e da altura do chão até a altura do agente.
 */
export function gradeAndavel(t: Terreno, inclinacaoMaxima: number, obstaculos: readonly Caixa[] = [], raioAgente = 0, alturaAgente = 1): Uint8Array {
  const g = new Uint8Array(t.tamanho * t.tamanho);
  const c = t.celula, r = Math.max(0, Number.isFinite(raioAgente) ? raioAgente : 0), folga = 1e-6;
  for (let iz = 0; iz < t.tamanho; iz++) for (let ix = 0; ix < t.tamanho; ix++) {
    const x = (ix + 0.5) * c, z = (iz + 0.5) * c;
    // A célula inteira, alargada pelo raio do agente: uma parede fina na divisa bloqueia as duas células vizinhas.
    const cantos = [alturaEm(t, ix * c, iz * c), alturaEm(t, (ix + 1) * c, iz * c), alturaEm(t, ix * c, (iz + 1) * c), alturaEm(t, (ix + 1) * c, (iz + 1) * c)];
    const pegada: Caixa = {
      min: { x: ix * c - r + folga, y: Math.min(...cantos), z: iz * c - r + folga },
      max: { x: (ix + 1) * c + r - folga, y: Math.max(...cantos) + alturaAgente, z: (iz + 1) * c + r - folga },
    };
    const livre = inclinacaoEm(t, x, z) <= inclinacaoMaxima && !obstaculos.some(o => caixasSeTocam(o, pegada));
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
