/**
 * Nord Kart Deluxe: regras puras (60 passos por segundo), de 1 a 8 pilotos. A física é no plano (x, z); o motor
 * desenha em 3D.
 *
 * - O kart acelera sozinho; ←/→ vira e ↓ freia. Segurar A numa curva faz drift, que carrega o turbo em três níveis
 *   (azul, laranja e roxo); soltar dispara o turbo. Fora da pista o kart fica lento.
 * - Caixas de item dão um poder (B usa): turbo, turbo triplo, míssil teleguiado, bomba (arremessada, explode em área),
 *   óleo, caixa falsa, escudo, raio (todos os outros rodam e encolhem) e fantasma (intocável por uns segundos).
 *   Quem está atrás tira os poderes mais fortes.
 *   Quem está atrás ganha itens melhores.
 * - Grande Prêmio: 3 voltas; a ordem de chegada dá os pontos. Sozinho: contra o relógio.
 * - Arena de Balões: cada kart tem 3 balões; míssil, óleo ou batida de quem está no turbo estoura um. Fica quem tiver
 *   balão; sozinho, estoure os 10 balões-alvo em 90 s.
 * - Pista do Grande Prêmio em 3D: relevo (subidas e descidas mudam a velocidade), um looping vertical (o kart entra
 *   num trilho e dá a volta), faixas de turbo no chão e uma rampa com fosso: quem chega devagar cai e volta à pista
 *   pouco antes. No ar, apertar A faz manobra e dá um turbo curto ao aterrissar.
 */
import { rng, type Dificuldade, type Direcao, type Entrada } from "./bombas.ts";
import { criarRuido } from "./ruido.ts";

export type ModoKart = "gp" | "baloes";
export type PistaKart = "verde" | "deserto" | "neon" | "praia" | "neve" | "vulcao" | "doces" | "espaco";
export const PISTAS_KART_IDS: PistaKart[] = ["verde", "deserto", "neon", "praia", "neve", "vulcao", "doces", "espaco"];
export type ItemKart = "turbo" | "turboTriplo" | "missil" | "bomba" | "oleo" | "caixaFalsa" | "escudo" | "raio" | "fantasma";
export const ITENS_KART: readonly ItemKart[] = ["turbo", "turboTriplo", "missil", "bomba", "oleo", "caixaFalsa", "escudo", "raio", "fantasma"];

/**
 * Desempenho de cada kart (escolhido na garagem): velocidade máxima, aceleração e curva. Ninguém é o melhor em tudo;
 * a soma fica parecida, e a diferença espalha o pelotão em vez de todos andarem colados.
 */
export const DESEMPENHO_KART = {
  classico: { velocidade: 1.0, aceleracao: 1.0, curva: 1.0 },
  foguete: { velocidade: 1.07, aceleracao: 0.88, curva: 0.93 },
  fera: { velocidade: 0.97, aceleracao: 1.12, curva: 0.92 },
  raio: { velocidade: 0.98, aceleracao: 0.95, curva: 1.12 },
  bolha: { velocidade: 0.94, aceleracao: 1.18, curva: 1.02 },
} as const;
export type ModeloKartId = keyof typeof DESEMPENHO_KART;

export const VOLTAS = 3;
export const LARGURA_PISTA = 9;
export const RAIO_ARENA = 28;
export const VEL_MAX = 0.32;
export const BALOES = 3;
export const TEMPO_ARENA = 180 * 60;
export const TEMPO_SOLO_ARENA = 90 * 60;
export const ALVOS_SOLO = 10;
const RAIO_KART = 0.9;
const NIVEIS_DRIFT = [0, 40, 90, 150];
const TURBO_DO_NIVEL = [0, 30, 55, 80];
const PONTOS_POSICAO = [10, 8, 6, 5, 4, 3, 2, 1];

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
const noTrecho = (n: number, i: number, ini: number, fim: number) => ((i - ini + n) % n) < fim - ini;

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

export interface Kart {
  id: number;
  bot: Dificuldade | null;
  x: number; z: number; ang: number; vel: number;
  drift: -1 | 0 | 1; carga: number;
  turboAte: number; giroAte: number; escudoAte: number; invulAte: number;
  item: ItemKart | null; usarAnterior: boolean;
  /** Cargas restantes do turbo triplo; fantasma e encolhido (raio) até qual passo. */
  cargas: number; fantasmaAte: number; encolhidoAte: number;
  idx: number; volta: number; meio: boolean;
  posicao: number | null; tempo: number | null;
  baloes: number; fora: boolean; estouros: number;
  /** Altura e velocidade vertical (Grande Prêmio): no ar, manobra; no fosso, cai. */
  y: number; vy: number; noAr: boolean; truque: boolean; aAnterior: boolean;
  caiuAte: number;
  /** Progresso no looping (0 a 1); -1 fora dele. */
  trilho: number;
  /** Memória do bot (volante suave, faixa, item guardado, erro em curso). */
  ia?: IaKart;
  /** Kart escolhido na garagem (desempenho). */
  modelo?: ModeloKartId;
}
export interface IaKart { volante: number; faixa: number; itemDesde: number; usarItemEm: number; erroAte: number; errando: number; driftando: boolean; ritmo: number }
export interface Caixa { x: number; z: number; voltaEm: number }
export interface Missil { x: number; z: number; ang: number; dono: number; vida: number }
export interface Oleo { x: number; z: number; ate: number; dono: number }
/** Bomba arremessada: voa em arco, quica no chão e explode depois do pavio (ou na hora, se acertar alguém). */
export interface Bomba { x: number; z: number; y: number; vx: number; vz: number; vy: number; dono: number; pavio: number }
/** Caixa falsa largada para trás: parece caixa de item, mas faz rodar. */
export interface CaixaFalsa { x: number; z: number; ate: number; dono: number }

export type EventoKart =
  | { tipo: "volta"; jogador: number; volta: number }
  | { tipo: "chegou"; jogador: number; posicao: number }
  | { tipo: "caixa"; jogador: number; item: ItemKart }
  | { tipo: "usou"; jogador: number; item: ItemKart }
  | { tipo: "turbo"; jogador: number; nivel: number }
  | { tipo: "giro"; jogador: number; x: number; z: number }
  | { tipo: "escudo"; jogador: number }
  | { tipo: "balao"; jogador: number; restam: number; x: number; z: number }
  | { tipo: "fora"; jogador: number }
  | { tipo: "alvo"; x: number; z: number }
  | { tipo: "batida"; x: number; z: number }
  | { tipo: "faixa"; jogador: number }
  | { tipo: "salto"; jogador: number }
  | { tipo: "truque"; jogador: number }
  | { tipo: "pouso"; jogador: number; truque: boolean }
  | { tipo: "caiu"; jogador: number; x: number; z: number }
  | { tipo: "looping"; jogador: number }
  | { tipo: "explosao"; x: number; z: number; y: number }
  | { tipo: "raio"; jogador: number }
  | { tipo: "falsa"; jogador: number; x: number; z: number }
  | { tipo: "fim" };

