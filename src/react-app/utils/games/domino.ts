/** Regras puras do Dominó Nord: conjunto duplo-seis, individual ou duplas cruzadas. */
import { rng } from "./bombas.ts";

export interface PecaDomino { id: string; a: number; b: number }
export type TimeDomino = 0 | 1;
export type PontaDomino = "esquerda" | "direita";
export interface JogadaDomino { jogador: number; peca: PecaDomino; ponta: PontaDomino; invertida: boolean }
export interface EstadoDomino {
  jogadores: 2 | 4 | 6 | 8; alvo: number; placar: [number, number]; maos: PecaDomino[][];
  monte: PecaDomino[]; mesa: PecaDomino[]; jogadas: JogadaDomino[];
  pontas: [number, number] | null; proximo: number; inicial: number;
  passesSeguidos: number; rodadaFechada: boolean; partidaFechada: boolean;
  vencedor: TimeDomino | null; ultimaAcao: string;
}
export type AcaoDomino =
  | { tipo: "jogar"; jogador: number; indice: number; ponta: PontaDomino }
  | { tipo: "comprar"; jogador: number }
  | { tipo: "passar"; jogador: number };

export function criarConjuntoDomino(): PecaDomino[] {
  const r: PecaDomino[] = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) r.push({ id: a + "-" + b, a, b });
  return r;
}
export function timeDoDomino(jogador: number, jogadores: 2 | 4 | 6 | 8): TimeDomino {
  if (!Number.isInteger(jogador) || jogador < 0 || jogador >= jogadores) throw new RangeError("Vaga inválida.");
  return (jogadores === 2 ? jogador : jogador % 2) as TimeDomino;
}
const soma = (mao: PecaDomino[]) => mao.reduce((n, p) => n + p.a + p.b, 0);
const encaixa = (p: PecaDomino, n: number) => p.a === n || p.b === n;
export function temJogadaDomino(mao: PecaDomino[], pontas: [number, number] | null): boolean {
  return mao.length > 0 && (!pontas || mao.some(p => encaixa(p, pontas[0]) || encaixa(p, pontas[1])));
}
function quemComeca(maos: PecaDomino[][]): number {
  let jogador = 0, maiorBucha = -1;
  maos.forEach((mao, i) => mao.forEach(p => {
    if (p.a === p.b && p.a > maiorBucha) { jogador = i; maiorBucha = p.a; }
  }));
  if (maiorBucha >= 0) return jogador;
  let maior = -1;
  maos.forEach((mao, i) => mao.forEach(p => { if (p.a + p.b > maior) { jogador = i; maior = p.a + p.b; } }));
  return jogador;
}
/** Host com controles remotos: Fisher-Yates com CSPRNG, sem semente de relógio previsível.
 * Rejeita a sobra do intervalo de 32 bits para evitar viés do módulo. Não é autoridade do servidor. */
