export type PistaKart = "verde" | "deserto" | "neon" | "praia" | "neve" | "vulcao" | "doces" | "espaco";
export const PISTAS_KART_IDS: PistaKart[] = ["verde", "deserto", "neon", "praia", "neve", "vulcao", "doces", "espaco"];
export const LARGURA_PISTA = 9;

/** Armadilha descrita em fração da volta (vira índice ao montar a pista). */
type ArmadilhaDef =
  | { tipo: "poca"; em: number; comp: number; lado: number; meia: number; efeito: EfeitoPoca }
  | { tipo: "movel"; em: number; amplitude: number; periodo: number; fase: number; raio: number }
  | { tipo: "geiser"; em: number; lado: number; periodo: number; ativo: number; fase: number };
export type EfeitoPoca = "lama" | "gelo" | "lava";

/**
 * Cada pista tem traçado, tamanho, relevo, trechos especiais e armadilhas próprios. Os pontos de controle estão em
 * escala 1:2 (a pista real tem o dobro, vezes `escala`). Frações (0 a 1) dizem em que parte da volta fica cada coisa.
 */
interface LayoutPista {
  pontos: [number, number][]; escala: number;
  /** Duas ondas de relevo: amplitude, quantas por volta e fase. */
  relevo: [number, number, number][];
  looping: number | null; rampa: { em: number; fosso: number } | null;
  trampolins: number[]; paredes: number; turbos: number[]; gravidade: number;
  armadilhas: ArmadilhaDef[];
}
const LAYOUTS: Record<PistaKart, LayoutPista> = {
  // Clássica: um pouco de tudo, relevo suave, lama nas bordas e ovelhas atravessando.
  verde: {
    pontos: [[-30, 0], [-26, -17], [-6, -22], [16, -21], [31, -10], [30, 8], [16, 20], [-4, 14], [-14, 21], [-28, 15]], escala: 1,
    relevo: [[3.2, 2, 0.4], [2.4, 3, 2.1]], looping: 0.35, rampa: { em: 0.67, fosso: 9 }, trampolins: [0.17, 0.84], paredes: 1, turbos: [0.13, 0.9], gravidade: 1,
    armadilhas: [
      { tipo: "poca", em: 0.24, comp: 14, lado: 2.6, meia: 1.8, efeito: "lama" },
      { tipo: "poca", em: 0.55, comp: 12, lado: -2.6, meia: 1.8, efeito: "lama" },
      { tipo: "movel", em: 0.47, amplitude: 3.4, periodo: 260, fase: 0, raio: 0.9 },
    ],
  },
  // Longa e rápida: dunas enormes, cânion largo pra pular, três trampolins de areia e pedras rolando.
  deserto: {
    pontos: [[-46, -8], [-34, -22], [-6, -26], [24, -24], [44, -14], [46, 2], [30, 6], [14, 4], [6, 14], [30, 20], [10, 34], [-22, 28], [-38, 14]], escala: 0.9,
    relevo: [[5.5, 2, 1.7], [3.5, 5, 0.2]], looping: null, rampa: { em: 0.2, fosso: 13 }, trampolins: [0.42, 0.52, 0.86], paredes: 1, turbos: [0.08, 0.34, 0.62], gravidade: 1,
    armadilhas: [
      { tipo: "movel", em: 0.3, amplitude: 4, periodo: 200, fase: 0, raio: 1.3 },
      { tipo: "movel", em: 0.74, amplitude: 4, periodo: 170, fase: 80, raio: 1.3 },
      { tipo: "poca", em: 0.58, comp: 16, lado: 0, meia: 2.2, efeito: "lama" },
      { tipo: "poca", em: 0.94, comp: 10, lado: 2.8, meia: 1.6, efeito: "lama" },
    ],
  },
  // Cidade: quarteirões em ângulo reto, chão plano, duas curvas na parede, muitos turbos e lasers que varrem a pista.
  neon: {
    pontos: [[-38, -22], [-12, -24], [-10, -8], [8, -8], [10, -24], [38, -22], [40, 0], [26, 4], [26, 20], [0, 22], [-26, 20], [-26, 4], [-40, 0]], escala: 0.88,
    relevo: [[0.8, 2, 2.6], [0.5, 3, 4.0]], looping: 0.75, rampa: null, trampolins: [], paredes: 2, turbos: [0.05, 0.2, 0.33, 0.47, 0.6, 0.88], gravidade: 1,
    armadilhas: [
      { tipo: "movel", em: 0.12, amplitude: 4, periodo: 180, fase: 0, raio: 0.7 },
      { tipo: "movel", em: 0.4, amplitude: 4, periodo: 160, fase: 50, raio: 0.7 },
      { tipo: "movel", em: 0.55, amplitude: 4, periodo: 200, fase: 100, raio: 0.7 },
      { tipo: "geiser", em: 0.95, lado: 0, periodo: 180, ativo: 50, fase: 0 },
    ],
  },
  // Litoral largo: ondas pra pular, salto sobre a água, caranguejos e jatos d'água.
  praia: {
    pontos: [[-44, 0], [-36, -18], [-12, -26], [16, -28], [40, -20], [46, 0], [38, 16], [18, 18], [4, 28], [-20, 28], [-38, 16]], escala: 1.05,
    relevo: [[1.6, 3, 3.1], [1.2, 6, 1.2]], looping: null, rampa: { em: 0.6, fosso: 10 }, trampolins: [0.15, 0.3, 0.82], paredes: 0, turbos: [0.08, 0.45, 0.93], gravidade: 1,
    armadilhas: [
      { tipo: "movel", em: 0.22, amplitude: 3.6, periodo: 300, fase: 0, raio: 0.9 },
      { tipo: "movel", em: 0.38, amplitude: 3.6, periodo: 260, fase: 100, raio: 0.9 },
      { tipo: "movel", em: 0.72, amplitude: 3.6, periodo: 340, fase: 50, raio: 0.9 },
      { tipo: "geiser", em: 0.5, lado: -2.4, periodo: 200, ativo: 60, fase: 0 },
      { tipo: "geiser", em: 0.88, lado: 2.4, periodo: 200, ativo: 60, fase: 100 },
    ],
  },
  // Montanha: zigue-zague em curvas fechadas, sobe e desce forte, placas de gelo e bolas de neve rolando.
  neve: {
    pontos: [[-42, -22], [-16, -26], [10, -24], [34, -26], [44, -12], [32, -4], [8, -8], [-10, 2], [8, 12], [34, 10], [42, 24], [16, 30], [-14, 28], [-36, 20], [-46, 0]], escala: 0.82,
    relevo: [[6.5, 1, 0.9], [2.5, 4, 3.4]], looping: null, rampa: { em: 0.82, fosso: 9 }, trampolins: [0.12], paredes: 2, turbos: [0.06, 0.62], gravidade: 1,
    armadilhas: [
      { tipo: "poca", em: 0.2, comp: 22, lado: 0, meia: 4.5, efeito: "gelo" },
      { tipo: "poca", em: 0.5, comp: 18, lado: 1.5, meia: 3, efeito: "gelo" },
      { tipo: "poca", em: 0.7, comp: 14, lado: -1.5, meia: 3, efeito: "gelo" },
      { tipo: "movel", em: 0.32, amplitude: 4, periodo: 220, fase: 0, raio: 1.2 },
      { tipo: "movel", em: 0.92, amplitude: 4, periodo: 190, fase: 90, raio: 1.2 },
    ],
  },
  // Cratera compacta: salto sobre a lava, looping, beiradas de lava e gêiseres de fogo.
  vulcao: {
    pontos: [[-34, 0], [-28, -20], [-4, -28], [22, -24], [36, -6], [28, 10], [10, 8], [2, 18], [14, 30], [-12, 32], [-30, 20]], escala: 0.95,
    relevo: [[4, 2, 2.2], [3, 3, 5.0]], looping: 0.15, rampa: { em: 0.45, fosso: 11 }, trampolins: [], paredes: 1, turbos: [0.3, 0.86], gravidade: 1,
    armadilhas: [
      { tipo: "poca", em: 0.32, comp: 16, lado: 3.6, meia: 1.1, efeito: "lava" },
      { tipo: "poca", em: 0.62, comp: 16, lado: -3.6, meia: 1.1, efeito: "lava" },
      { tipo: "geiser", em: 0.56, lado: 0, periodo: 170, ativo: 34, fase: 0 },
      { tipo: "geiser", em: 0.72, lado: -2, periodo: 170, ativo: 34, fase: 80 },
      { tipo: "geiser", em: 0.8, lado: 2, periodo: 170, ativo: 34, fase: 40 },
    ],
  },
  // Pula-pula: cinco trampolins, lombadas curtas, poças de chocolate e pirulitos balançando.
  doces: {
    pontos: [[-34, -10], [-20, -24], [0, -14], [18, -26], [34, -14], [30, 4], [18, 10], [32, 22], [10, 26], [-8, 18], [-26, 24], [-36, 10]], escala: 1,
    relevo: [[1.5, 5, 4.4], [1.0, 8, 0.7]], looping: null, rampa: { em: 0.5, fosso: 8 }, trampolins: [0.1, 0.24, 0.36, 0.68, 0.84], paredes: 0, turbos: [0.04, 0.6], gravidade: 1,
    armadilhas: [
      { tipo: "poca", em: 0.17, comp: 10, lado: -2, meia: 2.2, efeito: "lama" },
      { tipo: "poca", em: 0.76, comp: 10, lado: 2, meia: 2.2, efeito: "lama" },
      { tipo: "movel", em: 0.3, amplitude: 3.8, periodo: 150, fase: 0, raio: 1 },
      { tipo: "movel", em: 0.92, amplitude: 3.8, periodo: 150, fase: 75, raio: 1 },
    ],
  },
  // Gravidade baixa: saltos longos, fosso enorme, looping, duas paredes, asteroides e jatos de plasma.
  espaco: {
    pontos: [[-48, -8], [-38, -26], [0, -30], [38, -26], [48, -8], [42, 12], [22, 22], [0, 14], [-22, 22], [-42, 12]], escala: 1,
    relevo: [[2.5, 2, 5.3], [2, 3, 2.8]], looping: 0.6, rampa: { em: 0.3, fosso: 16 }, trampolins: [0.12, 0.85], paredes: 2, turbos: [0.05, 0.5, 0.94], gravidade: 0.6,
    armadilhas: [
      { tipo: "movel", em: 0.2, amplitude: 4, periodo: 240, fase: 0, raio: 1.4 },
      { tipo: "movel", em: 0.45, amplitude: 4, periodo: 200, fase: 60, raio: 1.4 },
      { tipo: "movel", em: 0.75, amplitude: 4, periodo: 260, fase: 130, raio: 1.4 },
      { tipo: "geiser", em: 0.68, lado: 0, periodo: 220, ativo: 50, fase: 0 },
    ],
  },
};

