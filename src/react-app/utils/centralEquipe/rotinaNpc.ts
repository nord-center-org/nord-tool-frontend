import { ESCRITORIO, larguraNpcNoPiso, profundidadeNpc } from "./escritorio.ts";
import { FASES_PASSO_3D, piso3d } from "./passoEscritorio3d.ts";

export const NOMES_NPC = ["rodolfo", "livia-guedes", "helena-cifra", "bento-vilar", "tomas-nogueira", "clara-sampaio"] as const;
export type SlugNpc = typeof NOMES_NPC[number];
type Ponto = Readonly<{ x: number; y: number; atras?: true }>;
type Rota = readonly Ponto[];
type Oclusao = readonly (readonly [number, number])[];
type Estacao = Readonly<{ saida: Rota; colega: SlugNpc; encontro: Rota; alternativa: Rota; oclusao?: Oclusao; fala: string; resposta: string }>;
export type MomentoNpc = "sentado" | "levantando" | "andando" | "olhando" | "falando" | "ouvindo" | "sentando";
export type PoseNpc = Readonly<{ ponto: Ponto; momento: MomentoNpc; verso: boolean; espelhar: boolean; quadro: number; direcao?: number; fase?: number; passada?: number; transicao?: number; fala?: string; resposta?: string }>;
export type AtoNpc = Readonly<{ slug: SlugNpc; pontos: Rota; colega?: SlugNpc; espera: number; fala?: string; resposta?: string }>;
const p = (x: number, y: number, atras = false): Ponto => atras ? { x, y, atras: true } : { x, y };

// Pés nos corredores da arte original; quando atrás de uma mesa, o tampo
// encobre só o NPC em pé, sem recortar a imagem ou apagar os outros avatares.
const ESTACOES: Record<SlugNpc, Estacao> = {
  rodolfo: {
    saida: [p(1047, 970), p(1074, 1026), p(1148, 1005), p(1265, 957)], colega: "clara-sampaio",
    encontro: [p(1340, 918), p(1361, 861)], alternativa: [p(1334, 939), p(1442, 883)],
    fala: "Clara, o que falta nessa tela?", resposta: "Só conferir no celular.",
  },
  "livia-guedes": {
    saida: [p(489, 654, true), p(494, 622, true), p(569, 582, true), p(688, 535, true), p(786, 518)], colega: "helena-cifra",
    encontro: [p(874, 530), p(956, 581), p(922, 651)], alternativa: [p(873, 536), p(946, 528)],
    oclusao: [[360, 677], [469, 610], [469, 595], [559, 546], [568, 574], [598, 557], [600, 606], [738, 529], [886, 591], [887, 720], [728, 761], [602, 854], [366, 790]],
    fala: "Helena, trouxe outra opção de layout.", resposta: "Deixa eu comparar as duas.",
  },
  "helena-cifra": {
    saida: [p(817, 755), p(875, 757), p(906, 684), p(947, 630)], colega: "tomas-nogueira",
    encontro: [p(1051, 620), p(1149, 665)], alternativa: [p(1016, 555), p(957, 540)],
    fala: "Tomás, dá pra testar esse cenário?", resposta: "Dá, vou usar uma base de teste.",
  },
  "bento-vilar": {
    saida: [p(1495, 618, true), p(1535, 584, true), p(1572, 566, true), p(1622, 582, true), p(1677, 620, true), p(1728, 691), p(1701, 754), p(1620, 802)], colega: "clara-sampaio",
    encontro: [p(1519, 831), p(1472, 819)], alternativa: [p(1519, 831), p(1435, 854), p(1340, 892)],
    oclusao: [[1177, 570], [1372, 490], [1700, 610], [1700, 759], [1539, 819], [1361, 740], [1185, 647]],
    fala: "Clara, como ficou a prévia?", resposta: "Olha aqui, dá pra testar na hora.",
  },
  "tomas-nogueira": {
    saida: [p(1220, 722), p(1184, 713), p(1137, 657), p(1085, 626)], colega: "helena-cifra",
    encontro: [p(1015, 624), p(924, 687)], alternativa: [p(1037, 574), p(1086, 552)],
    fala: "Helena, consegui repetir o caso.", resposta: "Ótimo, agora a gente sabe o que testar.",
  },
  "clara-sampaio": {
    saida: [p(1400, 799), p(1437, 826), p(1503, 831), p(1482, 863)], colega: "rodolfo",
    encontro: [p(1350, 918), p(1258, 978)], alternativa: [p(1377, 899), p(1322, 898)],
    fala: "Rodolfo, trouxe o teste no tablet.", resposta: "Mostra como ficou o fluxo.",
  },
};

