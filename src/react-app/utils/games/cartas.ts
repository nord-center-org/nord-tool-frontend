/**
 * Four Colors: regras puras do jogo de descarte por cor ou número (60 passos por segundo), de 2 a 8 na mesa.
 *
 * - Baralho de 108: 4 cores com um 0, dois de cada 1–9, dois Pular, dois Inverter e dois +2; mais 4 Coringas e 4 +4.
 * - Cada um começa com 7 cartas (5 no Rápido). Descarte uma carta da mesma cor, número ou símbolo; o Coringa troca a
 *   cor; o +4 também, e só vale quando você não tem carta da cor da mesa.
 * - Num único turno, descarte vários números iguais se a primeira carta casar com a mesa.
 *   No Caótico, 0 e 7 continuam individuais porque alteram as mãos.
 * - Sem jogada, compre uma; se a comprada servir, pode jogá-la na hora.
 * - Ficou com uma carta? Avise "ÚLTIMA!" (seta para cima) a tempo, ou compra 2.
 * - Pular: o próximo perde a vez. Inverter: muda o sentido (com 2, vale como Pular). +2/+4: o próximo compra e perde a vez.
 * - Empilhamento Caótico: +2 e +4 acumulam (quem não tem +2/+4 compra tudo); o 7 troca a mão com quem tem menos
 *   cartas e o 0 passa todas as mãos no sentido do jogo.
 * - Rápido: 5 cartas e 8 s por vez.
 * - Quem zera a mão assume sua colocação. A rodada segue até classificar todos; o primeiro leva os pontos da rodada.
 * - Sozinho: você contra 1 bot.
 */
import { rng, type Dificuldade, type Direcao, type Entrada } from "./bombas.ts";

export const CORES = ["r", "g", "b", "y"] as const;
export type Cor = (typeof CORES)[number];
export const NOME_COR: Record<Cor, string> = { r: "vermelho", g: "verde", b: "azul", y: "amarelo" };
export type ModoCartas = "classico" | "caotico" | "rapido";
export const AVISO_PASSOS = 120;
const PAUSA_JOGADA = 26;
const INTERVALO_CARTAS_LOTE = 5;
const DAS = 14;
const ARR = 6;

/** Carta como texto: cor (r/g/b/y; w = coringa) + valor (0–9, P = Pular, I = Inverter, +2, C = Coringa, +4). */
export type Carta = string;
export const corDe = (c: Carta) => c[0] as Cor | "w";
export const valorDe = (c: Carta) => c.slice(1);
export const ehCoringa = (c: Carta) => c[0] === "w";
export const ehCompra = (c: Carta) => valorDe(c) === "+2" || valorDe(c) === "+4";

export function baralhoCompleto(): Carta[] {
  const b: Carta[] = [];
  for (const cor of CORES) {
    b.push(`${cor}0`);
    for (const v of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "P", "I", "+2"]) b.push(`${cor}${v}`, `${cor}${v}`);
  }
  for (let i = 0; i < 4; i++) b.push("wC", "w+4");
  return b;
}

export function valorEmPontos(c: Carta): number {
  const v = valorDe(c);
  if (/^\d$/.test(v)) return Number(v);
  return ehCoringa(c) ? 50 : 20;
}

export interface JogadorCartas {
  id: number;
  bot: Dificuldade | null;
  /** Bot que só completa a mesa no modo sozinho (não tem vaga). */
  interno: boolean;
  nome: string;
  mao: Carta[];
  sel: number;
  /** Índices na própria mão, em ordem de escolha para descarte. Privado ao jogador. */
  selecaoLote?: number[];
  /** Avisou "ÚLTIMA!" nesta descida para 1 carta. */
  avisou: boolean;
  /** Prazo para avisar (passo); passou sem avisar = compra 2. */
  avisoAte: number | null;
  /** Bot: se vai esquecer de avisar desta vez. */
  vaiEsquecer: boolean;
  dirAnterior: Direcao | null;
  dirDesde: number;
  aAnterior: boolean;
  bAnterior: boolean;
}