export interface Ponto { x: number; z: number }
export interface Looping { ini: number; fim: number; raio: number; base: number }
/** Armadilha já em índices da pista. */
export type Armadilha =
  | { tipo: "poca"; ini: number; fim: number; lado: number; meia: number; efeito: EfeitoPoca }
  | { tipo: "movel"; idx: number; amplitude: number; periodo: number; fase: number; raio: number }
  | { tipo: "geiser"; idx: number; lado: number; periodo: number; ativo: number; fase: number };
export interface Rampa { ini: number; buraco0: number; buraco1: number; base: number }
export interface FaixaTurbo { idx: number; lado: number; meia: number }
/** Trampolim: rampa curta sem fosso (salto para manobra). */
export interface Trampolim { ini: number; forca: number }
/** Curva compensada ("pista na parede"): a pista inclina até ~65° para fora da curva. */
export interface Parede { ini: number; fim: number }
export interface Pista {
  pontos: Ponto[]; tangentes: number[]; comprimento: number;
  /** Altura do chão em cada ponto da linha central (já com a rampa). */
  alturas: number[];
  looping: Looping | null; rampa: Rampa | null; turbos: FaixaTurbo[];
  trampolins: Trampolim[]; paredes: Parede[];
  armadilhas: Armadilha[];
  /** Multiplica a gravidade (no espaço é menor: saltos mais longos). */
  gravidade: number;
  /** Inclinação lateral de cada ponto (radianos; 0 fora da parede). */
  inclinacao: number[];
}