// Mesas em linha, no esquadro da sala, perto dos lugares da arte: Lívia de frente para a Helena e Tomás de frente
// para a Clara (cada dupla com ~50 cm entre os tampos), Rodolfo na fileira da frente e Bento no fundo. O primeiro
// passo sai reto por trás da cadeira, e a mesa (que segue esse passo) fica alinhada às paredes.
const ESQUADRO: Record<SlugNpc, number> = {
  rodolfo: -90, "livia-guedes": 90, "helena-cifra": -90, "bento-vilar": 0, "tomas-nogueira": 90, "clara-sampaio": -90,
};
const LUGAR: Record<SlugNpc, readonly [number, number]> = {
  "livia-guedes": [-4.47, 2.2], "helena-cifra": [-1.6, 2.2], rodolfo: [2.92, 2.2],
  "tomas-nogueira": [1.06, -1.72], "clara-sampaio": [3.9, -1.72], "bento-vilar": [2.48, -4.5],
};
const noQuadro = (x: number, z: number): Ponto => {
  const lado = (x - z) / Math.SQRT2, fundo = (x + z) / Math.SQRT2;
  return p(Math.round((1024 + 110 * lado) * 10) / 10, Math.round((740 + 59 * fundo) * 10) / 10);
};
function postoNoPiso(slug: SlugNpc) {
  const [x, z] = LUGAR[slug];
  return { x, z };
}
function primeiroPasso(slug: SlugNpc): Ponto {
  const a = postoNoPiso(slug), r = ESQUADRO[slug] * Math.PI / 180;
  return noQuadro(a.x - .75 * Math.sin(r), a.z - .75 * Math.cos(r));
}

export function slugNpc(valor: string): valor is SlugNpc {
  return (NOMES_NPC as readonly string[]).includes(valor);
}

export const nomeArteNpc = (slug: SlugNpc) => `npc-${slug}.webp`;
export const nomeMovimentoNpc = (slug: SlugNpc) => `npc-mov-${slug}.webp`;
export const oclusaoNpc = (slug: SlugNpc) => ESTACOES[slug].oclusao;
const aleatorioLimitado = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(n, .9999)) : .5;

export function montarAtoNpc(slug: SlugNpc, sorte: number, disponiveis: readonly SlugNpc[]): AtoNpc {
  const e = ESTACOES[slug];
  const r = aleatorioLimitado(sorte);
  const conversa = r < .85 && disponiveis.includes(e.colega);
  return { slug, pontos: [chaoDeOrigemNpc(slug), primeiroPasso(slug), ...e.saida.slice(2), ...(conversa ? e.encontro : e.alternativa)], espera: 3000 + Math.round(r * 4300),
    ...(conversa ? { colega: e.colega, fala: e.fala, resposta: e.resposta } : {}) };
}

// Faz uma rodada sem repetir quem acabou de andar. A ordem seguinte varia,
// mas nenhum integrante fica sem o próprio momento na cena.
export function escolherAtorNpc(disponiveis: readonly SlugNpc[], vistos: readonly SlugNpc[], sorte: number) {
  const unicos = Array.from(new Set(disponiveis));
  if (!unicos.length) return null;
  const candidatos = unicos.filter(x => !vistos.includes(x));
  const ultimo = vistos.at(-1);
  const rodada = candidatos.length ? candidatos : unicos.filter(x => x !== ultimo);
  const escolhas = rodada.length ? rodada : unicos;
  return { slug: escolhas[Math.floor(aleatorioLimitado(sorte) * escolhas.length)], reiniciar: candidatos.length === 0 };
}

const CICLO_PASSADA = .58 / .6; // comprimento de um ciclo, em metros de piso
export const QUADROS_PASSADA = FASES_PASSO_3D;
const VELOCIDADE = 75;
const LEVANTAR = 630;
const SENTAR = 570;
const PARADA = 4600;
const conta = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.y - b.y);
const soma = (rota: Rota) => rota.slice(1).reduce((total, b, i) => total + conta(rota[i], b), 0);
const ida = (ato: AtoNpc) => soma(ato.pontos) / VELOCIDADE * 1000;
export const duracaoAtoNpc = (ato: AtoNpc) => ato.espera + LEVANTAR + 2 * ida(ato) + PARADA + SENTAR;

