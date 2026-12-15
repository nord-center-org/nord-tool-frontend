import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { aplicarAcaoDomino, criarEstadoDomino, proximaRodadaDomino, temJogadaDomino, type EstadoDomino, type PontaDomino } from "@/react-app/utils/games/domino";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, FimRodada, GanchosMotor, InfoPlacar, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

const TIME_MAX = 8 * 60 * 60;
const COR_TIME = ["#38bdf8", "#fb7185"] as const;

export function criarMotorDomino(caixa: HTMLDivElement, vagas: VagaJogo[], modo: "individual" | "duplas" | "rapido", ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Mesa de Dominó Nord");
  canvas.className = "rounded-xl";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let w = 1, h = 1, dpr = 1, passo = 0, semente = (Date.now() >>> 0) || 1;
  const timeLimit = modo === "rapido" ? 150 * 60 : TIME_MAX;
  let n = seats(vagas.length), estado = criarEstadoDomino({ semente, jogadores: n, alvo: 50 });
  let selecionadas = Array.from({ length: 8 }, () => 0);
  let lados: PontaDomino[] = Array.from({ length: 8 }, () => "esquerda");
  let entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null as string | null }));
  let pensaEm = Array.from({ length: 8 }, () => 0), fimRodadaEm = 0;
  let terminou: FimRodada | null = null, eventos: unknown[] = []; const privados = new Map<number, string>();
  let ultimoEvento = "";

  function seats(q: number): 2 | 4 | 6 | 8 { return Math.max(2, Math.min(8, Math.ceil(q / 2) * 2)) as 2 | 4 | 6 | 8; }
  function nome(i: number) { return vagas[i]?.nome || ("Bot " + (i + 1)); }
  function bot(i: number) { return i >= vagas.length || vagas[i]?.bot !== null; }
  function redimensionar() {
    const r = caixa.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(320, r.width); h = Math.max(260, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function iniciarRodada() {
    passo = 0; semente = (Date.now() >>> 0) || 1; n = seats(vagas.length);
    estado = criarEstadoDomino({ semente, jogadores: n, alvo: 50 });
    selecionadas = Array.from({ length: 8 }, () => 0); lados = Array.from({ length: 8 }, () => "esquerda");
    entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null }));
    pensaEm = Array.from({ length: 8 }, () => 0); fimRodadaEm = 0; terminou = null; eventos = []; privados.clear();
  }
  function publicaMao() {
    estado.maos.forEach((mao, i) => {
      if (i >= vagas.length || vagas[i].controle === undefined) return;
      const dados = { tipo: "domino" as const, c: mao.map(p => "D:" + p.a + "-" + p.b),
        sel: Math.min(selecionadas[i], Math.max(0, mao.length - 1)), vez: estado.proximo === i,
        topo: "", cor: "r", info: estado.proximo === i ? (temJogadaDomino(mao, estado.pontas) ? "Escolha uma peça; A encaixa" : estado.monte.length ? "Sem encaixe: B compra do monte" : "Sem encaixe: B passa") : estado.ultimaAcao };
      const chave = JSON.stringify(dados);
      if (privados.get(i) !== chave) { privados.set(i, chave); ganchos.privado(i, dados); }
    });
  }
  function sortear(i: number) { const m = estado.maos[i]; return m.map((p, k) => ({ k, pontos: p.a + p.b, bucha: p.a === p.b ? 1 : 0 })).sort((a, b) => b.bucha - a.bucha || b.pontos - a.pontos)[0]?.k ?? 0; }
  function botStep(i: number) {
    const delay = vagas[i]?.bot === "dificil" ? 24 : vagas[i]?.bot === "facil" ? 72 : 45;
    if (!pensaEm[i]) pensaEm[i] = passo + delay;
    if (passo < pensaEm[i]) return;
    pensaEm[i] = 0;
    const mao = estado.maos[i];
    if (temJogadaDomino(mao, estado.pontas)) {
      const idx = sortear(i), p = mao[idx];
      const lado: PontaDomino = !estado.pontas || p.a === estado.pontas[0] || p.b === estado.pontas[0] ? "esquerda" : "direita";
      estado = aplicarAcaoDomino(estado, { tipo: "jogar", jogador: i, indice: idx, ponta: lado });
    } else if (estado.monte.length) estado = aplicarAcaoDomino(estado, { tipo: "comprar", jogador: i });
    else estado = aplicarAcaoDomino(estado, { tipo: "passar", jogador: i });
  }
  function humano(i: number, e: Entrada) {
    const ant = entradasAnt[i], dir = e.direcao;
    if (dir && dir !== ant.direcao) {
      if (dir === "esquerda" && estado.maos[i].length) selecionadas[i] = (selecionadas[i] + estado.maos[i].length - 1) % estado.maos[i].length;
      if (dir === "direita" && estado.maos[i].length) selecionadas[i] = (selecionadas[i] + 1) % estado.maos[i].length;
      if (dir === "cima" || dir === "baixo") lados[i] = lados[i] === "esquerda" ? "direita" : "esquerda";
    }
    if (e.a && !ant.a) {
      if (temJogadaDomino(estado.maos[i], estado.pontas) && estado.maos[i].length) {
        const r = aplicarAcaoDomino(estado, { tipo: "jogar", jogador: i, indice: Math.min(selecionadas[i], estado.maos[i].length - 1), ponta: lados[i] });
        if (r !== estado) estado = r;
      }
    } else if (e.b && !ant.b) {
      if (!temJogadaDomino(estado.maos[i], estado.pontas) && estado.monte.length) estado = aplicarAcaoDomino(estado, { tipo: "comprar", jogador: i });
      else if (!estado.monte.length && !temJogadaDomino(estado.maos[i], estado.pontas)) estado = aplicarAcaoDomino(estado, { tipo: "passar", jogador: i });
      else lados[i] = lados[i] === "esquerda" ? "direita" : "esquerda";
    }
    entradasAnt[i] = { a: e.a, b: e.b, direcao: dir };
  }
  function placarTime(t: number) { return estado.placar[t as 0 | 1]; }
  function terminar(): FimRodada {
    const t = estado.placar[0] === estado.placar[1] ? null : estado.placar[0] > estado.placar[1] ? 0 : 1;
    terminou = { definitiva: true, vencedor: null, ...(t === null ? {} : { time: t }), pontos: vagas.map((_v, i) => placarTime(i % 2)) };
    return terminou;
  }
  function passoJogo(entradas: Entrada[]): FimRodada | null {
    if (terminou) return null;
    passo++;
    if (passo >= timeLimit) return terminar();
    if (estado.rodadaFechada) {
      if (estado.partidaFechada) {
        terminou = { definitiva: true, vencedor: null, time: estado.vencedor, pontos: vagas.map((_v, i) => placarTime(i % 2)) };
        return terminou;
      }
      if (!fimRodadaEm) fimRodadaEm = passo + 80;
      if (passo >= fimRodadaEm) {
        semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0;
        estado = proximaRodadaDomino(estado, semente); fimRodadaEm = 0;
      }
      publicaMao(); return null;
    }
    const i = estado.proximo;
    if (bot(i)) botStep(i); else humano(i, entradas[i] ?? { direcao: null, a: false, b: false });
    publicaMao();
    if (estado.ultimaAcao !== ultimoEvento) {
      if (estado.ultimaAcao.includes("fechou") || estado.ultimaAcao.includes("trancado")) eventos.push({ tipo: "evento", texto: estado.ultimaAcao });
      ultimoEvento = estado.ultimaAcao;
    }
    return null;
  }
  function peca(x: number, y: number, a: number, b: number, cw: number, ch: number, sel = false) {
    ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = sel ? "#22d3ee" : "#0f172a"; ctx.lineWidth = sel ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + cw / 2, y + 3); ctx.lineTo(x + cw / 2, y + ch - 3); ctx.stroke();
    ctx.fillStyle = "#0f172a"; ctx.font = "900 " + Math.max(10, Math.floor(ch * .36)) + "px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(a), x + cw * .25, y + ch * .52); ctx.fillText(String(b), x + cw * .75, y + ch * .52);
  }
  function desenhar(_alfa: number, _dt: number, _fase: FasePartida, _vencedor: number | null) {void _alfa;void _dt;void _fase;void _vencedor;
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, "#365314"); grad.addColorStop(1, "#052e16");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#052e16"; ctx.beginPath(); ctx.roundRect(w * .07, h * .08, w * .86, h * .65, 28); ctx.fill();
    ctx.strokeStyle = "#bef264"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "900 20px system-ui"; ctx.fillText("MESA DE DOMINÓ", w * .5, 28);
    ctx.font = "900 24px system-ui"; ctx.fillText(estado.placar[0] + "  —  " + estado.placar[1], w * .5, h * .17);
    ctx.font = "bold 13px system-ui"; ctx.fillText(estado.ultimaAcao + " · monte " + estado.monte.length, w * .5, h * .22);
    const maxTiles = Math.min(12, estado.mesa.length), start = Math.max(0, estado.mesa.length - maxTiles);
    const cw = Math.min(70, w / 13), ch = Math.min(40, h * .12);
    if (!estado.mesa.length) {
      ctx.fillStyle = "#d9f99d"; ctx.font = "bold 16px system-ui"; ctx.fillText("Maior bucha: " + nome(estado.inicial) + " começa", w * .5, h * .48);
    } else estado.mesa.slice(start).forEach((p, j) => peca(w * .5 + (j - (maxTiles - 1) / 2) * (cw + 4) - cw / 2, h * .44, p.a, p.b, cw, ch));
    for (let i = 0; i < estado.jogadores; i++) {
      const ang = -Math.PI / 2 + Math.PI * 2 * i / estado.jogadores;
      const x = w * .5 + Math.cos(ang) * w * .35, y = h * .38 + Math.sin(ang) * h * .18;
      ctx.fillStyle = COR_TIME[i % 2]; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = estado.proximo === i ? "#facc15" : "#fff"; ctx.lineWidth = estado.proximo === i ? 4 : 1; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.fillText(nome(i) + (bot(i) ? " · CPU" : ""), x, y + 26);
      ctx.fillText(estado.maos[i].length + " peças", x, y + 40);
    }
    const local = Math.max(0, vagas.findIndex(v => v.bot === null)), mao = estado.maos[local] ?? [];
    const tileW = Math.min(68, w * .75 / Math.max(1, mao.length)), tileH = Math.min(48, h * .15);
    const left = w * .5 - mao.length * tileW / 2;
    mao.forEach((p, i) => peca(left + i * tileW, h - tileH - (i === selecionadas[local] ? 26 : 9), p.a, p.b, tileW - 4, tileH, i === selecionadas[local]));
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px system-ui";
    ctx.fillText("←/→ peça · ↑/↓ ponta · A encaixa · B compra/passa ou troca ponta", w * .5, h * .9);
  }
  redimensionar();
  return {
    slot: criarSlotNativo("domino", [modo], vagas, () => ({ estado, passo, semente, selecionadas, lados, entradasAnt, pensaEm, fimRodadaEm, terminou, ultimoEvento }), novo => { estado = novo.estado; passo = novo.passo; semente = novo.semente; selecionadas = novo.selecionadas; lados = novo.lados; entradasAnt = novo.entradasAnt; pensaEm = novo.pensaEm; fimRodadaEm = novo.fimRodadaEm; terminou = novo.terminou; ultimoEvento = novo.ultimoEvento; privados.clear(); eventos = []; }),
    iniciarRodada, passo: passoJogo, desenhar,
    placar(): InfoPlacar {
      const restante = Math.max(0, timeLimit - passo);
      return { tempo: Math.ceil(restante / 60), alerta: restante < 30 * 60, jogadores: Array.from({ length: vagas.length }, (_, i) => ({ vivo: true, texto: "Time " + (i % 2 + 1) + " · " + estado.placar[i % 2] })) };
    },
    redimensionar,
    quadro(para: number) {
      return serializar({ ...estado, maos: estado.maos.map((m, i) => i === para ? m : []), contagem: estado.maos.map(m => m.length) });
    },
    tirarEventos() { const e = eventos.map(x => serializar(x)); eventos = []; return e; },
    aplicar(s: unknown, ev: unknown[]) {
      const e = desserializar(s) as (EstadoDomino & { contagem?: number[] }) | null;
      if (!e || !Array.isArray(e.maos) || !Array.isArray(e.placar)) return;
      estado = e; eventos = ev.map(x => desserializar(x));
    },
    destruir() { canvas.remove(); },
  };
}
