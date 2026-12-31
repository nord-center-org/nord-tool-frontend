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
/** Escolhe apenas peças que encaixam, preservando prioridade de bucha e pontos. */
export function acaoBotDomino(estado: EstadoDomino): AcaoDomino | null {
  if (estado.rodadaFechada || estado.partidaFechada) return null;
  const jogador = estado.proximo, mao = estado.maos[jogador], pontas = estado.pontas;
  const candidatos = mao.map((p, indice) => ({ p, indice }))
    .filter(({ p }) => !pontas || encaixa(p, pontas[0]) || encaixa(p, pontas[1]))
    .sort((a, b) => Number(b.p.a === b.p.b) - Number(a.p.a === a.p.b) || (b.p.a + b.p.b) - (a.p.a + a.p.b));
  const escolha = candidatos[0];
  if (!escolha) return { tipo: estado.monte.length ? "comprar" : "passar", jogador };
  const ponta = !pontas || encaixa(escolha.p, pontas[0]) ? "esquerda" : "direita";
  return { tipo: "jogar", jogador, indice: escolha.indice, ponta };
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
export function criarEstadoDomino(op: { semente: number; jogadores?: 2 | 4 | 6 | 8; alvo?: number; placar?: [number, number] }): EstadoDomino {
  const jogadores = op.jogadores ?? 4, rand = rng(op.semente), pecas = criarConjuntoDomino();
  for (let i = pecas.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pecas[i], pecas[j]] = [pecas[j], pecas[i]]; }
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
  if (!Number.isInteger(a.indice) || a.indice < 0 || a.indice >= e.maos[a.jogador].length) return s;
  const p = e.maos[a.jogador][a.indice], lado = a.ponta === "esquerda" ? 0 : 1;
  if (!e.pontas) {
    if (a.jogador !== e.inicial) return s;
    const maoInicial = e.maos[e.inicial];
    const buchas = maoInicial.map((x, i) => ({ i, n: x.a === x.b ? x.a : -1 })).filter(x => x.n >= 0).sort((x, y) => y.n - x.n);
    const indiceInicial = buchas.length ? buchas[0].i : maoInicial.map((x, i) => ({ i, n: x.a + x.b })).sort((x, y) => y.n - x.n)[0]?.i;
    if (a.indice !== indiceInicial) return s;
  }
  if (e.pontas && !encaixa(p, e.pontas[lado])) return s;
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
export function proximaRodadaDomino(s: EstadoDomino, semente: number): EstadoDomino {
  if (!s.rodadaFechada || s.partidaFechada) return s;
  return criarEstadoDomino({ semente, jogadores: s.jogadores, alvo: s.alvo, placar: [...s.placar] });
}