function percurso(rota: Rota, dTotal: number) {
  let resta = Math.max(0, dTotal);
  for (let i = 1; i < rota.length; i++) {
    const a = rota[i - 1], b = rota[i], d = conta(a, b);
    if (resta <= d || i === rota.length - 1) {
      const t = d ? Math.min(1, resta / d) : 1;
      return { ponto: p(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.atras === true && b.atras === true),
        verso: b.y < a.y - 4, espelhar: b.x < a.x };
    }
    resta -= d;
  }
  return { ponto: rota[0], verso: false, espelhar: false };
}

// Acelera e freia de verdade nos primeiros/últimos 12%, sem mexer no
// ritmo das pisadas por queda de fps ou por zoom. A velocidade no meio
// é constante; a derivada nas extremidades é zero (sem tranco).
function distanciaPercorrida(tempo: number, viagem: number, metros: number) {
  const t = Math.max(0, Math.min(1, tempo / viagem));
  const r = .12;
  const entrada = (x: number) => x * x / (2 * r * (1 - r));
  const fracao = t < r ? entrada(t) : t > 1 - r ? 1 - entrada(1 - t) : (t - r / 2) / (1 - r);
  return metros * fracao;
}

function poseEmPercurso(rota: Rota, d: number) {
  const atual = percurso(rota, d);
  // Olha adiante e começa a virar antes de chegar à quina. A posição
  // continua sobre a rota original, sem cortar cantos dos móveis.
  const a = percurso(rota, Math.max(0, d - 6)).ponto;
  const b = percurso(rota, Math.min(soma(rota), d + 14)).ponto;
  return conta(a, b) < .5 ? atual : { ...atual, verso: b.y < a.y - 3.5, espelhar: b.x < a.x, direcao: direcaoNoPiso(a, b) };
}

function direcaoNoPiso(a: Ponto, b: Ponto) {
  const p = piso3d(a.x, a.y), q = piso3d(b.x, b.y);
  return Math.atan2(q.x - p.x, q.z - p.z);
}

function distanciaNoPiso(rota: Rota, d: number) {
  let restante = d, metros = 0;
  for (let i = 1; i < rota.length && restante > 0; i++) {
    const a = rota[i - 1], b = rota[i], pixels = conta(a, b);
    if (!pixels) continue;
    const p = piso3d(a.x, a.y), q = piso3d(b.x, b.y);
    metros += Math.hypot(q.x - p.x, q.z - p.z) * Math.min(1, restante / pixels);
    restante -= pixels;
  }
  return metros;
}

export function poseDoNpc(ato: AtoNpc, relogio: number): PoseNpc {
  const t = Math.max(0, relogio) - ato.espera, viagem = ida(ato);
  if (t < 0 || relogio >= duracaoAtoNpc(ato)) {
    return { ponto: ato.pontos[0], momento: "sentado", verso: false, espelhar: false, quadro: 0 };
  }
  if (t < LEVANTAR) return { ...poseEmPercurso(ato.pontos, 0), momento: "levantando", quadro: 0, transicao: t / LEVANTAR };
  const u = t - LEVANTAR;
  if (u >= viagem && u < viagem + PARADA) {
    const pausa = u - viagem;
    const ponta = ato.pontos.at(-1)!;
    const colega = ato.colega ? ESTACOES[ato.colega].saida[0] : undefined;
    const olha = colega
      ? { verso: colega.y < ponta.y - 4, espelhar: colega.x < ponta.x, direcao: direcaoNoPiso(ponta, colega) }
      : poseEmPercurso(ato.pontos, soma(ato.pontos));
    if (!ato.colega) return { ...olha, ponto: ponta, momento: "olhando", quadro: pausa < 500 ? 0 : 5 };
    return pausa < 2300
      ? { ...olha, ponto: ponta, momento: "falando", quadro: pausa > 300 && pausa < 1700 ? 5 : 0, fala: ato.fala }
      : { ...olha, ponto: ponta, momento: "ouvindo", quadro: 0, resposta: ato.resposta };
  }
  const volta = u >= viagem + PARADA;
  const tempo = volta ? u - viagem - PARADA : u;
  if (volta && tempo >= viagem) return { ...percurso([...ato.pontos].reverse(), soma(ato.pontos)), momento: "sentando", quadro: 0,
    transicao: 1 - Math.min(1, (tempo - viagem) / SENTAR) };
  const d = distanciaPercorrida(tempo, viagem, soma(ato.pontos));
  const rota = volta ? [...ato.pontos].reverse() : ato.pontos;
  const fase = (distanciaNoPiso(rota, d) / CICLO_PASSADA) % 1;
  const passada = Math.max(0, Math.min(1, tempo / 380, (viagem - tempo) / 380));
  return { ...poseEmPercurso(rota, d), momento: "andando", fase, passada,
    quadro: Math.floor(fase * QUADROS_PASSADA) };
}

