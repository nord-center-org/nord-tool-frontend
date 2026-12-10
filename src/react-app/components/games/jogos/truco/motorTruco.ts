import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { aplicarAcaoTruco, criarEstadoTruco, forcaCartaTruco, proximaMaoTruco, type EstadoTruco, type VarianteTruco } from "@/react-app/utils/games/truco";
import { rng, type Entrada } from "@/react-app/utils/games/bombas";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, FimRodada, GanchosMotor, InfoPlacar, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

const COR_NAIPE = { paus: "#2563eb", copas: "#dc2626", espadas: "#475569", ouros: "#d97706" } as const;
const NOMES_NAIPE = { paus: "♣", copas: "♥", espadas: "♠", ouros: "♦" } as const;
const TEMPO_LIMITE = 180 * 60;

export function criarMotorTruco(caixa: HTMLDivElement, vagas: VagaJogo[], modo: VarianteTruco | "rapido", ganchos: GanchosMotor): MotorJogo {
  const variante: VarianteTruco = modo === "mineiro" ? "mineiro" : "paulista";
  const alvo = modo === "rapido" ? 6 : 12;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Mesa de Truco Nord");
  canvas.className = "rounded-xl";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let w = 1, h = 1, dpr = 1, passo = 0, semente = (Date.now() >>> 0) || 1, rand = rng(semente);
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
  function redimensionar() {
    const r = caixa.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(320, r.width); h = Math.max(260, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function iniciarRodada() {
    passo = 0; semente = (Date.now() >>> 0) || 1; rand = rng(semente);
    estado = criarEstadoTruco({ semente, variante, jogadores: seats(vagas.length), alvo });
    selecionadas = Array.from({ length: 8 }, () => 0); fimMaoEm = 0; terminou = null; privados.clear(); eventos = [];
    entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null }));
    pensaEm = Array.from({ length: 8 }, () => 0);
  }
  function indexLocal() { return Math.max(0, vagas.findIndex(v => v.bot === null)); }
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
    if (!pensaEm[i]) pensaEm[i] = passo + delay;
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
  function carta(x: number, y: number, c: { valor: string; naipe: string } | null, largura: number, altura: number, fundo = "#f8fafc") {
    ctx.fillStyle = fundo; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, largura, altura, 8); ctx.fill(); ctx.stroke();
    if (!c) { ctx.fillStyle = "#1e3a8a"; ctx.fillRect(x + 5, y + 5, largura - 10, altura - 10); ctx.strokeStyle = "#93c5fd"; ctx.strokeRect(x + 9, y + 9, largura - 18, altura - 18); return; }
    const cor = COR_NAIPE[c.naipe as keyof typeof COR_NAIPE] ?? "#334155";
    ctx.fillStyle = cor; ctx.font = "900 " + Math.floor(altura * 0.28) + "px system-ui"; ctx.textAlign = "center";
    ctx.fillText(c.valor, x + largura / 2, y + altura * 0.48);
    ctx.font = "900 " + Math.floor(altura * 0.33) + "px system-ui"; ctx.fillText(NOMES_NAIPE[c.naipe as keyof typeof NOMES_NAIPE] ?? "•", x + largura / 2, y + altura * 0.82);
  }
  function desenhar(_alfa: number, _dt: number, _fase: FasePartida, _vencedor: number | null) {void _alfa;void _dt;void _fase;void _vencedor;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#172554"); bg.addColorStop(1, "#020617");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#14532d"; ctx.beginPath(); ctx.ellipse(w * .5, h * .52, w * .42, h * .34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#86efac"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px system-ui"; ctx.textAlign = "center";
    ctx.fillText("TRUCO", w * .5, 28);
    ctx.font = "bold 15px system-ui"; ctx.fillText(estado.ultimoEvento, w * .5, 52);
    ctx.font = "900 26px system-ui"; ctx.fillText(estado.placar[0] + "  —  " + estado.placar[1], w * .5, h * .2);
    ctx.font = "bold 13px system-ui"; ctx.fillText("Aposta: " + estado.valorAposta + (estado.pendente ? " · RESPONDA" : " tentos"), w * .5, h * .25);
    const max = estado.jogadores, radiusX = w * .31, radiusY = h * .23;
    for (let i = 0; i < max; i++) {
      const ang = -Math.PI / 2 + Math.PI * 2 * i / max;
      const x = w * .5 + Math.cos(ang) * radiusX, y = h * .5 + Math.sin(ang) * radiusY;
      const active = estado.proximo === i;
      ctx.fillStyle = i % 2 ? "#fb7185" : "#38bdf8"; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = active ? "#facc15" : "#e2e8f0"; ctx.lineWidth = active ? 4 : 1; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui";
      ctx.fillText(nome(i) + (bot(i) ? " · CPU" : ""), x, y + 34);
      ctx.font = "12px system-ui"; ctx.fillText(estado.maos[i].length + " cartas", x, y + 49);
    }
    const largura = Math.min(48, w * .07), altura = Math.min(66, h * .18);
    const vaza = estado.vazas[estado.vazas.length - 1];
    if (vaza) vaza.jogadas.forEach((j, k) => {
      const x = w * .5 + ((k - (vaza.jogadas.length - 1) / 2) * (largura + 7)) - largura / 2;
      carta(x, h * .39, j.carta, largura, altura, j.carta ? "#f8fafc" : "#cbd5e1");
    });
    const local = indexLocal(), mao = estado.maos[local] ?? [];
    const cw = Math.min(64, (w * .72) / Math.max(1, mao.length)), ch = Math.min(92, h * .24);
    const inicio = w * .5 - (cw * mao.length) / 2;
    mao.forEach((c, i) => carta(inicio + i * cw, h - ch - (i === selecionadas[local] ? 24 : 10), c, cw - 5, ch));
    if (estado.pendente) {
      ctx.fillStyle = "#facc15"; ctx.font = "900 16px system-ui"; ctx.fillText("A: aceitar   ·   B: subir   ·   ↓ correr", w * .5, h * .31);
    } else {
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 13px system-ui"; ctx.fillText("←/→ escolher · A jogar · B pedir Truco", w * .5, h * .88);
    }
  }
  redimensionar();
  return {
    slot: criarSlotNativo("truco", [modo], vagas, () => ({ estado, passo, semente, rand, selecionadas, fimMaoEm, terminou, entradasAnt, pensaEm, ultimoPlacar }), novo => { estado = novo.estado; passo = novo.passo; semente = novo.semente; rand = novo.rand; selecionadas = novo.selecionadas; fimMaoEm = novo.fimMaoEm; terminou = novo.terminou; entradasAnt = novo.entradasAnt; pensaEm = novo.pensaEm; ultimoPlacar = novo.ultimoPlacar; privados.clear(); eventos = []; }),
    iniciarRodada, passo: passoJogo, desenhar,
    placar(): InfoPlacar {
      const restante = Math.max(0, TEMPO_LIMITE - passo);
      return { tempo: Math.ceil(restante / 60), alerta: restante < 15 * 60, jogadores: Array.from({ length: vagas.length }, (_, i) => ({ vivo: true, texto: "Time " + (i % 2 + 1) + " · " + estado.placar[i % 2] })) };
    },
    redimensionar,
    quadro(para: number) {
      const maos = estado.maos.map((m, i) => i === para ? m : []);
      return serializar({ ...estado, maos, contagem: estado.maos.map(m => m.length) });
    },
    tirarEventos() { const e = eventos.map(x => serializar(x)); eventos = []; return e; },
    aplicar(s: unknown, ev: unknown[]) {
      const e = desserializar(s) as (EstadoTruco & { contagem?: number[] }) | null;
      if (!e || !Array.isArray(e.maos) || !Array.isArray(e.placar)) return;
      estado = e; eventos = ev.map(desserializar);
    },
    destruir() { canvas.remove(); },
  };
}