export interface EstadoKart {
  modo: ModoKart;
  pista: PistaKart;
  karts: Kart[];
  caixas: Caixa[];
  misseis: Missil[];
  oleos: Oleo[];
  bombas: Bomba[];
  falsas: CaixaFalsa[];
  alvos: Ponto[];
  chegados: number;
  fimEm: number | null;
  meta: number;
  passo: number;
  sorteio: () => number;
  eventos: EventoKart[];
  terminado: boolean;
  vencedor: number | null;
}

const dist = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.z - b.z);
const angulo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const cache = new Map<PistaKart, Pista>();
export const pistaDe = (p: PistaKart) => { let t = cache.get(p); if (!t) { t = montarPista(p); cache.set(p, t); } return t; };

/** Troca o kart de um piloto (garagem, antes da largada). */
export function escolherModeloKart(e: EstadoKart, jogador: number, modelo: string) {
  const k = e.karts[jogador];
  if (k && modelo in DESEMPENHO_KART) k.modelo = modelo as ModeloKartId;
}
const desempenho = (k: Kart) => DESEMPENHO_KART[k.modelo ?? "classico"];

export function novaPartidaKart(o: { modo: ModoKart; pista: PistaKart; semente: number; jogadores: { bot: Dificuldade | null }[] }): EstadoKart {
  const sorteio = rng(o.semente);
  const n = o.jogadores.length;
  const P = pistaDe(o.pista);
  const N = P.pontos.length;
  const karts: Kart[] = o.jogadores.map((j, i) => {
    let x: number, z: number, ang: number, idx: number;
    if (o.modo === "gp") {
      // Grid de largada atrás da linha, em duas colunas.
      idx = (N - 3 - Math.floor(i / 2) * 3 + N) % N;
      const p = P.pontos[idx], t = P.tangentes[idx], lado = i % 2 ? 1.8 : -1.8;
      x = p.x - Math.sin(t) * lado; z = p.z + Math.cos(t) * lado; ang = t;
    } else {
      const a = (i / n) * Math.PI * 2;
      x = Math.cos(a) * RAIO_ARENA * 0.7; z = Math.sin(a) * RAIO_ARENA * 0.7; ang = a + Math.PI; idx = 0;
    }
    return {
      id: i, bot: j.bot, x, z, ang, vel: 0, drift: 0, carga: 0, turboAte: 0, giroAte: 0, escudoAte: 0, invulAte: 0,
      item: null, usarAnterior: false, cargas: 0, fantasmaAte: 0, encolhidoAte: 0, idx, volta: 0, meio: false, posicao: null, tempo: null, baloes: BALOES, fora: false, estouros: 0,
      y: o.modo === "gp" ? P.alturas[idx] : 0, vy: 0, noAr: false, truque: false, aAnterior: false, caiuAte: 0, trilho: -1,
    };
  });
  const caixas: Caixa[] = [];
  if (o.modo === "gp") {
    for (const f of [0.22, 0.55, 0.82]) {
      const k = Math.floor(f * N), p = P.pontos[k], t = P.tangentes[k];
      for (const lado of [-2.7, -0.9, 0.9, 2.7]) caixas.push({ x: p.x - Math.sin(t) * lado, z: p.z + Math.cos(t) * lado, voltaEm: 0 });
    }
  } else {
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.4; caixas.push({ x: Math.cos(a) * 14, z: Math.sin(a) * 14, voltaEm: 0 }); }
  }
  const alvos: Ponto[] = [];
  if (o.modo === "baloes" && n === 1) {
    for (let k = 0; k < ALVOS_SOLO; k++) { const a = sorteio() * Math.PI * 2, r = 6 + sorteio() * (RAIO_ARENA - 9); alvos.push({ x: Math.cos(a) * r, z: Math.sin(a) * r }); }
  }
  // Meta do contra-relógio: 3 voltas a 82% da velocidade máxima.
  const meta = o.modo === "gp" ? Math.round((VOLTAS * P.comprimento) / (VEL_MAX * 0.82)) : n === 1 ? TEMPO_SOLO_ARENA : TEMPO_ARENA;
  return { modo: o.modo, pista: o.pista, karts, caixas, misseis: [], oleos: [], bombas: [], falsas: [], alvos, chegados: 0, fimEm: null, meta, passo: 0, sorteio, eventos: [], terminado: false, vencedor: null };
}

/** Progresso na corrida (voltas completas mais o trecho), para a ordem e para o míssil achar quem está à frente. */
export const progresso = (e: EstadoKart, k: Kart) => k.volta * pistaDe(e.pista).pontos.length + k.idx;

/** Posição atual de cada kart (1 = primeiro): quem chegou pela ordem de chegada, o resto pelo progresso. */
export function classificacao(e: EstadoKart): number[] {
  const ordem = e.karts.slice().sort((a, b) => {
    if (a.posicao !== null || b.posicao !== null) return (a.posicao ?? 99) - (b.posicao ?? 99);
    if (e.modo === "baloes") return b.baloes - a.baloes || b.estouros - a.estouros;
    return progresso(e, b) - progresso(e, a);
  });
  const pos = e.karts.map(() => 0);
  ordem.forEach((k, i) => { pos[k.id] = i + 1; });
  return pos;
}