export type EventoCartas =
  | { tipo: "vez"; jogador: number }
  | { tipo: "jogou"; jogador: number; carta: Carta }
  | { tipo: "comprou"; jogador: number; n: number }
  | { tipo: "pulou"; jogador: number }
  | { tipo: "inverteu" }
  | { tipo: "cor"; jogador: number; cor: Cor }
  | { tipo: "virada"; jogador: number }
  | { tipo: "esqueceu"; jogador: number }
  | { tipo: "trocou"; jogador: number; com: number }
  | { tipo: "girou" }
  | { tipo: "invalida"; jogador: number }
  | { tipo: "fim"; vencedor: number };

/** Janela pública de pensamento. Só contém tempo e fase, sem revelar cartas. */
export interface PensamentoBotCartas {
  inicio: number;
  fim: number;
  etapa: "vez" | "comprada";
}

export interface EstadoCartas {
  modo: ModoCartas;
  jogadores: JogadorCartas[];
  monte: Carta[];
  descarte: Carta[];
  corAtual: Cor;
  sentido: 1 | -1;
  vez: number;
  /** +2/+4 acumulados no Empilhamento Caótico. */
  acumulado: number;
  /** "jogar"; "cor" (escolhendo a cor do coringa); "comprada" (pode jogar a carta comprada ou passar). */
  etapa: "jogar" | "cor" | "comprada";
  selCor: number;
  /** Carta comprada que pode ser jogada na etapa "comprada". */
  comprada: Carta | null;
  /** Coringa esperando a cor (fica fora da mão). */
  pendente: Carta | null;
  passo: number;
  inicioVez: number;
  pensamentoBot: PensamentoBotCartas | null;
  esperaAte: number;
  tempoVez: number;
  sorteio: () => number;
  eventos: EventoCartas[];
  terminado: boolean;
  /** IDs de jogadores que saíram da disputa, em ordem de chegada. O último é anexado no encerramento. */
  ordemChegada: number[];
  /** Pontos tradicionais da rodada, congelados no instante em que o primeiro bate. */
  pontosPrimeiro: number;
  vencedor: number | null;
}

