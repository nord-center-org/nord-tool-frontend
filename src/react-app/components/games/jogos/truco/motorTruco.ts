import { criarMesaVisualTruco } from "./MesaVisualTruco";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { aplicarAcaoTruco, criarEstadoTruco, forcaCartaTruco, proximaMaoTruco, type EstadoTruco, type VarianteTruco } from "@/react-app/utils/games/truco";
import { rng, type Entrada } from "@/react-app/utils/games/bombas";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FimRodada, GanchosMotor, InfoPlacar, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

const TEMPO_LIMITE = 180 * 60;

export function criarMotorTruco(caixa: HTMLDivElement, vagas: VagaJogo[], modo: VarianteTruco | "rapido", ganchos: GanchosMotor): MotorJogo {
  const variante: VarianteTruco = modo === "mineiro" ? "mineiro" : "paulista";
  const alvo = modo === "rapido" ? 6 : 12;
  const privada=vagas.findIndex(v=>v.privada);
  const local=privada>=0?privada:vagas.findIndex(v=>v.bot===null&&v.controle===undefined&&v.gamepad===undefined);
  const visual=criarMesaVisualTruco(caixa,local,nome,bot);
  let passo=0,semente=(Date.now()>>>0)||1,rand=rng(semente);
  let estado = criarEstadoTruco({ semente, variante, jogadores: seats(vagas.length), alvo });
  let selecionadas = Array.from({ length: 8 }, () => 0), fimMaoEm = 0, terminou: FimRodada | null = null;
  let entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null as string | null }));
  let pensaEm = Array.from({ length: 8 }, () => 0);
  const privados = new Map<number, string>();
  let eventos: unknown[] = [];
  let ultimoPlacar = "";

  function seats(n: number): 2 | 4 | 6 | 8 { return Math.max(2, Math.min(8, Math.ceil(n / 2) * 2)) as 2 | 4 | 6 | 8; }
  function nome(i: number) { return vagas[i]?.nome || ("Bot " + (i + 1)); }
  function bot(i: number) { return i >= vagas.length || vagas[i]?.bot !== null; }
  function iniciarRodada() {
    passo = 0; semente = (Date.now() >>> 0) || 1; rand = rng(semente);
    estado = criarEstadoTruco({ semente, variante, jogadores: seats(vagas.length), alvo });
    selecionadas = Array.from({ length: 8 }, () => 0); fimMaoEm = 0; terminou = null; privados.clear(); eventos = [];
    entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null }));
    pensaEm = Array.from({ length: 8 }, () => 0);
    visual.reset();
  }
  function publicarPrivado() {
    estado.maos.forEach((mao, i) => {
      if (i >= vagas.length || vagas[i].controle === undefined) return;
      const dados = { tipo: "truco" as const, c: mao.map(c => "T:" + c.valor + ":" + c.naipe), sel: Math.min(selecionadas[i], Math.max(0, mao.length - 1)),
        vez: estado.proximo === i, topo: "", cor: "r", info: estado.pendente ? "A aposta está em " + estado.valorAposta + " tentos" : estado.proximo === i ? "A sua vez: escolha uma carta" : estado.ultimoEvento };
      const chave = JSON.stringify(dados);
      if (privados.get(i) !== chave) { privados.set(i, chave); ganchos.privado(i, dados); }
    });
  }
  function forcaBot(i: number): number {
    const m = estado.maos[i]; return m.length ? Math.max(...m.map(c => forcaCartaTruco(c, estado.variante, estado.manilha))) : 0;
  }
  function botStep(i: number) {
    const m = estado.maos[i], d = vagas[i]?.bot ?? "medio";
    const delay = d === "facil" ? 78 : d === "dificil" ? 28 : 48;
    // Tempo de pensar varia a cada jogada (e demora mais para responder a um truco), como uma pessoa.
    if (!pensaEm[i]) pensaEm[i] = passo + Math.round(delay * (.6 + rand() * .9) + (estado.pendente ? 30 : 0));
    if (passo < pensaEm[i]) return;
    pensaEm[i] = 0;
    if (estado.pendente) {
      const forca = forcaBot(i), chance = d === "dificil" ? 0.78 : d === "medio" ? 0.58 : 0.38;
      if (rand() < chance && forca >= (estado.variante === "mineiro" ? 103 : 106)) estado = aplicarAcaoTruco(estado, { tipo: "aceitar", jogador: i });
      else if (estado.valorAposta < 12 && rand() < (d === "dificil" ? 0.22 : 0.08)) estado = aplicarAcaoTruco(estado, { tipo: "pedir", jogador: i });
      else estado = aplicarAcaoTruco(estado, { tipo: "correr", jogador: i });
      return;
    }
    const forte = forcaBot(i);
    if (forte >= (estado.variante === "mineiro" ? 103 : 106) && estado.valorAposta < 12 && rand() < (d === "dificil" ? 0.11 : 0.035)) {
      estado = aplicarAcaoTruco(estado, { tipo: "pedir", jogador: i }); return;
    }
    const cartas = m.map((c, k) => ({ k, f: forcaCartaTruco(c, estado.variante, estado.manilha) })).sort((a, b) => a.f - b.f);
    const indice = d === "dificil" && estado.vazas.length > 1 ? cartas[cartas.length - 1].k : cartas[0].k;
    estado = aplicarAcaoTruco(estado, { tipo: "jogar", jogador: i, indice });
  }
  function processarHumano(i: number, e: Entrada) {
    const ant = entradasAnt[i];
    const direcao = e.direcao;
    if (direcao && direcao !== ant.direcao && (direcao === "esquerda" || direcao === "direita")) {
      const len = estado.maos[i].length;
      if (len) selecionadas[i] = (selecionadas[i] + (direcao === "direita" ? 1 : len - 1)) % len;
    }
    if (estado.pendente && direcao === "baixo" && ant.direcao !== "baixo") {
      estado = aplicarAcaoTruco(estado, { tipo: "correr", jogador: i });
    } else if (e.a && !ant.a) {
      if (estado.pendente) estado = aplicarAcaoTruco(estado, { tipo: "aceitar", jogador: i });
      else if (estado.maos[i].length) estado = aplicarAcaoTruco(estado, { tipo: "jogar", jogador: i, indice: Math.min(selecionadas[i], estado.maos[i].length - 1) });
    } else if (e.b && !ant.b) {
      if (estado.pendente && estado.valorAposta >= 12) estado = aplicarAcaoTruco(estado, { tipo: "correr", jogador: i });
      else estado = aplicarAcaoTruco(estado, { tipo: "pedir", jogador: i });
    }
    entradasAnt[i] = { a: e.a, b: e.b, direcao };
  }
  function encerrar(): FimRodada {
    const t = estado.placar[0] === estado.placar[1] ? null : estado.placar[0] > estado.placar[1] ? 0 : 1;
    const pontos = vagas.map((_v, i) => estado.placar[i % 2]);
    terminou = { definitiva: true, vencedor: null, ...(t === null ? {} : { time: t }), pontos };
    return terminou;
  }
  function passoJogo(entradas: Entrada[]): FimRodada | null {
    if (terminou) return null;
    passo++;
    if (passo >= TEMPO_LIMITE) return encerrar();
    if (estado.encerrada) {
      if (estado.vencedor !== null) {
        terminou = { definitiva: true, vencedor: null, time: estado.vencedor, pontos: vagas.map((_v, i) => estado.placar[i % 2]) };
        return terminou;
      }
      if (!fimMaoEm) fimMaoEm = passo + 75;
      if (passo >= fimMaoEm) {
        semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0; rand = rng(semente);
        estado = proximaMaoTruco(estado, semente); fimMaoEm = 0; selecionadas = Array.from({ length: 8 }, () => 0);
      }
      publicarPrivado(); return null;
    }
    const i = estado.proximo;
    if (bot(i)) botStep(i); else processarHumano(i, entradas[i] ?? { direcao: null, a: false, b: false });
    if (estado.ultimoEvento !== ultimoPlacar) {
      if (estado.ultimoEvento.includes("pediu") || estado.ultimoEvento.includes("aumentou") || estado.ultimoEvento.includes("correu") || estado.ultimoEvento.includes("vaza")) eventos.push({ tipo: "evento", texto: estado.ultimoEvento });
      ultimoPlacar = estado.ultimoEvento;
    }
    publicarPrivado();
    if (estado.encerrada && estado.vencedor === null) fimMaoEm = passo + 75;
    return null;
  }
  function desenhar(_alfa:number,dt:number){
    // Na TV com vários gamepads, a mão de quem está na vez aparece embaixo (esquema de sofá).
    const vez=estado.proximo, dono=privada<0&&!estado.encerrada&&vagas[vez]?.bot===null&&vagas[vez]?.controle===undefined?vez:local;
    visual.pintar(estado,selecionadas[dono]??-1,dt,dono);
  }
  return {
    slot: criarSlotNativo("truco", [modo], vagas, () => ({ estado, passo, semente, rand, selecionadas, fimMaoEm, terminou, entradasAnt, pensaEm, ultimoPlacar }), novo => { estado = novo.estado; passo = novo.passo; semente = novo.semente; rand = novo.rand; selecionadas = novo.selecionadas; fimMaoEm = novo.fimMaoEm; terminou = novo.terminou; entradasAnt = novo.entradasAnt; pensaEm = novo.pensaEm; ultimoPlacar = novo.ultimoPlacar; privados.clear(); eventos = []; visual.reset(); }),
    iniciarRodada, passo: passoJogo, desenhar,
    placar(): InfoPlacar {
      const restante = Math.max(0, TEMPO_LIMITE - passo);
      return { tempo: Math.ceil(restante / 60), alerta: restante < 15 * 60, jogadores: Array.from({ length: vagas.length }, (_, i) => ({ vivo: true, texto: "Time " + (i % 2 + 1) + " · " + estado.placar[i % 2] })) };
    },
    redimensionar:visual.size,
    quadro(para: number) {
      const maos = estado.maos.map((m, i) => i === para ? m : []);
      return serializar({
        ...estado,maos,contagem:estado.maos.map(m=>m.length),
        vazas:estado.vazas.map(v=>({...v,jogadas:v.jogadas.map(j=>j.coberta?{...j,carta:null}:j)})),
      });
    },
    tirarEventos() { const e = eventos.map(x => serializar(x)); eventos = []; return e; },
    aplicar(s: unknown, ev: unknown[]) {
      const e = desserializar(s) as (EstadoTruco & { contagem?: number[] }) | null;
      if (!e || !Array.isArray(e.maos) || !Array.isArray(e.placar)) return;
      estado=e;visual.contagem(e.contagem);eventos=ev.map(x=>desserializar(x));
    },
    destruir:visual.destruir,
  };
}