/** Distância à linha central da pista (para saber se está na grama). */
function atualizarIndice(e: EstadoKart, k: Kart): number {
  const P = pistaDe(e.pista), N = P.pontos.length;
  let melhor = k.idx, md = Infinity;
  for (let d = -12; d <= 12; d++) {
    const i = (k.idx + d + N) % N, dd = dist(k, P.pontos[i]);
    if (dd < md) { md = dd; melhor = i; }
  }
  // Muito longe do trecho esperado (ex.: reposicionado): procura na pista inteira.
  if (md > LARGURA_PISTA * 2) for (let i = 0; i < N; i++) { const dd = dist(k, P.pontos[i]); if (dd < md) { md = dd; melhor = i; } }
  const antes = k.idx;
  k.idx = melhor;
  if (melhor > N * 0.4 && melhor < N * 0.6) k.meio = true;
  // Cruzou a linha (índice voltou do fim para o começo) depois de passar pela metade: conta a volta.
  if (antes > N * 0.85 && melhor < N * 0.15 && k.meio) {
    k.volta++; k.meio = false;
    e.eventos.push({ tipo: "volta", jogador: k.id, volta: k.volta });
    if (k.volta >= VOLTAS && k.posicao === null) {
      k.posicao = ++e.chegados; k.tempo = e.passo;
      e.eventos.push({ tipo: "chegou", jogador: k.id, posicao: k.posicao });
      if (e.fimEm === null) e.fimEm = e.passo + 15 * 60;
    }
  } else if (antes < N * 0.15 && melhor > N * 0.85 && k.volta > 0 && !k.meio) {
    k.volta--; k.meio = true;
  }
  return md;
}

/**
 * Peso de cada poder conforme a posição (f = 0 na frente, 1 no fim): quem lidera tira defesa e armadilha; quem está
 * atrás tira turbo, fantasma e raio para voltar à briga.
 */
const PESO_ITEM: Record<ItemKart, (f: number) => number> = {
  turbo: f => 0.04 + 0.22 * f,
  turboTriplo: f => Math.max(0, f - 0.35) * 0.5,
  missil: f => 0.1 + 0.16 * f,
  bomba: f => 0.12 + 0.06 * f,
  oleo: f => 0.22 - 0.16 * f,
  caixaFalsa: f => 0.2 - 0.16 * f,
  escudo: f => 0.26 - 0.18 * f,
  raio: f => Math.max(0, f - 0.65) * 0.25,
  fantasma: f => Math.max(0, f - 0.25) * 0.18,
};
const ITENS_ARENA: readonly ItemKart[] = ["missil", "bomba", "escudo", "oleo", "caixaFalsa", "fantasma", "turbo"];

function sortearItem(e: EstadoKart, k: Kart): ItemKart {
  const lista = e.modo === "baloes" ? ITENS_ARENA : ITENS_KART;
  const pos = classificacao(e)[k.id], f = e.karts.length > 1 ? (pos - 1) / (e.karts.length - 1) : 0.5;
  const pesos = lista.map(it => (e.modo === "baloes" ? 1 : PESO_ITEM[it](f)));
  let r = e.sorteio() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}

/** Atingido (míssil, óleo ou batida no turbo): o escudo segura; sem escudo, roda e, na arena, perde um balão. */
function atingir(e: EstadoKart, k: Kart, giro: number) {
  if (k.fora || e.passo < k.invulAte || e.passo < k.fantasmaAte || k.trilho >= 0 || k.caiuAte > 0) return;
  if (e.passo < k.escudoAte) { k.escudoAte = 0; k.invulAte = e.passo + 30; e.eventos.push({ tipo: "escudo", jogador: k.id }); return; }
  k.giroAte = e.passo + giro; k.vel = 0; k.drift = 0; k.carga = 0; k.invulAte = e.passo + (e.modo === "baloes" ? 150 : 90);
  e.eventos.push({ tipo: "giro", jogador: k.id, x: k.x, z: k.z });
  if (e.modo === "baloes") {
    k.baloes--;
    e.eventos.push({ tipo: "balao", jogador: k.id, restam: k.baloes, x: k.x, z: k.z });
    if (k.baloes <= 0) { k.fora = true; e.eventos.push({ tipo: "fora", jogador: k.id }); }
  }
}

function usarItem(e: EstadoKart, k: Kart) {
  const it = k.item;
  if (!it) return;
  e.eventos.push({ tipo: "usou", jogador: k.id, item: it });
  if (it === "turboTriplo") {
    // Três cargas: cada B gasta uma.
    if (k.cargas <= 0) k.cargas = 3;
    k.cargas--;
    k.turboAte = e.passo + 60;
    if (k.cargas > 0) return;
  }
  k.item = null;
  const atrasX = k.x - Math.cos(k.ang) * 2.4, atrasZ = k.z - Math.sin(k.ang) * 2.4;
  if (it === "turbo") k.turboAte = e.passo + 75;
  else if (it === "escudo") k.escudoAte = e.passo + 8 * 60;
  else if (it === "oleo") e.oleos.push({ x: atrasX, z: atrasZ, ate: e.passo + 20 * 60, dono: k.id });
  else if (it === "caixaFalsa") { e.falsas.push({ x: atrasX, z: atrasZ, ate: e.passo + 25 * 60, dono: k.id }); e.eventos.push({ tipo: "falsa", jogador: k.id, x: atrasX, z: atrasZ }); }
  else if (it === "fantasma") k.fantasmaAte = e.passo + 4.5 * 60;
  else if (it === "bomba") {
    const v = Math.max(k.vel, 0.2) + 0.5;
    e.bombas.push({ x: k.x + Math.cos(k.ang) * 1.4, z: k.z + Math.sin(k.ang) * 1.4, y: k.y + 1, vx: Math.cos(k.ang) * v, vz: Math.sin(k.ang) * v, vy: 0.22, dono: k.id, pavio: -1 });
  } else if (it === "raio") {
    e.eventos.push({ tipo: "raio", jogador: k.id });
    for (const o of e.karts) {
      if (o.id === k.id || o.fora || o.posicao !== null || e.passo < o.fantasmaAte) continue;
      if (e.passo < o.escudoAte) { o.escudoAte = 0; e.eventos.push({ tipo: "escudo", jogador: o.id }); continue; }
      o.encolhidoAte = e.passo + 3 * 60;
      atingir(e, o, 35);
    }
  } else if (it === "missil") e.misseis.push({ x: k.x + Math.cos(k.ang) * 1.4, z: k.z + Math.sin(k.ang) * 1.4, ang: k.ang, dono: k.id, vida: 360 });
}

/** Raio da explosão da bomba. */
export const RAIO_EXPLOSAO = 4.5;
function explodir(e: EstadoKart, b: Bomba) {
  e.eventos.push({ tipo: "explosao", x: b.x, z: b.z, y: b.y });
  for (const k of e.karts) if (!k.fora && dist(k, b) < RAIO_EXPLOSAO && Math.abs(k.y - b.y) < 3) atingir(e, k, 70);
}

/** Altura do chão sob um ponto qualquer (bombas e itens largados). */
function chaoDoPonto(e: EstadoKart, x: number, z: number) {
  if (e.modo !== "gp") return 0;
  const P = pistaDe(e.pista);
  let melhor = 0, md = Infinity;
  for (let i = 0; i < P.pontos.length; i += 2) { const d = (P.pontos[i].x - x) ** 2 + (P.pontos[i].z - z) ** 2; if (d < md) { md = d; melhor = i; } }
  return chaoEm(P, melhor, x, z);
}