export function sortearIndiceDominoSeguro(limite: number): number {
  if (!Number.isSafeInteger(limite) || limite < 1 || limite > 28) throw new RangeError("Limite de sorteio inválido.");
  const faixa = 2 ** 32 - ((2 ** 32) % limite), u = new Uint32Array(1);
  do { crypto.getRandomValues(u); } while (u[0] >= faixa);
  return u[0] % limite;
}
export function criarEstadoDomino(op: { semente: number; jogadores?: 2 | 4 | 6 | 8; alvo?: number; placar?: [number, number]; sortearIndice?: (limite: number) => number }): EstadoDomino {
  const jogadores = op.jogadores ?? 4, rand = rng(op.semente), pecas = criarConjuntoDomino();
  for (let i = pecas.length - 1; i > 0; i--) {
    const j = op.sortearIndice ? op.sortearIndice(i + 1) : Math.floor(rand() * (i + 1));
    if (!Number.isInteger(j) || j < 0 || j > i) throw new RangeError("Índice de sorteio inválido.");
    [pecas[i], pecas[j]] = [pecas[j], pecas[i]];
  }
  const porJogador = jogadores <= 4 ? 7 : Math.floor(pecas.length / jogadores);
  const maos = Array.from({ length: jogadores }, (_, i) => pecas.slice(i * porJogador, (i + 1) * porJogador));
  const inicial = quemComeca(maos);
  return { jogadores, alvo: op.alvo ?? 50, placar: op.placar ?? [0, 0], maos, monte: pecas.slice(jogadores * porJogador),
    mesa: [], jogadas: [], pontas: null, proximo: inicial, inicial, passesSeguidos: 0,
    rodadaFechada: false, partidaFechada: false, vencedor: null, ultimaAcao: "Maior bucha começa" };
}
function fechar(e: EstadoDomino, time: TimeDomino, pontos: number, msg: string) {
  e.placar[time] += Math.max(0, pontos); e.rodadaFechada = true; e.ultimaAcao = msg;
  if (e.placar[time] >= e.alvo) { e.partidaFechada = true; e.vencedor = time; }
}
function trancar(e: EstadoDomino) {
  const pontos: [number, number] = [0, 0];
  e.maos.forEach((m, i) => { pontos[timeDoDomino(i, e.jogadores)] += soma(m); });
  const t: TimeDomino = pontos[0] <= pontos[1] ? 0 : 1;
  fechar(e, t, Math.abs(pontos[0] - pontos[1]), "Jogo trancado; vence quem tinha menos pontos");
}
/** Valida o mesmo encaixe para humano, bot e feedback, sem mudar as regras da mesa. */
export function podeEncaixarDomino(e: EstadoDomino, jogador: number, indice: number, ponta: PontaDomino): boolean {
  if (e.rodadaFechada || e.partidaFechada || jogador !== e.proximo || (ponta !== "esquerda" && ponta !== "direita")) return false;
  if (!Number.isInteger(indice) || indice < 0 || !e.maos[jogador]?.[indice]) return false;
  const p = e.maos[jogador][indice];
  if (e.pontas) return encaixa(p, e.pontas[ponta === "esquerda" ? 0 : 1]);
  if (jogador !== e.inicial) return false;
  const mao = e.maos[jogador];
  // A primeira peça é a maior bucha; na ausência de bucha, a maior soma.
  const melhor = mao.map((x, i) => ({ i, bucha: x.a === x.b ? 1 : 0, soma: x.a + x.b }))
    .sort((a, b) => b.bucha - a.bucha || b.soma - a.soma)[0];
  return indice === melhor?.i;
}

/** Mantém heurística e atraso anteriores, apenas exclui peças que não cabem.
 * Se há duas pontas possíveis prioriza a esquerda, como no motor legado. */
export function escolherJogadaBotDomino(e: EstadoDomino, jogador: number): AcaoDomino | null {
  if (e.rodadaFechada || e.partidaFechada || e.proximo !== jogador || !e.maos[jogador]) return null;
  const ordem = e.maos[jogador].map((p, indice) => ({ indice, pontos: p.a + p.b, bucha: p.a === p.b ? 1 : 0 }))
    .sort((a, b) => b.bucha - a.bucha || b.pontos - a.pontos);
  for (const { indice } of ordem) {
    for (const ponta of ["esquerda", "direita"] as const) {
      if (podeEncaixarDomino(e, jogador, indice, ponta)) return { tipo: "jogar", jogador, indice, ponta };
    }
  }
  if (temJogadaDomino(e.maos[jogador], e.pontas)) return null;
  return { tipo: e.monte.length ? "comprar" : "passar", jogador };
}