export const GRAVIDADE = 0.011;
export const RAIO_LOOPING = 6.5;
const COMPRIMENTO_LOOPING = 16;
const ALTURA_RAMPA = 1.6;
/** A rampa do fosso é mais larga que a pista (pega quem chega meio de lado). */
export const LARGURA_RAMPA = LARGURA_PISTA + 6;

/** Trecho mais reto entre as frações a e b da pista (onde cabe o looping ou a rampa). */
function trechoReto(tangentes: number[], a: number, b: number, tamanho: number) {
  const n = tangentes.length;
  let melhor = Math.floor(a * n), menor = Infinity;
  for (let i = Math.floor(a * n); i < Math.floor(b * n); i++) {
    let curva = 0;
    for (let k = -6; k < tamanho + 6; k++) curva += Math.abs(angulo(tangentes[(i + k + 1 + n) % n] - tangentes[(i + k + n) % n]));
    if (curva < menor) { menor = curva; melhor = i; }
  }
  return melhor;
}

/** Trecho mais curvo (para a parede) e o sentido da curva. */
function trechoCurvo(tangentes: number[], a: number, b: number, tamanho: number, livre: (i: number) => boolean = () => true) {
  const n = tangentes.length;
  let melhor = -1, maior = -1, sentido = 1;
  for (let i = Math.floor(a * n); i < Math.floor(b * n); i++) {
    let ok = true;
    for (let k = 0; k <= tamanho && ok; k += 4) ok = livre(i + k);
    if (!ok) continue;
    let curva = 0;
    for (let k = 0; k < tamanho; k++) curva += angulo(tangentes[(i + k + 1) % n] - tangentes[(i + k) % n]);
    if (Math.abs(curva) > maior) { maior = Math.abs(curva); melhor = i; sentido = Math.sign(curva) || 1; }
  }
  return { ini: melhor, sentido };
}