/** O míssil persegue: na corrida, o kart logo à frente de quem atirou; na arena, o mais perto. */
/** O míssil acompanha o chão da pista. */
export function alturaMissil(e: EstadoKart, m: Missil) {
  if (e.modo !== "gp") return 0;
  const P = pistaDe(e.pista);
  let melhor = 0, md = Infinity;
  for (let i = 0; i < P.pontos.length; i += 2) { const d = dist(m, P.pontos[i]); if (d < md) { md = d; melhor = i; } }
  return Math.max(0, P.alturas[melhor]);
}

function alvoDoMissil(e: EstadoKart, m: Missil): Kart | null {
  const dono = e.karts[m.dono];
  const vivos = e.karts.filter(k => k.id !== m.dono && !k.fora && k.posicao === null);
  if (!vivos.length) return null;
  if (e.modo === "baloes") return vivos.reduce((a, b) => (dist(m, a) < dist(m, b) ? a : b));
  const meu = progresso(e, dono);
  const frente = vivos.filter(k => progresso(e, k) > meu).sort((a, b) => progresso(e, a) - progresso(e, b))[0];
  return frente ?? vivos.reduce((a, b) => (dist(m, a) < dist(m, b) ? a : b));
}

// ---------------------------------------------------------------- bots

const ERRO_BOT: Record<Dificuldade, number> = { facil: 0.35, medio: 0.15, dificil: 0.04 };

/**
 * Jeito de cada bot (fixo pela vaga e pelo nível): habilidade (traçado e reflexo), ousadia (drift, ultrapassagem,
 * freio) e ritmo. Os desvios vêm de ruído contínuo (FastNoiseLite): o bot "passeia" na pista como alguém dirigindo,
 * erra de vez em quando, abre por fora para ultrapassar e demora um pouco para usar o item.
 */
const BASE_NIVEL: Record<Dificuldade, { hab: number; reacao: number; erro: number; ritmo: number }> = {
  facil: { hab: 0.35, reacao: 0.16, erro: 1 / 700, ritmo: 0.9 },
  medio: { hab: 0.65, reacao: 0.24, erro: 1 / 1600, ritmo: 0.96 },
  dificil: { hab: 0.9, reacao: 0.34, erro: 1 / 4500, ritmo: 1.0 },
};
const ruidoBots = criarRuido(4242, 0.012, 2);
const fracao = (x: number) => x - Math.floor(x);
function jeitoDo(k: Kart) {
  const b = BASE_NIVEL[k.bot ?? "medio"], h = fracao(Math.sin((k.id + 1) * 91.7) * 43758.5453);
  return { hab: Math.min(1, b.hab + (h - 0.5) * 0.2), ousadia: fracao(h * 7.13), reacao: b.reacao * (0.8 + h * 0.4), erro: b.erro, ritmo: b.ritmo + (h - 0.5) * 0.04 };
}

function iaDe(k: Kart): IaKart {
  return (k.ia ??= { volante: 0, faixa: 0, itemDesde: -1, usarItemEm: 0, erroAte: 0, errando: 0, driftando: false, ritmo: 1 });
}

/** Quanto a pista vira nos próximos `n` pontos (positivo vira para o lado +n). */
function curvaAFrente(P: Pista, idx: number, de: number, n: number) {
  const N = P.pontos.length;
  let c = 0;
  for (let k = de; k < de + n; k++) c += angulo(P.tangentes[(idx + k + 1) % N] - P.tangentes[(idx + k) % N]);
  return c;
}