export function posicaoDoNpc(ponto: Ponto) {
  return {
    left: `${100 * ponto.x / ESCRITORIO.largura}%`,
    top: `${100 * ponto.y / ESCRITORIO.altura}%`,
    width: `${larguraNpcNoPiso(ponto.y)}%`,
    zIndex: profundidadeNpc(ponto.y),
  };
}

const DISTANCIA_SEGURA = 46;
function pontoNaReta(ponto: Ponto, a: Ponto, b: Ponto) {
  const dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy;
  const t = q > 0 ? Math.max(0, Math.min(1, ((ponto.x - a.x) * dx + (ponto.y - a.y) * dy) / q)) : 0;
  return Math.hypot(ponto.x - a.x - t * dx, ponto.y - a.y - t * dy);
}

function separacaoTrechos(a: Ponto, b: Ponto, c: Ponto, d: Ponto) {
  const orientacao = (o: Ponto, x: Ponto, y: Ponto) => (x.x - o.x) * (y.y - o.y) - (x.y - o.y) * (y.x - o.x);
  if (orientacao(a, b, c) * orientacao(a, b, d) < 0 && orientacao(c, d, a) * orientacao(c, d, b) < 0) return 0;
  return Math.min(pontoNaReta(a, c, d), pontoNaReta(b, c, d), pontoNaReta(c, a, b), pontoNaReta(d, a, b));
}

/** Reservas são entre vizinhos ou cruzamentos; não existe um limite global. */
export function atosCompativeis(a: AtoNpc, b: AtoNpc) {
  if (a.slug === b.slug || a.colega === b.slug || a.slug === b.colega || (a.colega && a.colega === b.colega)) return false;
  return a.pontos.slice(1).every((fim, i) => b.pontos.slice(1)
    .every((outroFim, j) => separacaoTrechos(a.pontos[i], fim, b.pontos[j], outroFim) >= DISTANCIA_SEGURA));
}

export type AtoEmCena = Readonly<{ ato: AtoNpc; tempo: number }>;
export type PalcoNpc = Readonly<{
  relogio: number; ativos: readonly AtoEmCena[]; prontos: Readonly<Partial<Record<SlugNpc, number>>>;
}>;
export const criarPalcoNpc = (): PalcoNpc => ({ relogio: 0, ativos: [], prontos: {} });

export function avancarPalcoNpc(palco: PalcoNpc, disponiveis: readonly SlugNpc[], delta: number, sortear: () => number = Math.random): PalcoNpc {
  const passo = Math.max(0, Math.min(100, delta));
  const relogio = palco.relogio + passo;
  const prontos = { ...palco.prontos };
  const ativos: AtoEmCena[] = [];
  for (const atual of palco.ativos) {
    if (!disponiveis.includes(atual.ato.slug)) continue;
    if (atual.tempo + passo >= duracaoAtoNpc(atual.ato)) {
      prontos[atual.ato.slug] = relogio + 2400 + aleatorioLimitado(sortear()) * 4300;
    } else ativos.push({ ato: atual.ato, tempo: atual.tempo + passo });
  }
  for (const [i, slug] of disponiveis.entries()) prontos[slug] ??= 650 + i * 725;
  const aptos = disponiveis.filter(slug => (prontos[slug] ?? Infinity) <= relogio
    && !ativos.some(x => x.ato.slug === slug || x.ato.colega === slug))
    .sort((a, b) => (prontos[a] ?? 0) - (prontos[b] ?? 0));
  for (const slug of aptos) {
    const candidatos = [montarAtoNpc(slug, sortear(), disponiveis), montarAtoNpc(slug, .95, disponiveis)];
    const escolhido = candidatos.find(novo => ativos.every(x => atosCompativeis(x.ato, novo)));
    if (escolhido) ativos.push({ ato: { ...escolhido, espera: 0 }, tempo: 0 });
  }
  return { relogio, ativos, prontos };
}

/** Dá a mesma referência de chão para sentar, levantar e dar o primeiro passo. */
function chaoDeOrigemNpc(slug: SlugNpc): Ponto {
  const a = postoNoPiso(slug);
  return noQuadro(a.x, a.z);
}
