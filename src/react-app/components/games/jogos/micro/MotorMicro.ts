import { distribuirRotulosMicro, type AncoraRotuloMicro } from "@/react-app/utils/games/microRotulos";
import { nomeCompactoVagaJogo, nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { som } from "../../audio/sintetizador";
import { efeitosDoPassoMicro, IntervalosSomMicro, velocidadeMicro, type EventoEfeitoMicro } from "./efeitosMicroRegras";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { classificacaoMicro, criarEstadoMicro, diferencaAngularMicro, entradaMicro, passoMicro, pontoPistaMicro, trechoMicro, PISTAS_MICRO,
  MICRO_LARGADA, MICRO_MEIA_PISTA, MICRO_SETOR, MICRO_TEMPO, MICRO_TPS, MICRO_VOLTAS,
  type CarroMicro, type EstadoMicro, type MelhoriasMicro, type ModoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

import { criarVisualMicro3d } from "./VisualMicro3d";

const CORES = ["#38bdf8", "#fb7185", "#fbbf24", "#a78bfa", "#34d399", "#fb923c", "#f472b6", "#a3e635"];
const TAU = 2 * Math.PI, AMOSTRAS = 128;
const tempoVolta = (passos: number) => (passos / MICRO_TPS).toFixed(2).replace(".", ",") + " s";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function criarMotorMicro(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoMicro, pista: PistaMicro, ganchos: GanchosMotor, mostrarHud = true, melhorias?: MelhoriasMicro, aoResultado?: (ordem: number[]) => void): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.className = "relative rounded-xl";
  canvas.setAttribute("aria-label", "Pista de Nord Grand Prix");
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const fundo = document.createElement("canvas"), terreno = fundo.getContext("2d")!;
  const tema = PISTAS_MICRO[pista];
  let w = 1, h = 1, escala = 1, ox = 0, oy = 0, dpr = 1;
  const montar = () => criarEstadoMicro({ jogadores: vagas.length, modo, pista, bots: vagas.map(v => v.bot), melhorias });
  let estado = montar(), anterior = estado;
  const visual = criarVisualMicro3d(caixa, pista, estado.carros.map(c => CORES[c.id % CORES.length]),false,()=>ganchos.acessibilidade?.().movimento===true||ganchos.acessibilidade?.().flash===true);
  let eu = Math.max(0, vagas.findIndex(v => !v.bot && v.controle === undefined && v.gamepad === undefined));
  let posicoes = classificacaoMicro(estado);
  const voz = som.criarMotorCorrida(), intervalos = new IntervalosSomMicro();
  let pendentes: {evento:EventoEfeitoMicro;passo:number;inicioTurbo:boolean}[]=[];
  const atualizar = (e: EstadoMicro) => {
    anterior = estado; estado = e; posicoes = classificacaoMicro(estado);
    if (document.hidden) return;
    for(const evento of efeitosDoPassoMicro(anterior,e)) {
      if(pendentes.length>=64)pendentes.shift();
      pendentes.push({evento,passo:e.passo,inicioTurbo:!anterior.carros[evento.id]?.impulsionando});
    }
  };
  function consumirEfeitos(ativo:boolean){
    const todos=pendentes;pendentes=[];if(!ativo)return;
    visual?.eventos(todos.map(e=>e.evento));
    for(const {evento:ev,passo,inicioTurbo} of todos){
      if(ev.id!==eu||vagas[eu]?.bot)continue;
      if(ev.tipo==="impacto"&&intervalos.permitir(ev.tipo,passo,12))som.microBatida();
      else if(ev.tipo==="turbo"&&inicioTurbo&&intervalos.permitir(ev.tipo,passo,20))som.microTurbo();
      else if(ev.tipo==="drift"&&intervalos.permitir(ev.tipo,passo,24))som.microDerrapagem();
      else if(ev.tipo==="volta"&&intervalos.permitir(ev.tipo,passo,15))som.microVolta();
    }
  }
  const reiniciarEfeitos = () => { pendentes=[]; intervalos.limpar(); voz.parar(); visual?.reiniciarMovimento(); };
  const aoOcultar = () => { if (document.hidden) { pendentes=[]; voz.parar(); } };
  document.addEventListener("visibilitychange", aoOcultar);
  const sx = (x: number) => ox + escala * x, sy = (y: number) => oy + escala * y;

  function ponto(a: number, faixa = 0) {
    const p = pontoPistaMicro(pista, a, faixa);
    return { x: sx(p.x), y: sy(p.y) };
  }

  function caminho(faixa: number) {
    terreno.beginPath();
    for (let i = 0; i <= AMOSTRAS; i++) {
      const p = ponto(MICRO_LARGADA + TAU * i / AMOSTRAS, faixa);
      if (i === 0) terreno.moveTo(p.x, p.y); else terreno.lineTo(p.x, p.y);
    }
    terreno.closePath();
  }

  function grade() {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const f = -MICRO_MEIA_PISTA + 2 * MICRO_MEIA_PISTA * i / n;
      const g = -MICRO_MEIA_PISTA + 2 * MICRO_MEIA_PISTA * (i + 1) / n;
      for (let j = 0; j < 2; j++) {
        const a = MICRO_LARGADA + .025 * j;
        const p = ponto(a, f), q = ponto(a, g), r = ponto(a + .025, g), s = ponto(a + .025, f);
        terreno.beginPath(); terreno.moveTo(p.x, p.y); terreno.lineTo(q.x, q.y);
        terreno.lineTo(r.x, r.y); terreno.lineTo(s.x, s.y); terreno.closePath();
        terreno.fillStyle = (i + j) % 2 ? "#f8fafc" : "#0f172a"; terreno.fill();
      }
    }
  }

  function desenharPista() {
    terreno.fillStyle = tema.externo; terreno.fillRect(0, 0, w, h);
    const passo = Math.max(10, escala / 24);
    terreno.fillStyle = "#ffffff12";
    for (let y = passo * .5; y < h; y += passo) for (let x = passo * .5; x < w; x += passo) terreno.fillRect(x, y, 2, 2);
    caminho(MICRO_MEIA_PISTA + .034); terreno.fillStyle = "#18302e"; terreno.fill();
    caminho(MICRO_MEIA_PISTA); terreno.fillStyle = tema.asfalto; terreno.fill();
    caminho(-MICRO_MEIA_PISTA); terreno.fillStyle = tema.grama; terreno.fill();
    const setores = tema.trechos ?? [];
    for (const t of setores) {
      const inicio = MICRO_LARGADA + TAU * t.inicio, fim = MICRO_LARGADA + TAU * t.fim;
      terreno.beginPath();
      for (let i = 0; i <= 28; i++) {
        const a = ponto(inicio + (fim - inicio) * i / 28, -MICRO_MEIA_PISTA);
        if (i === 0) terreno.moveTo(a.x, a.y); else terreno.lineTo(a.x, a.y);
      }
      for (let i = 28; i >= 0; i--) {
        const a = ponto(inicio + (fim - inicio) * i / 28, MICRO_MEIA_PISTA);
        terreno.lineTo(a.x, a.y);
      }
      terreno.closePath();
      terreno.fillStyle = t.tipo === "areia" ? "#ba8a4c" : t.tipo === "ponte" ? "#557180" : "#202837";
      terreno.fill();
    }
    for (const lado of [-1, 1]) {
      terreno.lineWidth = Math.max(3, escala * .011);
      for (let i = 0; i < AMOSTRAS; i++) {
        const p = ponto(MICRO_LARGADA + (TAU * i / AMOSTRAS), MICRO_MEIA_PISTA * lado);
        const q = ponto(MICRO_LARGADA + (TAU * (i + 1) / AMOSTRAS), MICRO_MEIA_PISTA * lado);
        terreno.strokeStyle = (i >> 1) % 2 ? tema.p2 : tema.p1;
        terreno.beginPath(); terreno.moveTo(p.x, p.y); terreno.lineTo(q.x, q.y); terreno.stroke();
      }
    }
    caminho(0);
    terreno.lineWidth = 1.5; terreno.strokeStyle = "#e2e8f04d";
    terreno.setLineDash([escala * .013, escala * .019]); terreno.stroke(); terreno.setLineDash([]);
    for (let i = 1; i <= 3; i++) for (const f of [-.056, .047]) {
      const p = ponto(MICRO_LARGADA + MICRO_SETOR * i, f), q = ponto(MICRO_LARGADA + MICRO_SETOR * i, f + .009);
      terreno.strokeStyle = "#fde68ab8"; terreno.lineWidth = 2;
      terreno.beginPath(); terreno.moveTo(p.x, p.y); terreno.lineTo(q.x, q.y); terreno.stroke();
    }
    grade();
    terreno.textAlign = "center"; terreno.textBaseline = "middle"; terreno.fillStyle = "#e2e8f0";
    terreno.font = "900 " + Math.max(11, escala * .032) + "px monospace";
    terreno.fillText("FÓRMULA 1", w * .5, h * .5 - escala * .023);
    terreno.fillStyle = "#e2e8f0b8"; terreno.font = "bold " + Math.max(8, escala * .017) + "px monospace";
    terreno.fillText("NORD GRAND PRIX", w * .5, h * .5 + escala * .024);
  }

  function redimensionar() {

    w = Math.max(1, caixa.clientWidth); h = Math.max(1, caixa.clientHeight);
    dpr = Math.min(1.75, window.devicePixelRatio || 1, Math.sqrt(2_400_000 / (w * h)));
    escala = Math.max(1, Math.min(w, h) * .98); ox = (w - escala) / 2; oy = (h - escala) / 2;
    canvas.width = fundo.width = Math.max(1, Math.round(w * dpr));
    canvas.height = fundo.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); terreno.setTransform(dpr, 0, 0, dpr, 0, 0);
    desenharPista();
    visual?.redimensionar(w, h);
  }

  // Prioriza o jogador local, mantendo cada nome legível mesmo num grid compacto.
  function rotular(ancoras: Omit<AncoraRotuloMicro, "largura">[]) {
    ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    const nomes = ancoras.map(a => {
      const nome = nomeCompactoVagaJogo(vagas, a.id);
      return { ...a, nome: a.id === eu ? nome + " •" : nome };
    });
    const rotulos = distribuirRotulosMicro(nomes.map(a => ({ ...a, largura: ctx.measureText(a.nome).width })), w, h, eu, mostrarHud && h > 110 ? 52 : 0);
    for (const r of rotulos) {
      if (Math.hypot(r.px - r.x, r.py - (r.y - r.deslocamento)) < 8) continue;
      ctx.strokeStyle = "#cbd5e188"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.px, r.py + 3); ctx.stroke();
    }
    for (const r of rotulos) {
      const nome = nomes.find(a => a.id === r.id)!.nome;
      ctx.lineWidth = 3; ctx.strokeStyle = "#0a1321";
      ctx.strokeText(nome, r.px, r.py, r.largura);
      ctx.fillStyle = r.id === eu ? "#fef3c7" : "#f8fafc";
      ctx.fillText(nome, r.px, r.py, r.largura);
    }
  }

  function carro(c: CarroMicro, a: number) {
    const p = anterior.carros[c.id] ?? c;
    const x = sx(lerp(p.x, c.x, a)), y = sy(lerp(p.y, c.y, a));
    const lado = Math.max(10, escala * .027), cor = CORES[c.id % CORES.length];
    ctx.save(); ctx.translate(x, y); ctx.rotate(p.angulo + diferencaAngularMicro(c.angulo, p.angulo) * a);
    ctx.scale(lado, lado);
    if (c.impulsionando) {
      ctx.fillStyle = "#38bdf880"; ctx.beginPath(); ctx.moveTo(-.78, -.36);
      ctx.lineTo(-2 - c.id % 3 * .13, 0); ctx.lineTo(-.78, .36); ctx.fill();
      ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.moveTo(-.7, -.16); ctx.lineTo(-1.44, 0);
      ctx.lineTo(-.7, .16); ctx.fill();
    } else if (!c.asfalto && c.acelerando) {
      ctx.fillStyle = "#dbcab477"; ctx.beginPath(); ctx.arc(-1, .12, .22, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "#02061780"; ctx.fillRect(-.88, -.49, 1.89, 1.13);
    ctx.fillStyle = "#080e1c";
    for (const v of [-.64, .43]) for (const m of [-1, 1]) ctx.fillRect(v, .35 * m - .2, .34, .40);
    ctx.fillStyle = cor;
    ctx.fillRect(-.88, -.55, .24, 1.1); ctx.fillRect(.65, -.43, .18, .86);
    ctx.beginPath(); ctx.moveTo(-.77, -.32); ctx.lineTo(-.27, -.34); ctx.lineTo(.62, -.14);
    ctx.lineTo(.95, 0); ctx.lineTo(.62, .14); ctx.lineTo(-.27, .34); ctx.lineTo(-.77, .32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(-.15, 0, .20, 0, TAU); ctx.fill();
    ctx.fillStyle = c.impacto > 5 ? "#fecaca" : "#f8fafc"; ctx.fillRect(-.23, -.1, .17, .20);
    if (c.id === eu) { ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = .065; ctx.strokeRect(-.95, -.6, 1.98, 1.20); }
    ctx.restore();
    return { id: c.id, x, y, deslocamento: lado };
  }

  function hud(c: CarroMicro) {
    const largura = Math.min(w - 128, 365), x = (w - largura) / 2;
    if (largura < 90) return;
    ctx.fillStyle = "#060d1ce8"; ctx.beginPath(); ctx.roundRect(x, 7, largura, 43, 9); ctx.fill();
    const pos = posicoes.findIndex(v => v.id === c.id) + 1;
    const volta = modo === "copa" ? String(c.voltas) : Math.min(c.voltas + 1, MICRO_VOLTAS) + "/" + MICRO_VOLTAS;
    const velocidade = Math.round(Math.hypot(c.vx, c.vy) * 23000);
    ctx.textAlign = "center"; ctx.font = "bold " + (largura < 270 ? 10 : 12) + "px monospace"; ctx.fillStyle = "#f8fafc";
    ctx.fillText(pos + "º/" + estado.carros.length + "   VOLTA " + volta + "   " + Math.ceil(estado.restante / MICRO_TPS) + "s   " + velocidade + " km/h", w / 2, 24, largura - 12);
    ctx.textAlign = "left"; ctx.fillText("TURBO", x + 10, 41);
    const barW = largura - 64;
    ctx.fillStyle = "#334155"; ctx.fillRect(x + 55, 33, barW, 7);
    ctx.fillStyle = c.impulsionando ? "#a5f3fc" : "#38bdf8"; ctx.fillRect(x + 55, 33, barW * c.turbo / 100, 7);
  }

  redimensionar();
  const ro = new ResizeObserver(redimensionar); ro.observe(caixa);
  return {
    slot: criarSlotNativo("micro", [modo, pista, melhorias], vagas, () => ({ estado, anterior, posicoes }), novo => { estado = novo.estado; anterior = novo.anterior; posicoes = novo.posicoes; reiniciarEfeitos(); }),
    iniciarRodada() { estado = montar(); anterior = estado; posicoes = classificacaoMicro(estado); reiniciarEfeitos(); },
    passo(entradas: Entrada[]) {
      atualizar(passoMicro(estado, estado.carros.map((_, i) => {
        const e = entradas[i]; return entradaMicro(e?.direcao ?? null, e?.eixoX, e?.eixoY, e?.a ?? false, e?.b ?? false);
      })));
      for (const c of estado.carros) if (c.impacto >= 10 && (anterior.carros[c.id]?.impacto ?? 0) < 10) ganchos.vibrarLocal(c.id, 22);
      if (estado.terminou && !anterior.terminou && aoResultado) {
        const vencedor = estado.vencedor;
        aoResultado(vencedor === null ? posicoes.map(c => c.id) :
          [vencedor, ...posicoes.filter(c => c.id !== vencedor).map(c => c.id)]);
      }
      return estado.terminou ? { vencedor: estado.vencedor, pontos: estado.carros.map(c => c.pontos) } : null;
    },
    placar() {
      return { tempo: Math.ceil(estado.restante / MICRO_TPS), alerta: estado.restante < 10 * MICRO_TPS,
        jogadores: estado.carros.map(c => ({ vivo: true, texto: (posicoes.findIndex(v => v.id === c.id) + 1) + "º"
          + " · " + c.voltas + (c.voltas === 1 ? " volta" : " voltas") + (c.melhorVolta == null ? "" : " · " + tempoVolta(c.melhorVolta)) })),
      };
    },
    redimensionar,
    desenhar(alpha: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const a = Math.max(0, Math.min(1, alpha));
      const ativo=fase==="jogando"&&dt>0&&!document.hidden;
      consumirEfeitos(ativo);
      ctx.clearRect(0, 0, w, h);
      const poses = visual && estado.carros.map(c => {
        const p = anterior.carros[c.id] ?? c;
        return { x: lerp(p.x, c.x, a), y: lerp(p.y, c.y, a),
          angulo: p.angulo + diferencaAngularMicro(c.angulo, p.angulo) * a,
          turbo: c.impulsionando, fora: !c.asfalto && c.acelerando, impacto: c.impacto };
      });
      if (visual && poses && visual.desenhar(poses, ativo)) {
        if (canvas.dataset.visual !== "3d") canvas.dataset.visual = "3d";
        // Só quando um prop esconde o modelo: marca direcional da vaga por cima da cena.
        for(const {id,x,y,angulo} of visual.sinalizarOcultos()) {
          ctx.save();ctx.translate(x,y);ctx.rotate(angulo);
          ctx.lineWidth=2;ctx.strokeStyle=id===eu?"#fef3c7":"#f8fafc";ctx.fillStyle=CORES[id%CORES.length];
          ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-5);ctx.lineTo(-3,0);ctx.lineTo(-6,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
        }
        rotular(poses.map(({ x, y }, id) => ({ id, ...visual.telaPara(x, y), deslocamento: Math.max(11, Math.min(28, visual.escalaTela() * .024)) })));
      } else {
        if (canvas.dataset.visual !== "2d") canvas.dataset.visual = "2d";
        ctx.drawImage(fundo, 0, 0, w, h);
        rotular(estado.carros.map(c => carro(c, a)));
      }
      const c = estado.carros[eu] ?? estado.carros[0]; if (mostrarHud) hud(c);
      voz.atualizar(velocidadeMicro(c)/.0132,c.acelerando,!!vagas[eu]&&!vagas[eu].bot&&ativo);
      const areia = c.asfalto && trechoMicro(pista, Math.atan2(c.y - .5, c.x - .5))?.tipo === "areia";
      if ((!c.asfalto || areia) && fase === "jogando") {
        ctx.textAlign = "center"; ctx.font = "bold 12px monospace";
        ctx.fillStyle = "#020617d9"; ctx.fillRect(w / 2 - 53, h - 35, 106, 25);
        ctx.fillStyle = "#fde68a"; ctx.fillText(areia ? "AREIA" : "FORA DA PISTA", w / 2, h - 18);
      }
      if (fase === "fimRodada" || fase === "fimPartida") {
        ctx.fillStyle = "#020617be"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#f8fafc"; ctx.textAlign = "center"; ctx.font = "bold 22px monospace";
        ctx.fillText(vencedor === null ? "Bandeirada final" : nomeDaVagaJogo(vagas, vencedor) + " venceu!", w / 2, h / 2, Math.max(1, w - 20));
        ctx.font = "bold 13px monospace"; ctx.fillStyle = "#bae6fd";
        if (c.melhorVolta != null) ctx.fillText("Melhor volta: " + tempoVolta(c.melhorVolta), w / 2, h / 2 + 25);
      }
    },
    quadro(para) { return { eu: para, estado }; },
    aplicar(dado) {
      const d = dado as { eu?: number; estado?: EstadoMicro } | null;
      const e = d?.estado;
      if (!e || e.pista !== pista || e.modo !== modo || !Number.isFinite(e.restante) || e.restante < 0
        || e.restante > MICRO_TEMPO || !Array.isArray(e.carros) || e.carros.length !== vagas.length
        || !e.carros.every((c, i) => c && c.id === i && [c.x, c.y, c.vx, c.vy, c.angulo, c.turbo, c.voltas, c.checkpoint].every(Number.isFinite)
          && c.x >= 0 && c.x <= 1 && c.y >= 0 && c.y <= 1 && c.turbo >= 0 && c.turbo <= 100)) return;
      if (typeof d.eu === "number" && Number.isInteger(d.eu) && d.eu >= 0 && d.eu < vagas.length) eu = d.eu;
      if (e.passo < estado.passo || e.passo - estado.passo > 60) reiniciarEfeitos();
      atualizar(e);
    },
    destruir() { ro.disconnect(); document.removeEventListener("visibilitychange", aoOcultar); voz.destruir(); visual?.destruir(); canvas.remove(); },
  };
}