function decisaoNaPista(e: EstadoKart, k: Kart): Entrada {
  const P = pistaDe(e.pista), N = P.pontos.length, jeito = jeitoDo(k), ia = iaDe(k);
  const meia = LARGURA_PISTA / 2;
  // Ritmo: o bot dosa a pressa pelo que vê (um pouco mais lento se abriu muita vantagem sobre as pessoas, mais
  // ligeiro se ficou para trás), como faz quem disputa de verdade.
  const pessoas = e.karts.filter(o => !o.bot);
  let ajuste = 0;
  if (pessoas.length) {
    const melhor = Math.max(...pessoas.map(o => progresso(e, o))), dif = progresso(e, k) - melhor;
    ajuste = dif > N * 0.12 ? -0.05 : dif < -N * 0.12 ? 0.04 : 0;
  }
  ia.ritmo = jeito.ritmo + ajuste;
  // Traçado: mira um ponto à frente, entra por dentro da curva (mais quem tem mais habilidade) e passeia na faixa.
  const olhar = Math.round(6 + (k.vel / VEL_MAX) * 6);
  const curva = curvaAFrente(P, k.idx, 2, 18);
  const apex = Math.sign(curva) * Math.min(3, Math.abs(curva) * 3.2) * jeito.hab;
  const passeio = ruidoBots(e.passo, k.id * 97) * (2.2 - jeito.hab * 1.4);
  // Ultrapassagem: alguém logo à frente na mesma faixa? Abre para o lado com mais espaço.
  const frente = e.karts.find(o => o.id !== k.id && !o.fora && o.trilho < 0 && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 9);
  let faixaAlvo = 0;
  if (frente) {
    const p = P.pontos[frente.idx], t = P.tangentes[frente.idx];
    const lateral = -(frente.x - p.x) * Math.sin(t) + (frente.z - p.z) * Math.cos(t);
    faixaAlvo = (lateral > 0 ? -1 : 1) * (2 + jeito.ousadia * 1.5);
  }
  ia.faixa += (faixaAlvo - ia.faixa) * 0.04;
  // Erro de vez em quando: abre a curva ou passa reto por um instante.
  if (e.passo >= ia.erroAte && e.sorteio() < jeito.erro) { ia.erroAte = e.passo + 40 + Math.floor(e.sorteio() * 50); ia.errando = e.sorteio() < 0.5 ? -1 : 1; }
  const erro = e.passo < ia.erroAte ? ia.errando * 3.5 : 0;
  // Chegando no looping, na rampa do fosso ou num trampolim: alinha no meio e vai com tudo (sem freio, erro ou drift).
  const ate = (alvoIdx: number) => ((alvoIdx - k.idx + N) % N);
  const preparando = [P.looping?.ini, P.rampa?.ini, ...P.trampolins.map(t => t.ini)].some(x => x !== undefined && ate(x) < 45);
  if (preparando) { ia.erroAte = Math.min(ia.erroAte, e.passo); ia.faixa *= 0.9; }
  let lateral = preparando ? passeio * 0.2 : Math.max(-meia + 0.8, Math.min(meia - 0.8, apex + passeio + ia.faixa + erro));
  // Desvio das armadilhas à frente: quem tem mais habilidade enxerga antes e desvia melhor.
  const visao = 10 + Math.round(jeito.hab * 20);
  for (const a of P.armadilhas) {
    const idxA = a.tipo === "poca" ? a.ini : a.idx, falta = ate(idxA);
    const dentro = a.tipo === "poca" && noTrecho(N, k.idx, a.ini, a.fim);
    if (!dentro && (falta > visao || falta < 1)) continue;
    if (a.tipo === "poca" && a.efeito === "gelo") continue;
    const centro = a.tipo === "poca" ? a.lado : a.tipo === "geiser" ? a.lado : lateralMovel(a, e.passo + Math.round(falta / Math.max(0.1, k.vel)));
    const folga = (a.tipo === "poca" ? a.meia : a.tipo === "geiser" ? 1.8 : a.raio) + 1.6;
    if (a.tipo === "geiser" && estadoGeiser(a, e.passo + Math.round(falta / Math.max(0.1, k.vel))) === 0) continue;
    if (Math.abs(lateral - centro) >= folga) continue;
    const ir = centro > 0 ? centro - folga : centro + folga;
    const outro = centro > 0 ? centro + folga : centro - folga;
    const destino = Math.abs(ir) <= meia - 0.8 ? ir : outro;
    lateral += (Math.max(-meia + 0.8, Math.min(meia - 0.8, destino)) - lateral) * (0.35 + 0.6 * jeito.hab);
  }
  const pi = (k.idx + olhar) % N, alvoP = P.pontos[pi], ta = P.tangentes[pi];
  const alvo = { x: alvoP.x - Math.sin(ta) * lateral, z: alvoP.z + Math.cos(ta) * lateral };
  const dif = angulo(Math.atan2(alvo.z - k.z, alvo.x - k.x) - k.ang);
  // Volante analógico com tempo de reação: gira aos poucos, nada de pulsos esquerda-direita.
  const quer = Math.max(-1, Math.min(1, dif * 2.6));
  ia.volante += (quer - ia.volante) * jeito.reacao;
  // Freio curto antes de curva fechada, para quem é mais cauteloso.
  const fechada = Math.abs(curvaAFrente(P, k.idx, 4, 14));
  const freia = !preparando && !k.noAr && fechada > 1.15 && k.vel > VEL_MAX * 0.92 && jeito.ousadia < 0.45 && e.passo >= ia.erroAte;
  // Drift nas curvas longas (o fácil quase não usa); solta quando a curva abre.
  if (!ia.driftando && !preparando && k.bot !== "facil" && fechada > 0.75 - jeito.ousadia * 0.2 && k.vel > VEL_MAX * 0.72 && Math.abs(ia.volante) > 0.35) ia.driftando = true;
  if (ia.driftando && (preparando || fechada < 0.3 || k.noAr || k.vel < VEL_MAX * 0.5)) ia.driftando = false;
  // Manobra no salto: um toque de A no ar (mais certeiro quem tem mais habilidade).
  const truque = k.noAr && !k.truque && !k.aAnterior && k.vy < 0.12 && ruidoBots(e.passo * 3, k.id * 31) < jeito.hab - 0.3;
  // Item: espera um pouco (como quem olha o retrovisor) e usa na hora certa.
  let b = false;
  if (!k.item) ia.itemDesde = -1;
  else {
    if (ia.itemDesde < 0) { ia.itemDesde = e.passo; ia.usarItemEm = e.passo + 30 + Math.floor(e.sorteio() * 150); }
    if (e.passo >= ia.usarItemEm) {
      const atras = e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, k) - progresso(e, o) > 0 && progresso(e, k) - progresso(e, o) < 10);
      const misselVindo = e.misseis.some(m => m.dono !== k.id && dist(m, k) < 14);
      const perto = e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 25);
      if (k.item === "turbo") b = fechada < 0.4;
      else if (k.item === "turboTriplo") b = fechada < 0.4 && e.passo >= k.turboAte && e.passo % 10 < 5;
      else if (k.item === "escudo") b = misselVindo || e.passo - ia.itemDesde > 900;
      else if (k.item === "oleo" || k.item === "caixaFalsa") b = atras || e.passo - ia.itemDesde > 900;
      else if (k.item === "fantasma") b = misselVindo || fechada < 0.3;
      else if (k.item === "raio") b = true;
      else if (k.item === "bomba") b = perto || e.passo - ia.itemDesde > 700;
      else b = !!frente || e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 40) || e.passo - ia.itemDesde > 600;
    }
  }
  const v = ia.volante;
  const direcao: Direcao | null = freia ? "baixo" : v > 0.15 ? "direita" : v < -0.15 ? "esquerda" : null;
  return { direcao, eixoX: v, a: ia.driftando || truque, b };
}

export function decisaoDoBot(e: EstadoKart, k: Kart): Entrada {
  if (e.modo === "gp") return decisaoNaPista(e, k);
  const nivel = k.bot ?? "medio";
  let alvo: Ponto;
  if (e.alvos.length) {
    alvo = e.alvos.reduce((a, b) => (dist(k, a) < dist(k, b) ? a : b));
  } else {
    const outros = e.karts.filter(o => o.id !== k.id && !o.fora);
    const caixa = e.caixas.filter(c => e.passo >= c.voltaEm).sort((a, b) => dist(k, a) - dist(k, b))[0];
    alvo = !k.item && caixa ? caixa : outros.length ? outros.reduce((a, b) => (dist(k, a) < dist(k, b) ? a : b)) : { x: 0, z: 0 };
  }
  const ia = iaDe(k), jeito = jeitoDo(k);
  const desejado = Math.atan2(alvo.z - k.z, alvo.x - k.x) + ruidoBots(e.passo, k.id * 53) * ERRO_BOT[nivel];
  const dif = angulo(desejado - k.ang);
  ia.volante += (Math.max(-1, Math.min(1, dif * 2.6)) - ia.volante) * jeito.reacao;
  const v = ia.volante;
  const direcao: Direcao | null = v > 0.15 ? "direita" : v < -0.15 ? "esquerda" : null;
  const a = nivel !== "facil" && Math.abs(dif) > 0.35 && k.vel > VEL_MAX * 0.7 && (k.drift !== 0 || Math.abs(dif) > 0.5);
  let b = false;
  if (k.item) {
    if (k.item === "turbo" || k.item === "turboTriplo" || k.item === "escudo" || k.item === "fantasma") b = e.passo % 10 < 5;
    else if (k.item === "bomba") b = e.karts.some(o => o.id !== k.id && !o.fora && dist(o, k) < 14 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) < 0.5);
    else if (k.item === "missil") b = e.karts.some(o => o.id !== k.id && !o.fora && dist(o, k) < 25 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) < 0.6);
    else b = e.karts.some(o => o.id !== k.id && dist(o, k) < 8 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) > 2.4);
    b = b && e.sorteio() < 0.2;
  }
  return { direcao, eixoX: v, a, b };
}