function relevo(nome: PistaKart, tangentes: number[]) {
  const n = tangentes.length, L = LAYOUTS[nome];
  const suave = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bruto = tangentes.map((_t, i) => {
    const s = i / n;
    const h = L.relevo.reduce((soma, [amp, voltas, fase]) => soma + amp * (1 - Math.cos(Math.PI * 2 * voltas * s + fase)) / 2, 0);
    // Largada no plano.
    return h * suave(0, 0.08, s) * suave(1, 0.92, s);
  });
  const alturas = bruto.slice();
  // Achata o chão em volta do looping e da rampa.
  const achatar = (a: number, b: number) => {
    const h0 = bruto[((Math.floor((a + b) / 2) % n) + n) % n], m = 14;
    for (let i = a - m; i <= b + m; i++) {
      const j = ((i % n) + n) % n, w = i < a ? suave(a - m, a, i) : i > b ? 1 - suave(b, b + m, i) : 1;
      alturas[j] = alturas[j] * (1 - w) + h0 * w;
    }
    return h0;
  };
  const ocupados: [number, number][] = [[n - 25, n + 25], [-25, 25]];
  let looping: Looping | null = null;
  if (L.looping !== null) {
    const ini = trechoReto(tangentes, L.looping - 0.07, L.looping + 0.07, COMPRIMENTO_LOOPING);
    looping = { ini, fim: ini + COMPRIMENTO_LOOPING, raio: RAIO_LOOPING, base: achatar(ini, ini + COMPRIMENTO_LOOPING) };
    ocupados.push([ini - 25, ini + COMPRIMENTO_LOOPING + 15]);
  }
  let rampa: Rampa | null = null;
  if (L.rampa) {
    const fosso = L.rampa.fosso;
    const rampaIni = trechoReto(tangentes, L.rampa.em - 0.07, L.rampa.em + 0.07, fosso + 14);
    const base = achatar(rampaIni - 6, rampaIni + fosso + 8);
    for (let k = 0; k <= 5; k++) alturas[(rampaIni - 5 + k + n) % n] += (ALTURA_RAMPA * k) / 5;
    rampa = { ini: rampaIni, buraco0: rampaIni + 2, buraco1: rampaIni + 2 + fosso, base };
    ocupados.push([rampaIni - 30, rampaIni + 2 + fosso + 20]);
  }
  // Trampolins (curtos) em chão achatado.
  const trampolins: Trampolim[] = L.trampolins.map(f => ({ ini: Math.floor(n * f), forca: 0.1 }));
  for (const t of trampolins) {
    achatar(t.ini - 5, t.ini + 6);
    for (let k = 0; k <= 4; k++) alturas[(t.ini - 4 + k + n) % n] += (0.9 * k) / 4;
    ocupados.push([t.ini - 20, t.ini + 15]);
  }
  // Paredes nas curvas mais fechadas que estiverem livres (não encostam em looping, rampa, trampolim nem largada).
  const TAM_PAREDE = 46;
  const paredes: Parede[] = [];
  const inclinacao = tangentes.map(() => 0);
  for (let q = 0; q < L.paredes; q++) {
    const livre = (i: number) => ocupados.every(([a, b]) => i < a || i > b);
    const curva = trechoCurvo(tangentes, 0.05, 0.95, TAM_PAREDE, livre);
    if (curva.ini < 0) break;
    paredes.push({ ini: curva.ini, fim: curva.ini + TAM_PAREDE });
    ocupados.push([curva.ini - 12, curva.ini + TAM_PAREDE + 12]);
    for (let k = 0; k <= TAM_PAREDE; k++) inclinacao[(curva.ini + k) % n] = -curva.sentido * 1.13 * Math.sin((Math.PI * k) / TAM_PAREDE) ** 0.6;
  }
  const turbos: FaixaTurbo[] = L.turbos.map((f, i) => ({ idx: Math.floor(n * f), lado: [-2.2, 2.2, 0][i % 3], meia: 2 }));
  for (const p of paredes) turbos.push({ idx: (p.ini - 10 + n) % n, lado: 0, meia: 2.2 });
  // Antes da rampa, a pista inteira: quem passa por ela chega rápido no salto.
  if (rampa) turbos.push({ idx: (rampa.ini - 16 + n) % n, lado: 0, meia: LARGURA_PISTA / 2 });
  // Armadilha nunca fica em cima de looping, rampa, trampolim, parede ou largada: escorrega para o trecho livre seguinte.
  const livreArm = (i0: number, i1: number) => ocupados.every(([a, b]) => i1 < a + 8 || i0 > b - 8);
  const armadilhas: Armadilha[] = L.armadilhas.map(a => {
    let idx = Math.floor(n * a.em) % n;
    const comp = a.tipo === "poca" ? a.comp : 3;
    for (let t = 0; t < n / 4 && !livreArm(idx, idx + comp); t++) idx = (idx + 4) % n;
    if (a.tipo === "poca") return { tipo: "poca", ini: idx, fim: idx + a.comp, lado: a.lado, meia: a.meia, efeito: a.efeito };
    if (a.tipo === "movel") return { tipo: "movel", idx, amplitude: a.amplitude, periodo: a.periodo, fase: a.fase, raio: a.raio };
    return { tipo: "geiser", idx, lado: a.lado, periodo: a.periodo, ativo: a.ativo, fase: a.fase };
  });
  return { alturas, looping, rampa, turbos, trampolins, paredes, inclinacao, armadilhas, gravidade: L.gravidade };
}

