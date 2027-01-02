/**
 * Regras puras e determinísticas do Truco Nord.
 * Base Paulista/Mineiro, vaza de 3 cartas, times cruzados e apostas 1/3/6/9/12.
 */
import { rng } from "./bombas.ts";

export type VarianteTruco = "paulista" | "mineiro";
export type NaipeTruco = "paus" | "copas" | "espadas" | "ouros";
export type ValorTruco = "4" | "5" | "6" | "7" | "Q" | "J" | "K" | "A" | "2" | "3";
export type TimeTruco = 0 | 1;
export interface CartaTruco { valor: ValorTruco; naipe: NaipeTruco; id: string }
export interface JogadaTruco { jogador: number; carta: CartaTruco | null; coberta: boolean }
export interface VazaTruco { jogadas: JogadaTruco[]; timeVencedor: TimeTruco | null }
export interface EstadoTruco {
  variante: VarianteTruco;
  jogadores: 2 | 4 | 6 | 8;
  alvo: number;
  placar: [number, number];
  mao: number;
  dealer: number;
  vira: CartaTruco;
  manilha: ValorTruco;
  maos: CartaTruco[][];
  proximo: number;
  vazas: VazaTruco[];
  valorAposta: number;
  valorAceito: number;
  pedidaPor: TimeTruco | null;
  pendente: boolean;
  encerrada: boolean;
  vencedor: TimeTruco | null;
  ultimoEvento: string;
}
export type AcaoTruco =
  | { tipo: "jogar"; jogador: number; indice: number; coberta?: boolean }
  | { tipo: "pedir" | "aceitar" | "correr"; jogador: number };

const VALORES: ValorTruco[] = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"];
const NAIPES: NaipeTruco[] = ["ouros", "espadas", "copas", "paus"];
const FORCA_NAIPE: Record<NaipeTruco, number> = { ouros: 1, espadas: 2, copas: 3, paus: 4 };
const SUBIR: Record<number, number> = { 1: 3, 2: 4, 3: 6, 4: 6, 6: 9, 9: 12 };

export function criarBaralhoTruco(): CartaTruco[] {
  return VALORES.flatMap(valor => NAIPES.map(naipe => ({ valor, naipe, id: valor + "-" + naipe })));
}

export function proximaManilha(vira: CartaTruco): ValorTruco {
  return VALORES[(VALORES.indexOf(vira.valor) + 1) % VALORES.length];
}

export function timeDoJogador(jogador: number, jogadores: 2 | 4 | 6 | 8): TimeTruco {
  if (!Number.isInteger(jogador) || jogador < 0 || jogador >= jogadores) throw new RangeError("Vaga inválida.");
  return (jogadores === 2 ? jogador : jogador % 2) as TimeTruco;
}

function manilhaMineira(c: CartaTruco): boolean {
  return (c.valor === "4" && c.naipe === "paus")
    || (c.valor === "7" && c.naipe === "copas")
    || (c.valor === "A" && c.naipe === "espadas")
    || (c.valor === "7" && c.naipe === "ouros");
}

export function forcaCartaTruco(c: CartaTruco, variante: VarianteTruco, manilha: ValorTruco): number {
  if (variante === "mineiro" ? manilhaMineira(c) : c.valor === manilha) return 100 + FORCA_NAIPE[c.naipe];
  return VALORES.indexOf(c.valor) + 1;
}