// ---------------------------------------------------------------- passo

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

const cruzou = (antes: number, depois: number, alvo: number) => antes < alvo && depois >= alvo && depois - antes < 10;

function reaparecer(e: EstadoKart, k: Kart) {
  const P = pistaDe(e.pista), n = P.pontos.length, r = P.rampa!;
  const i = (r.ini - 14 + n) % n, p = P.pontos[i];
  Object.assign(k, { x: p.x, z: p.z, ang: P.tangentes[i], idx: i, vel: VEL_MAX * 0.35, y: P.alturas[i], vy: 0, noAr: false, truque: false, caiuAte: 0, drift: 0, carga: 0 });
  k.invulAte = e.passo + 60;
}

/** Looping e queda: devolve true quando o kart está preso a eles neste passo. */
function trechosEspeciais(e: EstadoKart, k: Kart, ent: Entrada) {
  if (k.caiuAte > 0) {
    k.vel = 0; k.vy -= GRAVIDADE * 2; k.y += k.vy;
    if (e.passo >= k.caiuAte) reaparecer(e, k);
    k.usarAnterior = ent.b;
    return true;
  }
  if (k.trilho >= 0) {
    const P = pistaDe(e.pista), L = P.looping!;
    k.vel = Math.max(k.vel, VEL_MAX * 0.95);
    // Um pouco mais lento que a pista, para o giro do looping aparecer.
    k.trilho += (k.vel * 0.62) / (L.raio * Math.PI * 2 + (L.fim - L.ini));
    if (k.trilho >= 1) {
      const p = P.pontos[L.fim];
      Object.assign(k, { x: p.x, z: p.z, ang: P.tangentes[L.fim], idx: L.fim, y: L.base, vy: 0, trilho: -1 });
    } else {
      const q = pontoDoLooping(P, k.trilho);
      k.x = q.x; k.z = q.z; k.y = q.y; k.ang = q.ang;
      k.idx = Math.min(L.fim, L.ini + Math.round(k.trilho * (L.fim - L.ini)));
    }
    if (ent.b && !k.usarAnterior) usarItem(e, k);
    k.usarAnterior = ent.b;
    return true;
  }
  return false;
}

function mover(e: EstadoKart, k: Kart, ent: Entrada) {
  if (k.fora) return;
  if (e.modo === "gp" && trechosEspeciais(e, k, ent)) return;
  const girando = e.passo < k.giroAte;
  const turbo = e.passo < k.turboAte;
  // Bots dirigem com volante analógico (eixoX); pessoas, com as setas.
  const analogico = !!k.bot && ent.eixoX !== undefined;
  const curva = girando ? 0 : analogico ? Math.max(-1, Math.min(1, ent.eixoX!)) : ent.direcao === "esquerda" ? -1 : ent.direcao === "direita" ? 1 : 0;
  const freio = !girando && ent.direcao === "baixo";
  // Drift: segurar A numa curva com velocidade; soltar dispara o turbo do nível alcançado.
  if (!girando && !k.noAr && ent.a && Math.abs(curva) > 0.2 && k.drift === 0 && k.vel > VEL_MAX * 0.6) k.drift = Math.sign(curva) as -1 | 1;
  // Manobra no ar: A na borda, sem drift.
  if (k.noAr && ent.a && !k.aAnterior && k.drift === 0 && !k.truque) { k.truque = true; e.eventos.push({ tipo: "truque", jogador: k.id }); }
  k.aAnterior = ent.a;
  if (k.drift !== 0 && !k.noAr && (!ent.a || girando)) {
    const nivel = NIVEIS_DRIFT.filter(l => k.carga >= l).length - 1;
    if (nivel > 0) { k.turboAte = Math.max(k.turboAte, e.passo + TURBO_DO_NIVEL[nivel]); e.eventos.push({ tipo: "turbo", jogador: k.id, nivel }); }
    k.drift = 0; k.carga = 0;
  }
  let fatorCurva = curva;
  if (k.drift !== 0) { k.carga++; fatorCurva = k.drift * (Math.sign(curva) === k.drift ? 0.9 + 0.45 * Math.abs(curva) : curva === 0 ? 0.9 : 0.45); }
  if (k.noAr) fatorCurva *= 0.35;
  const d = desempenho(k);
  k.ang = angulo(k.ang + fatorCurva * 0.042 * d.curva * (0.35 + 0.65 * Math.min(1, k.vel / VEL_MAX)));
  let alvoVel = VEL_MAX * d.velocidade * (turbo ? 1.5 : 1) * (k.bot && k.ia ? k.ia.ritmo : 1) * (e.passo < k.fantasmaAte ? 1.06 : 1) * (e.passo < k.encolhidoAte ? 0.75 : 1);
  const idxAntes = k.idx;
  let longe = 0;
  if (e.modo === "gp") {
    longe = atualizarIndice(e, k);
    const P = pistaDe(e.pista), n = P.pontos.length;
    if (longe > LARGURA_PISTA / 2 && !turbo && !k.noAr) alvoVel *= 0.55;
    // Subida segura, descida embala.
    const inclinacao = (P.alturas[(k.idx + 2) % n] - P.alturas[(k.idx - 2 + n) % n]) / 4;
    if (!k.noAr) alvoVel *= 1 - Math.max(-0.3, Math.min(0.3, inclinacao)) * 0.6;
    // Armadilhas da pista.
    let escorrega = false;
    if (!k.noAr) for (const a of P.armadilhas) {
      if (a.tipo === "poca") {
        if (!noTrecho(n, k.idx, a.ini, a.fim) || Math.abs(lateralEm(P, k.idx, k.x, k.z) - a.lado) > a.meia + 0.4) continue;
        if (a.efeito === "lama") alvoVel *= turbo ? 0.8 : 0.5;
        else if (a.efeito === "gelo") escorrega = true;
        else atingir(e, k, 45);
      } else if (a.tipo === "movel") {
        if (dist(posicaoMovel(P, a, e.passo), k) < a.raio + RAIO_KART) atingir(e, k, 50);
      } else if (estadoGeiser(a, e.passo) === 2 && Math.abs(((k.idx - a.idx + n + n / 2) % n) - n / 2) < 1.6 && Math.abs(lateralEm(P, a.idx, k.x, k.z) - a.lado) < 1.8) {
        if (e.passo >= k.invulAte && e.passo >= k.fantasmaAte) { k.vy = 0.3; k.noAr = true; }
        atingir(e, k, 40);
      }
    }
    // No gelo, o kart quase não obedece o volante e escorrega na direção em que vinha.
    if (escorrega) { k.ang = angulo(k.ang - fatorCurva * 0.042 * d.curva * 0.65); if (k.drift === 0) k.vel = Math.max(k.vel, Math.min(VEL_MAX, k.vel * 1.01)); }
    // Muro invisível longe da pista: volta para dentro.
    if (longe > LARGURA_PISTA / 2 + 6) { const p = pistaDe(e.pista).pontos[k.idx]; k.x += (p.x - k.x) * 0.08; k.z += (p.z - k.z) * 0.08; k.vel *= 0.9; }
  }
  if (girando) k.vel *= 0.9;
  else if (freio) k.vel = Math.max(0, k.vel - 0.012);
  else if (!k.noAr) k.vel += (alvoVel - k.vel) * (turbo ? 0.08 : 0.025 * d.aceleracao);
  k.x += Math.cos(k.ang) * k.vel;
  k.z += Math.sin(k.ang) * k.vel;
  if (e.modo === "gp") vertical(e, k, idxAntes, longe);
  if (e.modo === "baloes") {
    const r = Math.hypot(k.x, k.z);
    if (r > RAIO_ARENA - RAIO_KART) { k.x *= (RAIO_ARENA - RAIO_KART) / r; k.z *= (RAIO_ARENA - RAIO_KART) / r; k.vel *= 0.5; k.ang = angulo(k.ang + Math.PI * 0.6); }
  }
  // Item: B usa (na borda), caixas e óleo.
  if (ent.b && !k.usarAnterior && !girando) usarItem(e, k);
  k.usarAnterior = ent.b;
  for (const c of e.caixas) {
    if (e.passo < c.voltaEm || dist(c, k) > 1.4) continue;
    c.voltaEm = e.passo + 180;
    if (!k.item) { k.item = sortearItem(e, k); e.eventos.push({ tipo: "caixa", jogador: k.id, item: k.item }); }
  }
  for (const o of e.oleos) if (o.ate > e.passo && dist(o, k) < 1.3) { o.ate = 0; atingir(e, k, 45); }
  for (const f of e.falsas) if (f.ate > e.passo && dist(f, k) < 1.4 && e.passo >= k.fantasmaAte) { f.ate = 0; e.eventos.push({ tipo: "explosao", x: f.x, z: f.z, y: k.y }); atingir(e, k, 55); }
  for (let i = e.alvos.length - 1; i >= 0; i--) {
    if (dist(e.alvos[i], k) < 1.6) { e.eventos.push({ tipo: "alvo", x: e.alvos[i].x, z: e.alvos[i].z }); e.alvos.splice(i, 1); k.estouros++; }
  }
}

