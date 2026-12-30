/**
 * Etapa 16 do NordGames: materiais procedurais, para nenhuma cena ficar com superfície lisa padrão.
 * Os sete do plano (madeira, couro, tecido, metal, pedra, vidro e água) e cinco de obra e cenário (concreto, tijolo, azulejo,
 * grama e terra).
 * Gera no aparelho texturas RGBA que repetem sem emenda (ruído periódico), a partir de uma semente, no tamanho
 * do nível de qualidade. Não baixa imagem nenhuma: a mesma semente dá a mesma textura em qualquer aparelho.
 */

export type Material = "madeira" | "couro" | "tecido" | "metal" | "pedra" | "vidro" | "agua" | "concreto" | "tijolo" | "azulejo" | "grama" | "terra";
export type NivelQualidade = 0 | 1 | 2 | 3;

/** Lado da textura por nível: o celular fraco gera 64 px, o PC forte 512 px. */
export const LADO_POR_NIVEL: Readonly<Record<NivelQualidade, number>> = { 0: 64, 1: 128, 2: 256, 3: 512 };

export interface Textura { lado: number; rgba: Uint8ClampedArray }

/** Hash inteiro de dois números e uma semente, de 0 a 1. */
function hash2(x: number, y: number, s: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ruído de valor periódico: repete a cada `periodo` unidades em x (e `periodoY` em y), então a textura não tem emenda. */
export function ruidoPeriodico(x: number, y: number, periodo: number, semente: number, periodoY = periodo): number {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const m = (v: number, p: number) => ((v % p) + p) % p;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const v = (a: number, b: number) => hash2(m(a, periodo), m(b, periodoY), semente);
  const topo = v(xi, yi) + sx * (v(xi + 1, yi) - v(xi, yi));
  const base = v(xi, yi + 1) + sx * (v(xi + 1, yi + 1) - v(xi, yi + 1));
  return topo + sy * (base - topo);
}

/** Soma de oitavas do ruído periódico, de 0 a 1. `escala` é quantas células cabem na textura. */
export function fbm(u: number, v: number, escala: number, oitavas: number, semente: number): number {
  let soma = 0, amp = 0.5, norma = 0, esc = escala;
  for (let k = 0; k < oitavas; k++) { soma += amp * ruidoPeriodico(u * esc, v * esc, esc, semente + k * 101); norma += amp; amp /= 2; esc *= 2; }
  return soma / norma;
}

type Cor = [number, number, number];
const mistura = (a: Cor, b: Cor, t: number): Cor => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Cor do material no ponto (u, v) de 0 a 1. */
function corEm(material: Material, u: number, v: number, s: number): Cor {
  switch (material) {
    case "concreto": { const n = fbm(u, v, 8, 5, s); const poro = ruidoPeriodico(u * 64, v * 64, 64, s + 7) > 0.93 ? -0.18 : 0; return mistura([118, 118, 114], [168, 166, 160], Math.max(0, n + poro)); }
    case "madeira": { const veio = Math.sin((v * 18 + fbm(u, v, 4, 3, s) * 6) * Math.PI) * 0.5 + 0.5; return mistura([102, 66, 38], [168, 120, 74], veio * 0.75 + fbm(u, v, 16, 2, s + 3) * 0.25); }
    case "metal": { const risco = ruidoPeriodico(u * 4, v * 96, 4, s, 96) * 0.7 + fbm(u, v, 8, 2, s + 1) * 0.3; return mistura([128, 132, 138], [188, 192, 198], risco); }
    case "couro": { const grao = fbm(u, v, 24, 3, s); const ruga = Math.abs(ruidoPeriodico(u * 12, v * 12, 12, s + 2) - 0.5) < 0.04 ? -0.25 : 0; return mistura([78, 46, 28], [128, 82, 52], Math.max(0, grao + ruga)); }
    case "tecido": { const n = 48, trama = (Math.sin(u * n * Math.PI * 2) * Math.sin(v * n * Math.PI * 2)) * 0.5 + 0.5; return mistura([52, 70, 110], [88, 110, 160], trama * 0.7 + fbm(u, v, 8, 2, s) * 0.3); }
    case "pedra": { const n = fbm(u, v, 6, 5, s); const fenda = Math.abs(ruidoPeriodico(u * 5, v * 5, 5, s + 4) - 0.5) < 0.025 ? -0.35 : 0; return mistura([96, 94, 90], [158, 154, 146], Math.max(0, n + fenda)); }
    case "vidro": { const reflexo = Math.sin((u + v) * Math.PI * 4) * 0.5 + 0.5; return mistura([150, 186, 200], [226, 240, 246], reflexo * 0.55 + fbm(u, v, 4, 3, s) * 0.45); }
    case "agua": { const onda = fbm(u, v, 6, 4, s); return mistura([28, 82, 120], [70, 140, 176], onda); }
    case "grama": { const n = fbm(u, v, 16, 4, s); const folha = ruidoPeriodico(u * 96, v * 96, 96, s + 5); return mistura([46, 92, 34], [104, 156, 62], n * 0.6 + folha * 0.4); }
    case "terra": { const n = fbm(u, v, 6, 5, s); const pedra = ruidoPeriodico(u * 40, v * 40, 40, s + 9) > 0.85 ? 0.25 : 0; return mistura([92, 64, 42], [140, 104, 72], Math.min(1, n + pedra)); }
    case "tijolo": {
      const linhas = 8, colunas = 4, l = ((Math.floor(v * linhas) % linhas) + linhas) % linhas, off = (l % 2) * 0.5;
      const fu = (u * colunas + off) % 1, fv = (v * linhas) % 1;
      const junta = fu < 0.05 || fv < 0.1;
      const id = ((Math.floor(u * colunas + off) % colunas) + colunas) % colunas;
      const tom = hash2(id, l, s) * 0.3 + fbm(u, v, 16, 2, s) * 0.2;
      return junta ? [176, 170, 160] : mistura([138, 58, 40], [186, 92, 64], tom);
    }
    case "azulejo": {
      const n = 6, fu = (u * n) % 1, fv = (v * n) % 1;
      const rejunte = fu < 0.04 || fv < 0.04;
      return rejunte ? [150, 150, 146] : mistura([220, 226, 230], [240, 244, 246], fbm(u, v, 24, 2, s) * 0.6);
    }
  }
}

const ALFA: Partial<Record<Material, number>> = { vidro: 110, agua: 210 };

/** Lado da imagem base. Todas as frequências dos materiais (até 96 ciclos) ficam abaixo da metade dela. */
export const LADO_BASE = 256;

/**
 * Amostra a imagem base de `lado` px nas coordenadas de pixel (de 0 até lado * vezes), sem dar a volta: serve
 * para gerar a textura e para provar que um mosaico 2×2 repete de verdade.
 */
function amostrarBase(material: Material, semente: number, lado: number, vezes: number): Uint8ClampedArray {
  const total = lado * vezes, rgba = new Uint8ClampedArray(total * total * 4), alfa = ALFA[material] ?? 255;
  for (let y = 0; y < total; y++) for (let x = 0; x < total; x++) {
    // Coordenada pela posição dentro do ladrilho, para a repetição não depender de soma em ponto flutuante.
    const [r, g, b] = corEm(material, (x % lado) / lado, (y % lado) / lado, semente);
    const i = (y * total + x) * 4;
    rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = alfa;
  }
  return rgba;
}

/** Reduz uma imagem quadrada por média de blocos (filtro de caixa), o que corta as frequências que não cabem. */
function reduzir(rgba: Uint8ClampedArray, lado: number, novoLado: number): Uint8ClampedArray {
  const f = lado / novoLado, saida = new Uint8ClampedArray(novoLado * novoLado * 4), area = f * f;
  for (let y = 0; y < novoLado; y++) for (let x = 0; x < novoLado; x++) for (let c = 0; c < 4; c++) {
    let soma = 0;
    for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) soma += rgba[((y * f + dy) * lado + x * f + dx) * 4 + c];
    saida[(y * novoLado + x) * 4 + c] = Math.round(soma / area);
  }
  return saida;
}