/** Sorteio de carta sem semente previsivel pelo horario da partida online. Rejeita modulo enviesado. */
export function sortearIndiceTrucoSeguro(limite:number){if(!Number.isSafeInteger(limite)||limite<1||limite>40)throw RangeError("Limite de sorteio invalido");const faixa=2**32-((2**32)%limite),u=new Uint32Array(1);do{crypto.getRandomValues(u);}while(u[0]>=faixa);return u[0]%limite;}
export function criarEstadoTruco(op: {
  semente: number; variante?: VarianteTruco; jogadores?: 2 | 4 | 6 | 8;
  alvo?: number; placar?: [number, number]; dealer?: number; mao?: number; sortearIndice?:(limite:number)=>number;
}): EstadoTruco {
  const variante = op.variante ?? "paulista";
  const jogadores = op.jogadores ?? 4;
  const dealer = op.dealer ?? 0;
  const aleatorio = rng(op.semente);
  const baralho = criarBaralhoTruco();
  for (let i = baralho.length - 1; i > 0; i--) {
    const j=op.sortearIndice?op.sortearIndice(i+1):Math.floor(aleatorio()*(i+1));
    if(!Number.isSafeInteger(j)||j<0||j>i)throw RangeError("Indice de embaralhamento invalido");
    [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
  }
  const maos = Array.from({ length: jogadores }, () => [] as CartaTruco[]);
  for (let rodada = 0; rodada < 3; rodada++) {
    for (let ordem = 1; ordem <= jogadores; ordem++) maos[(dealer + ordem) % jogadores].push(baralho.shift()!);
  }
  const vira = baralho.shift()!;
  return {
    variante, jogadores, alvo: Math.max(2, Math.min(12, op.alvo ?? 12)), placar: op.placar ?? [0, 0],
    mao: op.mao ?? 1, dealer, vira, manilha: variante === "paulista" ? proximaManilha(vira) : "4",
    maos, proximo: (dealer + 1) % jogadores, vazas: [], valorAposta: variante === "mineiro" ? 2 : 1,
    valorAceito: variante === "mineiro" ? 2 : 1,
    pedidaPor: null, pendente: false, encerrada: false, vencedor: null, ultimoEvento: "Cartas distribuídas",
  };
}

function decidirVencedorVazas(vazas: VazaTruco[]): TimeTruco | null {
  const ganhos: (TimeTruco | null)[] = vazas.map(v => v.timeVencedor);
  const pontos: [number, number] = [0, 0];
  for (const t of ganhos) {
    if (t !== null) pontos[t]++;
    if (pontos[0] === 2) return 0;
    if (pontos[1] === 2) return 1;
  }
  if (ganhos.length >= 2 && ganhos[0] !== null && ganhos[1] === null) return ganhos[0];
  if (ganhos.length >= 2 && ganhos[0] === null && ganhos[1] !== null) return ganhos[1];
  if (ganhos.length >= 3 && ganhos[0] !== null && ganhos[0] === ganhos[1]) return ganhos[0];
  if (ganhos.length >= 3 && ganhos[2] !== null) return ganhos[2];
  return null;
}

function vencedorDaVaza(e: EstadoTruco, v: VazaTruco): TimeTruco | null {
  const abertas = v.jogadas.filter(j => j.carta !== null) as (JogadaTruco & { carta: CartaTruco })[];
  if (!abertas.length) return null;
  const maior = Math.max(...abertas.map(j => forcaCartaTruco(j.carta, e.variante, e.manilha)));
  const times = [...new Set(abertas.filter(j => forcaCartaTruco(j.carta, e.variante, e.manilha) === maior)
    .map(j => timeDoJogador(j.jogador, e.jogadores)))];
  return times.length === 1 ? times[0] : null;
}

/** Transição pura: devolve um novo estado; ações fora da vez ou inválidas não alteram a partida. */
export function aplicarAcaoTruco(estado: EstadoTruco, acao: AcaoTruco): EstadoTruco {
  if (estado.encerrada || acao.jogador !== estado.proximo) return estado;
  const e: EstadoTruco = {
    ...estado, placar: [...estado.placar], maos: estado.maos.map(m => [...m]),
    vazas: estado.vazas.map(v => ({ ...v, jogadas: [...v.jogadas] })),
  };
  const time = timeDoJogador(acao.jogador, e.jogadores);
  const fechaMao = (ganhador: TimeTruco, msg: string) => {
    e.placar[ganhador] += e.valorAceito;
    e.vencedor = e.placar[ganhador] >= e.alvo ? ganhador : null;
    e.encerrada = true;
    e.ultimoEvento = msg;
  };
  if (e.pendente) {
    if (acao.tipo === "aceitar") {
      e.pendente = false;
      e.valorAceito = e.valorAposta;
      e.ultimoEvento = "Aposta aceita: " + e.valorAposta;
      return e;
    }
    if (acao.tipo === "correr") {
      fechaMao( e.pedidaPor === null ? (1 - time) as TimeTruco : e.pedidaPor, "Time " + (time + 1) + " correu");
      return e;
    }
    if (acao.tipo === "pedir" && e.pedidaPor !== time && SUBIR[e.valorAposta]) {
      e.valorAceito = e.valorAposta;
      e.valorAposta = SUBIR[e.valorAposta];
      e.pedidaPor = time;
      e.ultimoEvento = "Aposta aumentada para " + e.valorAposta;
      e.proximo = (e.proximo + 1) % e.jogadores;
      return e;
    }
    return estado;
  }
  if (acao.tipo === "pedir") {
    const valor = SUBIR[e.valorAposta];
    if (!valor || e.pedidaPor === time) return estado;
    e.valorAposta = valor;
    e.pedidaPor = time;
    e.pendente = true;
    e.proximo = (e.proximo + 1) % e.jogadores;
    e.ultimoEvento = "Time " + (time + 1) + " pediu " + valor;
    return e;
  }
  if (acao.tipo !== "jogar" || !Number.isInteger(acao.indice)
    || acao.indice < 0 || acao.indice >= e.maos[acao.jogador].length
    // A terceira vaza só fecha depois da última carta; não permita uma quarta.
    || e.vazas.length > 3 || (e.vazas.length === 3 && e.vazas[2].jogadas.length >= e.jogadores)) return estado;
  const carta = e.maos[acao.jogador].splice(acao.indice, 1)[0];
  let vaza = e.vazas[e.vazas.length - 1];
  if (!vaza || vaza.jogadas.length === e.jogadores) {
    vaza = { jogadas: [], timeVencedor: null };
    e.vazas.push(vaza);
  }
  vaza.jogadas.push({ jogador: acao.jogador, carta: acao.coberta ? null : carta, coberta: !!acao.coberta });
  e.proximo = (e.proximo + 1) % e.jogadores;
  e.ultimoEvento = acao.coberta ? "Carta coberta" : "Carta jogada";
  if (vaza.jogadas.length === e.jogadores) {
    vaza.timeVencedor = vencedorDaVaza(e, vaza);
    const vencedor = decidirVencedorVazas(e.vazas);
    if (vencedor !== null) fechaMao(vencedor, "Time " + (vencedor + 1) + " venceu a mão");
    else if (e.vazas.length === 3) {
      const t = e.vazas.find(v => v.timeVencedor !== null)?.timeVencedor ?? timeDoJogador((e.dealer + 1) % e.jogadores, e.jogadores);
      fechaMao(t, "Mão empatada; valeu a primeira vaza");
    } else {
      const ganhador = vaza.jogadas.find(j => j.carta && forcaCartaTruco(j.carta, e.variante, e.manilha) === Math.max(...vaza!.jogadas.filter(x => x.carta).map(x => forcaCartaTruco(x.carta!, e.variante, e.manilha))));
      if (ganhador) e.proximo = ganhador.jogador;
    }
  }
  return e;
}

export function proximaMaoTruco(estado: EstadoTruco, semente: number, sortearIndice?:(limite:number)=>number): EstadoTruco {
  if (!estado.encerrada || estado.vencedor !== null) return estado;
  return criarEstadoTruco({
    semente,sortearIndice, variante: estado.variante, jogadores: estado.jogadores, alvo: estado.alvo,
    placar: [...estado.placar], dealer: (estado.dealer + 1) % estado.jogadores, mao: estado.mao + 1,
  });
}

/** Projeção por vaga: sem estado privado de outros jogadores, nem metadados futuros por espalhamento. */
export function quadroTrucoPrivado(e:EstadoTruco,para:number):EstadoTruco&{contagem:number[]}{
 const carta = (c: CartaTruco): CartaTruco => ({ valor: c.valor, naipe: c.naipe, id: c.id });
 return {variante:e.variante,jogadores:e.jogadores,alvo:e.alvo,placar:[...e.placar],mao:e.mao,dealer:e.dealer,vira:carta(e.vira),manilha:e.manilha,
  maos:e.maos.map((m,i)=>i===para?m.map(carta):[]),contagem:e.maos.map(m=>m.length),proximo:e.proximo,
  vazas:e.vazas.map(v=>({timeVencedor:v.timeVencedor,jogadas:v.jogadas.map(j=>({jogador:j.jogador,coberta:j.coberta,carta:j.coberta||!j.carta?null:carta(j.carta)}))})),
  valorAposta:e.valorAposta,valorAceito:e.valorAceito,pedidaPor:e.pedidaPor,pendente:e.pendente,encerrada:e.encerrada,vencedor:e.vencedor,ultimoEvento:e.ultimoEvento};
}
