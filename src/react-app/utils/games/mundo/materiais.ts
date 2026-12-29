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
      const linhas = 8, colunas = 4, l = Math.floor(v * linhas), off = (l % 2) * 0.5;
      const fu = (u * colunas + off) % 1, fv = (v * linhas) % 1;
      const junta = fu < 0.05 || fv < 0.1;
      const id = Math.floor(u * colunas + off) % colunas;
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

export function gerarTextura(material: Material, nivel: NivelQualidade, semente = 1): Textura {
  const lado = LADO_POR_NIVEL[nivel];
  const rgba = new Uint8ClampedArray(lado * lado * 4);
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const [r, g, b] = corEm(material, x / lado, y / lado, semente);
    const i = (y * lado + x) * 4;
    rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = material === "vidro" ? 110 : material === "agua" ? 210 : 255;
  }
  return { lado, rgba };
}

/** Desvio padrão do brilho: perto de zero quer dizer superfície lisa, que esta etapa não aceita. */
export function variacaoDoBrilho(t: Textura): number {
  const n = t.lado * t.lado;
  let soma = 0, soma2 = 0;
  for (let i = 0; i < n; i++) { const b = (t.rgba[i * 4] * 0.299 + t.rgba[i * 4 + 1] * 0.587 + t.rgba[i * 4 + 2] * 0.114); soma += b; soma2 += b * b; }
  const media = soma / n;
  return Math.sqrt(Math.max(0, soma2 / n - media * media));
}