/**
 * Textura RGBA do material no lado do nível. Os níveis 0 a 2 saem da mesma imagem base de 256 px, reduzida com
 * filtro, então o padrão tem a mesma identidade em qualquer perfil e a trama fina não vira moiré no celular. O
 * nível 3 é amostrado direto em 512 px, onde nenhuma frequência passa do limite.
 */
export function gerarTextura(material: Material, nivel: NivelQualidade, semente = 1): Textura {
  const lado = LADO_POR_NIVEL[nivel];
  if (lado >= LADO_BASE) return { lado, rgba: amostrarBase(material, semente, lado, 1) };
  return { lado, rgba: reduzir(amostrarBase(material, semente, LADO_BASE, 1), LADO_BASE, lado) };
}

/** Mosaico de `vezes` × `vezes` ladrilhos amostrado sem dar a volta, para provar a repetição. */
export function gerarMosaico(material: Material, semente: number, lado: number, vezes = 2): Textura {
  return { lado: lado * vezes, rgba: amostrarBase(material, semente, lado, vezes) };
}

/** Rugosidade de base de cada material, de 0 (espelho) a 1 (fosco). */
export const RUGOSIDADE: Readonly<Record<Material, number>> = {
  madeira: 0.7, couro: 0.6, tecido: 0.9, metal: 0.35, pedra: 0.85, vidro: 0.05, agua: 0.08,
  concreto: 0.9, tijolo: 0.85, azulejo: 0.2, grama: 0.8, terra: 0.95,
};