/** Ação inválida retorna o mesmo estado; ação válida cria cópia para manter transições reproduzíveis. */
export function aplicarAcaoDomino(s: EstadoDomino, a: AcaoDomino): EstadoDomino {
  if (s.rodadaFechada || s.partidaFechada || a.jogador !== s.proximo) return s;
  const e: EstadoDomino = { ...s, placar: [...s.placar], maos: s.maos.map(m => [...m]), monte: [...s.monte],
    mesa: [...s.mesa], jogadas: [...s.jogadas], pontas: s.pontas ? [...s.pontas] : null };
  if (a.tipo === "comprar") {
    if (!e.monte.length || temJogadaDomino(e.maos[a.jogador], e.pontas)) return s;
    e.maos[a.jogador].push(e.monte.pop()!); e.passesSeguidos = 0; e.ultimaAcao = "Peça comprada";
    if (!e.monte.length && !temJogadaDomino(e.maos[a.jogador], e.pontas)) e.proximo = (e.proximo + 1) % e.jogadores;
    return e;
  }
  if (a.tipo === "passar") {
    if (e.monte.length || temJogadaDomino(e.maos[a.jogador], e.pontas)) return s;
    e.passesSeguidos++; e.ultimaAcao = "Passou a vez";
    if (e.passesSeguidos >= e.jogadores) trancar(e); else e.proximo = (e.proximo + 1) % e.jogadores;
    return e;
  }
  if (!podeEncaixarDomino(s, a.jogador, a.indice, a.ponta)) return s;
  const p = e.maos[a.jogador][a.indice], lado = a.ponta === "esquerda" ? 0 : 1;
  e.maos[a.jogador].splice(a.indice, 1);
  let invertida = false;
  if (!e.pontas) e.pontas = [p.a, p.b];
  else if (lado === 0) { if (p.b === e.pontas[0]) { e.pontas[0] = p.a; invertida = true; } else e.pontas[0] = p.b; }
  else { if (p.a === e.pontas[1]) { e.pontas[1] = p.b; invertida = true; } else e.pontas[1] = p.a; }
  e.mesa.push(p); e.jogadas.push({ jogador: a.jogador, peca: p, ponta: a.ponta, invertida }); e.passesSeguidos = 0;
  if (!e.maos[a.jogador].length) {
    const t = timeDoDomino(a.jogador, e.jogadores);
    const sobra = e.maos.reduce((n, m, i) => n + (timeDoDomino(i, e.jogadores) === t ? 0 : soma(m)), 0);
    fechar(e, t, sobra, "Jogador " + (a.jogador + 1) + " fechou a rodada");
  } else e.proximo = (e.proximo + 1) % e.jogadores;
  return e;
}
export function proximaRodadaDomino(s: EstadoDomino, semente: number, sortearIndice?: (limite: number) => number): EstadoDomino {
  if (!s.rodadaFechada || s.partidaFechada) return s;
  return criarEstadoDomino({ semente, jogadores: s.jogadores, alvo: s.alvo, placar: [...s.placar], sortearIndice });
}


/** Projeção explícita: a TV recebe só mesa/contagem; cada vaga recebe só a sua mão.
 * Não propaga campos extras do estado, da peça ou do histórico. */
export function quadroDominoPrivado(e: EstadoDomino, para: number) {
  const peca = (p: PecaDomino): PecaDomino => ({ id: p.id, a: p.a, b: p.b });
  return {
    jogadores: e.jogadores, alvo: e.alvo, placar: [...e.placar],
    maos: e.maos.map((m, i) => i === para ? m.map(peca) : []), monte: [],
    mesa: e.mesa.map(peca), jogadas: e.jogadas.map(j => ({ jogador: j.jogador, peca: peca(j.peca), ponta: j.ponta, invertida: j.invertida })),
    pontas: e.pontas ? [...e.pontas] : null, proximo: e.proximo, inicial: e.inicial, passesSeguidos: e.passesSeguidos,
    rodadaFechada: e.rodadaFechada, partidaFechada: e.partidaFechada, vencedor: e.vencedor, ultimaAcao: e.ultimaAcao,
    contagem: e.maos.map(m => m.length), contagemMonte: e.monte.length,
  };
}