/** Lateral (distância da linha central, + à esquerda do sentido) de um ponto em relação ao índice idx. */
export function lateralEm(P: Pista, idx: number, x: number, z: number) {
  const p = P.pontos[idx], t = P.tangentes[idx];
  return -(x - p.x) * Math.sin(t) + (z - p.z) * Math.cos(t);
}
/** Lateral atual de uma armadilha móvel (vai e volta de uma borda à outra). */
export const lateralMovel = (a: Extract<Armadilha, { tipo: "movel" }>, passo: number) => a.amplitude * Math.sin(((passo + a.fase) / a.periodo) * Math.PI * 2);
/** Posição (x, z) de uma armadilha móvel. */
export function posicaoMovel(P: Pista, a: Extract<Armadilha, { tipo: "movel" }>, passo: number) {
  const p = P.pontos[a.idx], t = P.tangentes[a.idx], l = lateralMovel(a, passo);
  return { x: p.x - Math.sin(t) * l, z: p.z + Math.cos(t) * l };
}
/** Fase do gêiser: 0 dormindo, 1 avisando (borbulha 40 passos antes), 2 jorrando. */
export function estadoGeiser(a: Extract<Armadilha, { tipo: "geiser" }>, passo: number) {
  const c = (passo + a.fase) % a.periodo;
  return c < a.ativo ? 2 : c > a.periodo - 40 ? 1 : 0;
}
/** O índice i está no trecho [ini, fim) (com a volta)? */
export const noTrecho = (n: number, i: number, ini: number, fim: number) => ((i - ini + n) % n) < fim - ini;