/** Altura: segue o chão, salta na rampa (e nas lombadas mais fortes), pousa, cai no fosso; entra no looping e nas faixas. */
function vertical(e: EstadoKart, k: Kart, idxAntes: number, longe: number) {
  const P = pistaDe(e.pista), r = P.rampa, L = P.looping, naPista = longe < LARGURA_PISTA / 2;
  if (L && !k.noAr && naPista && cruzou(idxAntes, k.idx, L.ini)) {
    k.trilho = 0; k.drift = 0; k.carga = 0;
    e.eventos.push({ tipo: "looping", jogador: k.id });
    return;
  }
  for (const f of P.turbos) {
    if (!cruzou(idxAntes, k.idx, f.idx) || k.noAr) continue;
    const p = P.pontos[f.idx], t = P.tangentes[f.idx], lateral = -(k.x - p.x) * Math.sin(t) + (k.z - p.z) * Math.cos(t);
    if (Math.abs(lateral - f.lado) <= f.meia + 0.6) { k.turboAte = Math.max(k.turboAte, e.passo + 55); e.eventos.push({ tipo: "faixa", jogador: k.id }); }
  }
  const chao = chaoEm(P, k.idx, k.x, k.z);
  for (const t of P.trampolins) {
    if (k.noAr || !naPista || !cruzou(idxAntes, k.idx, t.ini)) continue;
    k.vy = t.forca + k.vel * 0.3; k.noAr = true;
    e.eventos.push({ tipo: "salto", jogador: k.id });
  }
  // Na borda da rampa decola quem está no chão ou num pulinho rente (vindo embalado de uma lombada).
  const pulinho = k.noAr && Math.abs(k.vy) < 0.05 && !!r && k.y - P.alturas[r.ini] < 1.2 && cruzou(idxAntes, k.idx, r.ini);
  if (r && (pulinho || !k.noAr) && longe < LARGURA_RAMPA / 2 && (cruzou(idxAntes, k.idx, r.ini) || (!k.noAr && k.idx >= r.ini && k.idx <= r.buraco0))) {
    k.vy = 0.12 + k.vel * 0.55; k.noAr = true;
    e.eventos.push({ tipo: "salto", jogador: k.id });
  }
  if (k.noAr) {
    k.y += k.vy; k.vy -= GRAVIDADE * P.gravidade;
    if (k.y <= chao) {
      k.y = chao; k.vy = 0; k.noAr = false;
      e.eventos.push({ tipo: "pouso", jogador: k.id, truque: k.truque });
      if (k.truque) k.turboAte = Math.max(k.turboAte, e.passo + 45);
      k.truque = false;
    } else if (r && chao < -50 && k.y < r.base - 1.5 && longe < LARGURA_PISTA / 2 + 6) {
      k.caiuAte = e.passo + 80; k.drift = 0; k.carga = 0;
      e.eventos.push({ tipo: "caiu", jogador: k.id, x: k.x, z: k.z });
    }
    return;
  }
  if (chao < -50) {
    // Entrou no fosso sem saltar (devagar ou pela lateral): despenca.
    k.noAr = true; k.vy = 0;
    return;
  }
  // Lombada: o chão some mais rápido do que a gravidade puxa, o kart decola um pouco.
  const queda = k.y - chao;
  if (queda > 0.35 && k.vel > VEL_MAX * 0.8) { k.noAr = true; k.vy = 0; return; }
  k.vy = chao - k.y; k.y = chao;
}