export interface MapasMaterial { cor: Textura; rugosidade: Textura; normal: Textura }

/**
 * Os três mapas que o renderizador PBR usa: cor, rugosidade (no canal verde, como o three.js lê) e normal em espaço
 * de tangente. O relevo vem do brilho da cor, e as diferenças dão a volta na borda, então a normal também repete
 * sem emenda. `forca` controla a profundidade do relevo.
 */
export function gerarMapas(material: Material, nivel: NivelQualidade, semente = 1, forca = 2): MapasMaterial {
  const cor = gerarTextura(material, nivel, semente), l = cor.lado, n = l * l;
  const altura = new Float32Array(n);
  for (let i = 0; i < n; i++) altura[i] = (cor.rgba[i * 4] * 0.299 + cor.rgba[i * 4 + 1] * 0.587 + cor.rgba[i * 4 + 2] * 0.114) / 255;
  const rug = new Uint8ClampedArray(n * 4), nor = new Uint8ClampedArray(n * 4), base = RUGOSIDADE[material];
  const h = (x: number, y: number) => altura[((y + l) % l) * l + ((x + l) % l)];
  for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) {
    const i = y * l + x;
    const r = Math.max(0, Math.min(1, base + (0.5 - altura[i]) * 0.2));
    rug[i * 4] = rug[i * 4 + 1] = rug[i * 4 + 2] = Math.round(r * 255); rug[i * 4 + 3] = 255;
    // A força cresce com o lado, para o relevo ter a mesma profundidade em qualquer nível.
    const k = forca * l / 64;
    const dx = (h(x + 1, y) - h(x - 1, y)) * k, dy = (h(x, y + 1) - h(x, y - 1)) * k;
    const len = Math.hypot(dx, dy, 1);
    nor[i * 4] = Math.round((-dx / len * 0.5 + 0.5) * 255);
    nor[i * 4 + 1] = Math.round((-dy / len * 0.5 + 0.5) * 255);
    nor[i * 4 + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
    nor[i * 4 + 3] = 255;
  }
  return { cor, rugosidade: { lado: l, rgba: rug }, normal: { lado: l, rgba: nor } };
}

/**
 * Guarda os mapas já gerados, para a cena pedir na carga e nunca gerar dentro do quadro. A chave é o material, o
 * nível e a semente; trocar de nível gera uma vez e depois reaproveita. Guarda no máximo `limite` conjuntos por
 * cena: passando disso, sai o usado há mais tempo. Chame `limpar` ao sair da cena.
 */
export class CacheMateriais {
  private mapas = new Map<string, MapasMaterial>();
  private readonly limite: number;
  geracoes = 0;

  constructor(limite = 24) {
    // Limite vindo de configuração: só inteiro a partir de 1; qualquer outro valor volta ao padrão.
    this.limite = Number.isInteger(limite) && limite >= 1 ? limite : 24;
  }

  get quantidade(): number { return this.mapas.size; }

  obter(material: Material, nivel: NivelQualidade, semente = 1): MapasMaterial {
    const chave = `${material}:${nivel}:${semente}`;
    let m = this.mapas.get(chave);
    if (m) { this.mapas.delete(chave); this.mapas.set(chave, m); return m; }
    m = gerarMapas(material, nivel, semente);
    this.mapas.set(chave, m);
    this.geracoes++;
    while (this.mapas.size > this.limite) this.mapas.delete(this.mapas.keys().next().value as string);
    return m;
  }

  limpar(): void { this.mapas.clear(); }
}

/** Desvio padrão do brilho: perto de zero quer dizer superfície lisa, que esta etapa não aceita. */
export function variacaoDoBrilho(t: Textura): number {
  const n = t.lado * t.lado;
  let soma = 0, soma2 = 0;
  for (let i = 0; i < n; i++) { const b = (t.rgba[i * 4] * 0.299 + t.rgba[i * 4 + 1] * 0.587 + t.rgba[i * 4 + 2] * 0.114); soma += b; soma2 += b * b; }
  const media = soma / n;
  return Math.sqrt(Math.max(0, soma2 / n - media * media));
}
