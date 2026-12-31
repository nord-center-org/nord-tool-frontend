import { rng, type Dificuldade } from "./bombas.ts";
import { pistaDe, LARGURA_PISTA, dist, type PistaKart, type Ponto } from "./kartNatalPistas.ts";
export type ModoKart = "gp" | "baloes";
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
export const RAIO_ARENA = 28;
export const VEL_MAX = 0.32;
export const BALOES = 3;
export const TEMPO_ARENA = 180 * 60;
export const TEMPO_SOLO_ARENA = 90 * 60;
export const ALVOS_SOLO = 10;
export const RAIO_KART = 0.9;
export const NIVEIS_DRIFT = [0, 40, 90, 150];
export const TURBO_DO_NIVEL = [0, 30, 55, 80];
export const PONTOS_POSICAO = [10, 8, 6, 5, 4, 3, 2, 1];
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

/** Troca o kart de um piloto (garagem, antes da largada). */
export function escolherModeloKart(e: EstadoKart, jogador: number, modelo: string) {
  const k = e.karts[jogador];
  if (k && modeloValido(modelo)) k.modelo = modelo;
}
const modeloValido = (modelo: unknown): modelo is ModeloKartId => typeof modelo === "string" && Object.hasOwn(DESEMPENHO_KART, modelo);
export const desempenho = (k: Kart) => DESEMPENHO_KART[modeloValido(k.modelo) ? k.modelo : "classico"];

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
export function atualizarIndice(e: EstadoKart, k: Kart): number {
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