export function passoKart(e: EstadoKart, entradas: Entrada[]) {
  e.eventos = [];
  if (e.terminado) return;
  e.passo++;
  for (const k of e.karts) {
    // Quem já chegou segue andando (o bot dirige por ele), sem contar mais nada.
    const ent = k.bot || k.posicao !== null ? decisaoDoBot(e, k) : entradas[k.id] ?? { direcao: null, a: false, b: false };
    mover(e, k, ent);
  }
  // Batidas entre karts: se afastam; na arena, quem está no turbo estoura um balão de quem levou.
  for (let i = 0; i < e.karts.length; i++) for (let j = i + 1; j < e.karts.length; j++) {
    const a = e.karts[i], b = e.karts[j];
    if (a.fora || b.fora || a.trilho >= 0 || b.trilho >= 0 || a.caiuAte > 0 || b.caiuAte > 0 || Math.abs(a.y - b.y) > 1.5 || e.passo < a.fantasmaAte || e.passo < b.fantasmaAte) continue;
    const d = dist(a, b);
    if (d > 0 && d < RAIO_KART * 2) {
      const f = (RAIO_KART * 2 - d) / 2 / d;
      a.x += (a.x - b.x) * f; a.z += (a.z - b.z) * f; b.x += (b.x - a.x) * f; b.z += (b.z - a.z) * f;
      if (e.passo % 6 === 0) e.eventos.push({ tipo: "batida", x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
      if (e.modo === "baloes") {
        if (e.passo < a.turboAte && e.passo >= b.turboAte) atingir(e, b, 40);
        else if (e.passo < b.turboAte && e.passo >= a.turboAte) atingir(e, a, 40);
      }
    }
  }
  for (const m of e.misseis) {
    const alvo = alvoDoMissil(e, m);
    const giro = e.modo === "baloes" ? 0.05 : 0.09;
    if (alvo) m.ang = m.ang + Math.max(-giro, Math.min(giro, angulo(Math.atan2(alvo.z - m.z, alvo.x - m.x) - m.ang)));
    m.x += Math.cos(m.ang) * 0.62; m.z += Math.sin(m.ang) * 0.62; m.vida--;
    const atingido = e.karts.find(k => k.id !== m.dono && !k.fora && dist(k, m) < 1.3 && Math.abs(k.y - alturaMissil(e, m)) < 2);
    if (atingido) { atingir(e, atingido, 60); m.vida = 0; }
    if (e.modo === "baloes" && Math.hypot(m.x, m.z) > RAIO_ARENA) m.vida = 0;
    for (let i = e.alvos.length - 1; i >= 0 && m.vida > 0; i--) {
      if (dist(e.alvos[i], m) < 1.6) { e.eventos.push({ tipo: "alvo", x: e.alvos[i].x, z: e.alvos[i].z }); e.alvos.splice(i, 1); e.karts[m.dono].estouros++; m.vida = 0; }
    }
  }
  for (const b of e.bombas) {
    if (b.pavio < 0) {
      b.x += b.vx; b.z += b.vz; b.y += b.vy; b.vy -= GRAVIDADE * 1.4;
      const chao = chaoDoPonto(e, b.x, b.z);
      if (b.y <= chao && chao > -50) { b.y = chao; b.vx *= 0.3; b.vz *= 0.3; b.vy = 0; b.pavio = 45; }
      else if (b.y < -20 || (e.modo === "baloes" && Math.hypot(b.x, b.z) > RAIO_ARENA)) b.pavio = 0;
      const acertou = e.karts.some(k => k.id !== b.dono && !k.fora && e.passo >= k.fantasmaAte && dist(k, b) < 1.4 && Math.abs(k.y - b.y) < 1.6);
      if (acertou) b.pavio = 1;
    } else { b.x += b.vx; b.z += b.vz; b.vx *= 0.85; b.vz *= 0.85; }
    if (b.pavio > 0 && --b.pavio === 0) explodir(e, b);
  }
  e.bombas = e.bombas.filter(b => b.pavio !== 0);
  e.misseis = e.misseis.filter(m => m.vida > 0);
  e.oleos = e.oleos.filter(o => o.ate > e.passo);
  e.falsas = e.falsas.filter(f => f.ate > e.passo);
  verificarFim(e);
}

function verificarFim(e: EstadoKart) {
  const humanos = e.karts.filter(k => !k.bot);
  if (e.modo === "gp") {
    const todosChegaram = e.karts.every(k => k.posicao !== null) || (humanos.length > 0 && humanos.every(k => k.posicao !== null));
    if (e.karts.length === 1) { if (e.karts[0].posicao !== null) return terminar(e, e.karts[0].tempo! <= e.meta ? 0 : null); if (e.passo > e.meta * 2) return terminar(e, null); return; }
    if (todosChegaram || (e.fimEm !== null && e.passo >= e.fimEm)) {
      const pos = classificacao(e);
      return terminar(e, pos.indexOf(1));
    }
    return;
  }
  if (e.karts.length === 1) {
    if (e.alvos.length === 0) return terminar(e, 0);
    if (e.passo >= e.meta) return terminar(e, null);
    return;
  }
  const vivos = e.karts.filter(k => !k.fora);
  if (vivos.length <= 1) return terminar(e, vivos.length ? vivos[0].id : null);
  if (e.passo >= e.meta) {
    const max = Math.max(...vivos.map(k => k.baloes));
    const lideres = vivos.filter(k => k.baloes === max);
    terminar(e, lideres.length === 1 ? lideres[0].id : null);
  }
}

function terminar(e: EstadoKart, vencedor: number | null) {
  e.terminado = true;
  e.vencedor = vencedor;
  e.eventos.push({ tipo: "fim" });
}

/** Pontos de cada um no fim: Grande Prêmio pela posição, arena pelos balões e estouros. */
export function pontosKart(e: EstadoKart): number[] {
  if (e.modo === "gp") {
    if (e.karts.length === 1) { const k = e.karts[0]; return [k.tempo !== null ? Math.max(0, 1000 + (e.meta - k.tempo) * 2) : 0]; }
    const pos = classificacao(e);
    return e.karts.map(k => PONTOS_POSICAO[pos[k.id] - 1] ?? 0);
  }
  return e.karts.map(k => k.baloes * 100 + k.estouros * 50);
}