/** Linha central da pista: spline Catmull-Rom fechada, reamostrada em passos de ~1 unidade. */
export function montarPista(nome: PistaKart): Pista {
  // Os pontos de controle estão em escala 1:2 (a pista real tem o dobro do tamanho, vezes a escala da pista).
  const esc = 2 * LAYOUTS[nome].escala;
  const c = LAYOUTS[nome].pontos.map(([x, z]) => [x * esc, z * esc] as [number, number]);
  const bruto: Ponto[] = [];
  for (let i = 0; i < c.length; i++) {
    const p0 = c[(i - 1 + c.length) % c.length], p1 = c[i], p2 = c[(i + 1) % c.length], p3 = c[(i + 2) % c.length];
    for (let k = 0; k < 40; k++) {
      const t = k / 40, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      bruto.push({ x: f(p0[0], p1[0], p2[0], p3[0]), z: f(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  let total = 0;
  const acumulado = [0];
  for (let i = 1; i <= bruto.length; i++) { total += dist(bruto[i - 1], bruto[i % bruto.length]); acumulado.push(total); }
  const n = Math.round(total);
  const pontos: Ponto[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const alvo = (k / n) * total;
    while (acumulado[j + 1] < alvo) j++;
    const a = bruto[j], b = bruto[(j + 1) % bruto.length], t = (alvo - acumulado[j]) / Math.max(1e-6, acumulado[j + 1] - acumulado[j]);
    pontos.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
  }
  const tangentes = pontos.map((p, i) => { const q = pontos[(i + 1) % n]; return Math.atan2(q.z - p.z, q.x - p.x); });
  return { pontos, tangentes, comprimento: total, ...relevo(nome, tangentes) };
}

export const dist = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.z - b.z);
export const angulo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const cache = new Map<PistaKart, Pista>();
export const pistaDe = (p: PistaKart) => { let t = cache.get(p); if (!t) { t = montarPista(p); cache.set(p, t); } return t; };
/** Altura do chão sob o kart, interpolada entre dois pontos da linha central; no fosso não há chão. */
export function chaoEm(P: Pista, idx: number, x: number, z: number) {
  const n = P.pontos.length, p = P.pontos[idx], t = P.tangentes[idx];
  const r = P.rampa;
  if (r && idx >= r.buraco0 && idx < r.buraco1) return -100;
  const f = (x - p.x) * Math.cos(t) + (z - p.z) * Math.sin(t);
  const j = f >= 0 ? (idx + 1) % n : (idx - 1 + n) % n;
  return P.alturas[idx] + (P.alturas[j] - P.alturas[idx]) * Math.min(1, Math.abs(f));
}

/** Posição e inclinação no looping para o progresso u (0 a 1). */
export function pontoDoLooping(P: Pista, u: number) {
  const L = P.looping!, p = P.pontos[L.ini], t = P.tangentes[L.ini];
  const giro = Math.PI * 2 * u, avanco = (L.fim - L.ini) * u + L.raio * Math.sin(giro), lado = 2.4 * (2 * u - 1);
  return {
    x: p.x + Math.cos(t) * avanco - Math.sin(t) * lado,
    z: p.z + Math.sin(t) * avanco + Math.cos(t) * lado,
    y: L.base + L.raio * (1 - Math.cos(giro)),
    giro, ang: t,
  };
}

/**
 * Onde desenhar um ponto do plano (x, z, altura y): na parede, a pista gira em volta da linha central e o lado de
 * fora sobe. Devolve também o giro lateral (para inclinar o kart) e a altura do chão naquele ponto.
 */
export function projetar(P: Pista, idx: number, x: number, z: number, y: number) {
  const th = P.inclinacao[idx] ?? 0;
  if (!th) return { x, y, z, rolagem: 0, elevacao: 0 };
  const p = P.pontos[idx], t = P.tangentes[idx], nx = -Math.sin(t), nz = Math.cos(t);
  const l = (x - p.x) * nx + (z - p.z) * nz, c = Math.cos(th), sn = Math.sin(th);
  const elevacao = l * sn + (LARGURA_PISTA / 2) * Math.abs(sn);
  return { x: x - nx * l * (1 - c), y: y + elevacao, z: z - nz * l * (1 - c), rolagem: th, elevacao };
}