function embaralhar<T>(l: T[], s: () => number): T[] {
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(s() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

export function novaPartidaCartas(o: { modo: ModoCartas; semente: number; jogadores: { bot: Dificuldade | null; nome?: string }[]; botsSozinho?: Dificuldade; sorteioPrivado?: () => number }): EstadoCartas {
  const sorteio = o.sorteioPrivado ?? rng(o.semente);
  const lista = o.jogadores.map((j, i) => ({ bot: j.bot, interno: false, nome: j.nome ?? `P${i + 1}` }));
  // Sozinho: 3 bots completam a mesa.
  if (lista.length === 1) lista.push({ bot: o.botsSozinho ?? "medio", interno: true, nome: "Rival" });
  const monte = embaralhar(baralhoCompleto(), sorteio);
  const n = o.modo === "rapido" ? 5 : 7;
  const jogadores: JogadorCartas[] = lista.map((j, i) => ({
    id: i, ...j, mao: ordenar(monte.splice(0, n)), sel: 0, avisou: false, avisoAte: null, vaiEsquecer: false,
    dirAnterior: null, dirDesde: 0, aAnterior: false, bAnterior: false,
  }));
  // A primeira carta da mesa é sempre um número.
  let k = monte.findIndex(c => /^\d$/.test(valorDe(c)));
  if (k < 0) k = 0;
  const topo = monte.splice(k, 1)[0];
  const e: EstadoCartas = {
    modo: o.modo, jogadores, monte, descarte: [topo], corAtual: corDe(topo) as Cor, sentido: 1, vez: Math.floor(sorteio() * jogadores.length),
    acumulado: 0, etapa: "jogar", selCor: 0, comprada: null, pendente: null, passo: 0, inicioVez: 0, pensamentoBot: null, esperaAte: 0,
    tempoVez: (o.modo === "rapido" ? 8 : 20) * 60, sorteio, eventos: [], terminado: false, ordemChegada: [], pontosPrimeiro: 0, vencedor: null,
  };
  comecarVez(e, e.vez);
  return e;
}

const ORDEM_VALOR = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "P", "I", "+2", "C", "+4"];
/** Mão ordenada por cor e valor (coringas no fim). */
export function ordenar(m: Carta[]): Carta[] {
  const oc = (c: Carta) => "rgbyw".indexOf(c[0]);
  return [...m].sort((a, b) => oc(a) - oc(b) || ORDEM_VALOR.indexOf(valorDe(a)) - ORDEM_VALOR.indexOf(valorDe(b)));
}

export const topo = (e: EstadoCartas) => e.descarte[e.descarte.length - 1];

/** Pode jogar esta carta agora? */
export function podeJogar(e: EstadoCartas, j: JogadorCartas, c: Carta): boolean {
  if (e.acumulado > 0) {
    // Empilhamento: só +2 sobre +2 e +4 sobre qualquer compra.
    return valorDe(c) === "+4" || (valorDe(c) === "+2" && valorDe(topo(e)) === "+2");
  }
  if (valorDe(c) === "+4") return !j.mao.some(x => x !== c && corDe(x) === e.corAtual);
  if (ehCoringa(c)) return true;
  return corDe(c) === e.corAtual || valorDe(c) === valorDe(topo(e));
}

export const jogaveis = (e: EstadoCartas, j: JogadorCartas) => j.mao.filter(c => podeJogar(e, j, c));

const terminouJogador = (e: EstadoCartas, id: number) => e.ordemChegada.includes(id);

const proximo = (e: EstadoCartas, de = e.vez, passos = 1) => {
  const n = e.jogadores.length;
  if (e.ordemChegada.length === n) return de;
  const direcao = e.sentido * Math.sign(passos);
  let atual = de;
  for (let restantes = Math.abs(passos); restantes > 0; restantes--) {
    do { atual = (atual + direcao + n) % n; } while (terminouJogador(e, atual));
  }
  return atual;
};

function comecarVez(e: EstadoCartas, quem: number) {
  e.vez = quem;
  e.inicioVez = e.passo;
  e.etapa = "jogar";
  e.comprada = null;
  const j = e.jogadores[quem];
  j.sel = Math.min(j.sel, Math.max(0, j.mao.length - 1));
  // Já começa com a mira numa carta que serve, quando houver.
  const ok = j.mao.findIndex(c => podeJogar(e, j, c));
  if (ok >= 0 && !podeJogar(e, j, j.mao[j.sel] ?? "")) j.sel = ok;
  e.pensamentoBot = j.bot ? agendarPensamento(e, j, "vez") : null;
  e.eventos.push({ tipo: "vez", jogador: quem });
}

function comprar(e: EstadoCartas, quem: number, n: number): Carta[] {
  const j = e.jogadores[quem];
  const novas: Carta[] = [];
  for (let k = 0; k < n; k++) {
    if (!e.monte.length) {
      // Monte acabou: embaralha o descarte (menos a carta de cima).
      const t = e.descarte.pop()!;
      e.monte = embaralhar([...e.descarte], e.sorteio);
      e.descarte = [t];
      if (!e.monte.length) break;
    }
    novas.push(e.monte.pop()!);
  }
  delete j.selecaoLote;
  j.mao = ordenar([...j.mao, ...novas]);
  if (j.mao.length > 1) { j.avisou = false; j.avisoAte = null; }
  if (novas.length) e.eventos.push({ tipo: "comprou", jogador: quem, n: novas.length });
  return novas;
}

function passarVez(e: EstadoCartas, pular = 0, pausa = PAUSA_JOGADA) {
  delete e.jogadores[e.vez].selecaoLote;
  e.esperaAte = e.passo + pausa;
  let q = proximo(e);
  for (let k = 0; k < pular; k++) {
    e.eventos.push({ tipo: "pulou", jogador: q });
    q = proximo(e, q);
  }
  comecarVez(e, q);
}

/** Joga a carta {@code c} da mão de quem está na vez; coringas pedem a cor (escolhida já, em {@code cor}, ou na etapa "cor"). */
export function jogar(e: EstadoCartas, quem: number, c: Carta, cor?: Cor): boolean {
  if (e.terminado || quem !== e.vez || e.passo < e.esperaAte) return false;
  const j = e.jogadores[quem];
  if (e.etapa === "cor") return false;
  if (e.etapa === "comprada" && c !== e.comprada) return false;
  const i = j.mao.indexOf(c);
  if (i < 0 || !podeJogar(e, j, c)) { e.eventos.push({ tipo: "invalida", jogador: quem }); return false; }
  delete j.selecaoLote;
  j.mao.splice(i, 1);
  j.sel = Math.min(j.sel, Math.max(0, j.mao.length - 1));
  e.eventos.push({ tipo: "jogou", jogador: quem, carta: c });
  if (j.mao.length === 1 && !j.avisou) j.avisoAte = e.passo + AVISO_PASSOS;
  if (ehCoringa(c)) {
    if (cor) { e.descarte.push(c); aplicar(e, c, cor); }
    else { e.pendente = c; e.etapa = "cor"; e.selCor = Math.max(0, CORES.indexOf(corMaisComum(j.mao))); }
    return true;
  }
  e.descarte.push(c);
  aplicar(e, c);
  return true;
}

const numeroComum = (modo: ModoCartas, carta: Carta) =>
  /^[rgby]\d$/.test(carta) && !(modo === "caotico" && (valorDe(carta) === "0" || valorDe(carta) === "7"));

/** Lote atômico: primeira carta compatível com a mesa, demais de mesmo número. */
export function podeJogarLote(e: EstadoCartas, quem: number, cartas: readonly Carta[]): boolean {
  const j = e.jogadores[quem];
  if (!j || e.terminado || terminouJogador(e, quem) || quem !== e.vez || e.passo < e.esperaAte ||
      e.etapa !== "jogar" || e.acumulado > 0 || !Array.isArray(cartas) || cartas.length < 2 || cartas.length > 8 ||
      cartas.length > j.mao.length) return false;
  const primeira = cartas[0];
  if (typeof primeira !== "string" || !numeroComum(e.modo, primeira) || !podeJogar(e, j, primeira)) return false;
  const valor = valorDe(primeira);
  const restantes = [...j.mao];
  for (const carta of cartas) {
    if (typeof carta !== "string" || !numeroComum(e.modo, carta) || valorDe(carta) !== valor) return false;
    const indice = restantes.indexOf(carta);
    if (indice < 0) return false;
    restantes.splice(indice, 1);
  }
  return true;
}

/** Agrupa as cartas iguais, mantendo a carta escolhida como âncora legal da jogada. */
export function loteDeNumero(e: EstadoCartas, quem: number, indice: number): Carta[] {
  const j = e.jogadores[quem];
  const ancora = j?.mao[indice];
  if (!ancora || !numeroComum(e.modo, ancora)) return [];
  const cartas = [ancora, ...j.mao.filter((c, i) => i !== indice && valorDe(c) === valorDe(ancora))];
  return podeJogarLote(e, quem, cartas) ? cartas : [];
}

export function jogarLote(e: EstadoCartas, quem: number, cartas: readonly Carta[]): boolean {
  if (!podeJogarLote(e, quem, cartas)) return false;
  const j = e.jogadores[quem];
  delete j.selecaoLote;
  for (const carta of cartas) {
    j.mao.splice(j.mao.indexOf(carta), 1);
    e.descarte.push(carta);
    e.eventos.push({ tipo: "jogou", jogador: quem, carta });
  }
  j.sel = Math.min(j.sel, Math.max(0, j.mao.length - 1));
  if (j.mao.length === 1 && !j.avisou) j.avisoAte = e.passo + AVISO_PASSOS;
  aplicar(e, cartas[cartas.length - 1], undefined, PAUSA_JOGADA + INTERVALO_CARTAS_LOTE * (cartas.length - 1));
  return true;
}

/** Escolhe a cor do coringa pendente. */
export function escolherCor(e: EstadoCartas, quem: number, cor: Cor) {
  if (e.etapa !== "cor" || quem !== e.vez || !e.pendente) return;
  const c = e.pendente;
  e.pendente = null;
  e.descarte.push(c);
  aplicar(e, c, cor);
}

function aplicar(e: EstadoCartas, c: Carta, cor?: Cor, pausa = PAUSA_JOGADA) {
  const quem = e.vez;
  const j = e.jogadores[quem];
  e.corAtual = cor ?? (corDe(c) as Cor);
  if (cor) e.eventos.push({ tipo: "cor", jogador: quem, cor });
  if (!j.mao.length) {
    e.ordemChegada.push(quem);
    j.avisoAte = null;
    if (e.vencedor === null) {
      e.vencedor = quem;
      e.pontosPrimeiro = e.jogadores.reduce((total, rival) => total + rival.mao.reduce(
        (pontos, carta) => pontos + valorEmPontos(carta), 0), 0);
    }
    if (e.ordemChegada.length >= e.jogadores.length - 1) {
      const ultimo = e.jogadores.find(rival => !terminouJogador(e, rival.id));
      if (ultimo) e.ordemChegada.push(ultimo.id);
      e.terminado = true;
      e.pensamentoBot = null;
      e.eventos.push({ tipo: "fim", vencedor: e.vencedor });
      return;
    }
  }
  const v = valorDe(c);
  if (e.modo === "caotico" && v === "7" && !terminouJogador(e, quem)) trocarComMenor(e, quem);
  if (e.modo === "caotico" && v === "0") girarMaos(e);
  if (v === "P") return passarVez(e, 1);
  if (v === "I") {
    e.sentido = e.sentido === 1 ? -1 : 1;
    e.eventos.push({ tipo: "inverteu" });
    return passarVez(e, !terminouJogador(e, quem) && e.jogadores.length - e.ordemChegada.length === 2 ? 1 : 0);
  }
  if (v === "+2" || v === "+4") {
    const n = v === "+2" ? 2 : 4;
    if (e.modo === "caotico") { e.acumulado += n; return passarVez(e); }
    const alvo = proximo(e);
    comprar(e, alvo, n);
    return passarVez(e, 1);
  }
  passarVez(e, 0, pausa);
}

function trocarComMenor(e: EstadoCartas, quem: number) {
  const outros = e.jogadores.filter(o => o.id !== quem && !terminouJogador(e, o.id));
  const menor = outros.reduce((a, b) => (b.mao.length < a.mao.length ? b : a));
  const j = e.jogadores[quem];
  [j.mao, menor.mao] = [menor.mao, j.mao];
  for (const p of [j, menor]) { delete p.selecaoLote; p.avisou = p.mao.length === 1; p.avisoAte = null; p.sel = 0; }
  e.eventos.push({ tipo: "trocou", jogador: quem, com: menor.id });
}

function girarMaos(e: EstadoCartas) {
  const maos = e.jogadores.map(j => j.mao);
  e.jogadores.forEach((j, i) => {
    if (terminouJogador(e, i)) return;
    delete j.selecaoLote;
    j.mao = maos[proximo(e, i, -1)];
    j.avisou = j.mao.length === 1;
    j.avisoAte = null;
    j.sel = 0;
  });
  e.eventos.push({ tipo: "girou" });
}

/** Compra (ou paga o acumulado). Depois de comprar uma, a carta pode ser jogada se servir. */
export function comprarNaVez(e: EstadoCartas, quem: number) {
  if (e.terminado || quem !== e.vez || e.passo < e.esperaAte || e.etapa === "cor") return;
  if (e.etapa === "comprada") { passarVez(e); return; }
  if (e.acumulado > 0) {
    comprar(e, quem, e.acumulado);
    e.acumulado = 0;
    passarVez(e);
    return;
  }
  const [nova] = comprar(e, quem, 1);
  const j = e.jogadores[quem];
  if (nova && podeJogar(e, j, nova)) {
    e.etapa = "comprada";
    e.comprada = nova;
    j.sel = j.mao.indexOf(nova);
    if (j.bot) e.pensamentoBot = agendarPensamento(e, j, "comprada");
  } else passarVez(e);
}

/** "ÚLTIMA!": avisa a última carta (vale com 2 cartas na mão, antes de jogar, ou logo depois de ficar com 1). */
export function avisar(e: EstadoCartas, quem: number) {
  if (e.terminado || terminouJogador(e, quem)) return;
  const j = e.jogadores[quem];
  if (j.mao.length > 2 || j.avisou) return;
  j.avisou = true;
  j.avisoAte = null;
  e.eventos.push({ tipo: "virada", jogador: quem });
}

export function corMaisComum(m: Carta[]): Cor {
  const n: Record<Cor, number> = { r: 0, g: 0, b: 0, y: 0 };
  for (const c of m) if (!ehCoringa(c)) n[corDe(c) as Cor]++;
  return CORES.reduce((a, b) => (n[b] > n[a] ? b : a));
}

/** Pontos da rodada: quem zera a mão leva a soma das cartas dos rivais. */
export function pontosCartas(e: EstadoCartas): number[] {
  return e.jogadores.filter(j => !j.interno).map(j => (e.vencedor === j.id ? e.pontosPrimeiro : 0));
}

// ---------------------------------------------------------------- bots

const ATRASO: Record<Dificuldade, number> = { facil: 68, medio: 63, dificil: 58 };
const LIMITE_PENSAMENTO = 132;

function agendarPensamento(e: EstadoCartas, j: JogadorCartas, etapa: PensamentoBotCartas["etapa"]): PensamentoBotCartas {
  const inicio = Math.max(e.passo, e.esperaAte);
  // Variar com o contexto público da mesa sem consultar a identidade das cartas
  // escondidas nem consumir o RNG que embaralha e escolhe a jogada.
  const variacao = (Math.imul(inicio + 19, 97) + Math.imul(j.id + 3, 23)
    + Math.imul(e.descarte.length, 31) + Math.imul(e.monte.length, 13)) >>> 0;
  if (etapa === "comprada") return { inicio, fim: inicio + 34 + variacao % 15, etapa };
  const pressao = e.jogadores[proximo(e)].mao.length <= 2 ? 10 : 0;
  const cautela = j.mao.length <= 2 ? 8 : 0;
  const penalidade = e.acumulado > 0 ? 14 : 0;
  const ritmo = e.modo === "rapido" ? -13 : 0;
  const prazo = ATRASO[j.bot ?? "medio"] + ritmo + variacao % 49 + pressao + cautela + penalidade;
  return { inicio, fim: inicio + Math.max(48, Math.min(LIMITE_PENSAMENTO, prazo)), etapa };
}
const ESQUECE: Record<Dificuldade, number> = { facil: 0.35, medio: 0.12, dificil: 0.02 };

/** A carta que o bot joga (null = compra). */
export function escolhaDoBot(e: EstadoCartas, j: JogadorCartas): Carta | null {
  const ok = jogaveis(e, j);
  if (e.etapa === "comprada") return e.comprada && ok.includes(e.comprada) ? e.comprada : null;
  if (!ok.length) return null;
  const nivel = j.bot ?? "medio";
  if (nivel === "facil") return ok[Math.floor(e.sorteio() * ok.length)];
  const comuns = ok.filter(c => !ehCoringa(c));
  if (nivel === "medio") {
    if (comuns.length) return comuns.reduce((a, b) => (valorEmPontos(b) > valorEmPontos(a) ? b : a));
    return ok[0];
  }
  // Difícil: castiga quem está quase ganhando, segura coringas, livra-se de cartas pesadas e da cor que mais tem.
  const prox = e.jogadores[proximo(e)];
  if (prox.mao.length <= 2) {
    const ataque = ok.find(c => ["+2", "+4", "P"].includes(valorDe(c))) ?? ok.find(c => valorDe(c) === "I" && e.jogadores.length > 2);
    if (ataque) return ataque;
  }
  if (e.modo === "caotico") {
    const menor = Math.min(...e.jogadores.filter(o => o.id !== j.id && !terminouJogador(e, o.id)).map(o => o.mao.length));
    const sete = ok.find(c => valorDe(c) === "7");
    if (sete && menor < j.mao.length - 2) return sete;
  }
  if (comuns.length) {
    const cor = corMaisComum(j.mao);
    return [...comuns].sort((a, b) => (corDe(b) === cor ? 1 : 0) - (corDe(a) === cor ? 1 : 0) || valorEmPontos(b) - valorEmPontos(a))[0];
  }
  return ok[0];
}

// ---------------------------------------------------------------- passo

function moverSel(e: EstadoCartas, j: JogadorCartas, d: Direcao) {
  if (d === "cima") { avisar(e, j.id); return; }
  if (e.etapa === "cor" && e.vez === j.id) {
    if (d === "esquerda") e.selCor = (e.selCor + 3) % 4;
    else if (d === "direita") e.selCor = (e.selCor + 1) % 4;
    return;
  }
  if (!j.mao.length) return;
  if (d === "esquerda") j.sel = (j.sel - 1 + j.mao.length) % j.mao.length;
  else if (d === "direita") j.sel = (j.sel + 1) % j.mao.length;
}

/** Marca ou desmarca apenas a carta focalizada. A ordem também escolhe a cor final. */
function alternarSelecaoLote(e: EstadoCartas, j: JogadorCartas) {
  if (e.etapa !== "jogar" || e.acumulado > 0) {
    delete j.selecaoLote;
    return;
  }
  const anteriores = j.selecaoLote ?? [];
  const marcadas = anteriores.includes(j.sel) ? anteriores.filter(i => i !== j.sel) : [...anteriores, j.sel];
  const cartas = marcadas.map(i => j.mao[i]);
  if (!cartas.length) {
    delete j.selecaoLote;
    return;
  }
  const apto = cartas.length === 1
    ? !!cartas[0] && numeroComum(e.modo, cartas[0]) && podeJogar(e, j, cartas[0])
    : podeJogarLote(e, j.id, cartas);
  if (apto) j.selecaoLote = marcadas;
  else {
    delete j.selecaoLote;
    e.eventos.push({ tipo: "invalida", jogador: j.id });
  }
}

function confirmarSelecaoLote(e: EstadoCartas, j: JogadorCartas) {
  const cartas = (j.selecaoLote ?? []).map(i => j.mao[i]);
  delete j.selecaoLote;
  if (cartas.length > 1) {
    if (!jogarLote(e, j.id, cartas)) e.eventos.push({ tipo: "invalida", jogador: j.id });
  } else if (cartas[0]) jogar(e, j.id, cartas[0]);
}

export type AcaoDiretaUno = { tipo: "uno"; jogador: number } | {
  jogador: number; turno: number; etapa: EstadoCartas["etapa"];
} & ({ tipo: "carta"; indice: number; carta: Carta } | { tipo: "lote"; cartas: Carta[] } | { tipo: "cor"; cor: Cor } | { tipo: "comprar" });

export function executarAcaoDiretaUno(e: EstadoCartas, acao: AcaoDiretaUno) {
  const j = e.jogadores[acao.jogador];
  if (!j || j.bot || e.terminado || terminouJogador(e, j.id)) return;
  if (acao.tipo === "uno") { avisar(e, j.id); return; }
  if (j.id !== e.vez || e.inicioVez !== acao.turno || e.etapa !== acao.etapa || e.passo < e.esperaAte) return;
  if (acao.tipo === "cor") {
    if (e.etapa === "cor" && CORES.includes(acao.cor)) escolherCor(e, j.id, acao.cor);
  } else if (acao.tipo === "comprar") {
    if (e.etapa !== "cor") comprarNaVez(e, j.id);
  } else if (acao.tipo === "lote") {
    jogarLote(e, j.id, acao.cartas);
  } else if (j.mao[acao.indice] === acao.carta && podeJogar(e, j, acao.carta) && (e.etapa !== "comprada" || acao.carta === e.comprada)) {
    j.sel = acao.indice;
    jogar(e, j.id, acao.carta);
  }
}
/** Um passo (1/60 s). Setas ←/→ escolhem a carta (ou a cor), ↑ avisa "ÚLTIMA!", ↓ marca/desmarca uma carta, A confirma, B cancela marcas ou compra/passa. */
export function passoCartas(e: EstadoCartas, entradas: Entrada[], acao?: AcaoDiretaUno) {
  e.eventos = [];
  if (e.terminado) return;
  e.passo++;
  // Prazo do aviso: quem ficou com 1 carta e não avisou compra 2.
  for (const j of e.jogadores) {
    if (j.avisoAte !== null && e.passo >= j.avisoAte) {
      j.avisoAte = null;
      if (j.mao.length === 1 && !j.avisou) { e.eventos.push({ tipo: "esqueceu", jogador: j.id }); comprar(e, j.id, 2); }
    }
  }
  // Pessoas: setas e botões (o aviso vale fora da vez também).
  for (const j of e.jogadores) {
    if (j.bot || terminouJogador(e, j.id)) continue;
    const ent = entradas[j.id] ?? { direcao: null, a: false, b: false };
    const marcar = ent.direcao === "baixo" && j.dirAnterior !== "baixo";
    if (ent.direcao) {
      if (ent.direcao !== j.dirAnterior) { moverSel(e, j, ent.direcao); j.dirDesde = e.passo; }
      else if (ent.direcao !== "cima" && e.passo - j.dirDesde >= DAS && (e.passo - j.dirDesde - DAS) % ARR === 0) moverSel(e, j, ent.direcao);
    }
    j.dirAnterior = ent.direcao;
    const a = ent.a && !j.aAnterior, b = ent.b && !j.bAnterior;
    j.aAnterior = ent.a;
    j.bAnterior = ent.b;
    if (j.id !== e.vez || e.passo < e.esperaAte) continue;
    if (e.etapa === "cor") { if (a) escolherCor(e, j.id, CORES[e.selCor]); continue; }
    if (a) {
      if (j.selecaoLote?.length) confirmarSelecaoLote(e, j);
      else if (j.mao[j.sel]) jogar(e, j.id, j.mao[j.sel]);
    } else if (marcar) alternarSelecaoLote(e, j);
    else if (b) {
      if (j.selecaoLote?.length) delete j.selecaoLote;
      else comprarNaVez(e, j.id);
    }
  }
  if (acao) executarAcaoDiretaUno(e, acao);
  if (e.terminado || e.passo < e.esperaAte) return;
  const j = e.jogadores[e.vez];
  if (j.bot) {
    if (!e.pensamentoBot) e.pensamentoBot = agendarPensamento(e, j, "vez");
    if (e.passo < e.pensamentoBot.fim) return;
    if (e.etapa === "cor") { escolherCor(e, j.id, corMaisComum(j.mao)); return; }
    const c = escolhaDoBot(e, j);
    if (!c) { comprarNaVez(e, j.id); return; }
    // Os bots também usam a regra nova, sem procurar nas mãos dos adversários.
    const iguais = loteDeNumero(e, j.id, j.mao.indexOf(c));
    if (iguais.length) {
      const [primeira, ...outras] = iguais;
      if (j.bot === "dificil") {
        const cor = corMaisComum(j.mao.filter(x => valorDe(x) !== valorDe(c)));
        outras.sort((a, b) => Number(corDe(a) === cor) - Number(corDe(b) === cor));
      }
      if (jogarLote(e, j.id, [primeira, ...outras])) {
        if (j.mao.length === 1) {
          j.vaiEsquecer = e.sorteio() < ESQUECE[j.bot];
          if (!j.vaiEsquecer) avisar(e, j.id);
        }
        return;
      }
    }
    // Avisa (ou esquece) ao descer para 1 carta.
    if (j.mao.length === 2) {
      j.vaiEsquecer = e.sorteio() < ESQUECE[j.bot];
      if (!j.vaiEsquecer) avisar(e, j.id);
    }
    jogar(e, j.id, c, ehCoringa(c) ? corMaisComum(j.mao.filter(x => x !== c)) : undefined);
    return;
  }
  // Tempo da vez estourou: escolhe a cor mais comum, ou compra/passa.
  if (e.passo - e.inicioVez >= e.tempoVez) {
    if (e.etapa === "cor") escolherCor(e, j.id, corMaisComum(j.mao));
    else comprarNaVez(e, j.id);
    if (e.etapa === "comprada") comprarNaVez(e, j.id);
  }
}
