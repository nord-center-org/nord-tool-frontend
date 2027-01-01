import { LUZ_PESCARIA,feixesPescaria,atenuacaoPescaria } from "./luzPescaria";
import { escalaPorOrcamento } from "../../render/nordRender";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { desenharRotulosPesca, adicionarMensagemPesca, type MarcaPesca, type CaixaPesca } from "./visualPescaria";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import {
  LH, LW, META_SOLO, O2_MAX, PEIXES, SUPERFICIE, TEMPO, novaPartidaPescaria, passoPescaria,
  type EstadoPescaria, type EventoPescaria, type ModoPescaria, type Peixe, type TipoPeixe,
} from "@/react-app/utils/games/pescaria";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { alturaBote, criarCenaDeepFishing, posicaoSub } from "./CenaDeepFishing";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";

export const MARES = {
  tropical: { nome: "Mar tropical", ceu: ["#38bdf8", "#bae6fd"], agua: ["#0ea5e9", "#0c4a6e"], areia: "#fcd34d", alga: "#16a34a" },
  entardecer: { nome: "Entardecer", ceu: ["#f97316", "#fde68a"], agua: ["#0e7490", "#164e63"], areia: "#d6a35c", alga: "#15803d" },
  abissal: { nome: "Fossa abissal", ceu: ["#1e1b4b", "#4338ca"], agua: ["#1e3a8a", "#020617"], areia: "#475569", alga: "#0f766e" },
} as const;
export type MarPescaria = keyof typeof MARES;

const COR_PEIXE: Record<TipoPeixe, [string, string]> = {
  sardinha: ["#cbd5e1", "#64748b"], robalo: ["#a3e635", "#3f6212"], baiacu: ["#fde047", "#a16207"],
  atum: ["#60a5fa", "#1e3a8a"], tubarao: ["#94a3b8", "#334155"], aguaviva: ["rgba(244,114,182,.65)", "#f9a8d4"],
};

/** Deep fishing: renderização 3D e Canvas 2D compartilham o mesmo motor. */
export function criarMotorPescaria(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoPescaria, mar: MarPescaria, ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Mar de Deep fishing");
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:10px";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const M = MARES[mar];
  const palco = criarCenaDeepFishing(caixa, canvas, vagas, mar);
  type Pos = { x: number; y: number };
  let anteriores: Pos[] = [];
  let peixesAntes = new Map<number, Pos>();
  let folhas: HTMLCanvasElement[] | undefined;
  function capturar(e: EstadoPescaria | null) {
    anteriores = e?.jogadores.map(({x,y}) => ({x,y})) ?? [];
    peixesAntes = new Map(e?.peixes.map(({id,x,y}) => [id,{x,y}]) ?? []);
  }
  let estado: EstadoPescaria | null = null;
  let pendentes: unknown[] = [];
  let w = 0, h = 0, t = 20, tempo = 0;
  const bolhas: { x: number; y: number; t: number; r: number }[] = [];
  const textos: { x: number; y: number; texto: string; cor: string; t: number }[] = [];
  let faixa: { texto: string; cor: string; t: number } | null = null;

  function redimensionar() {
    const cw = Math.max(1, caixa.clientWidth - 8), ch = Math.max(1, caixa.clientHeight - 8);
    t = Math.max(1, Math.min(cw / LW, ch / LH));
    w = t * LW; h = t * LH;
    const dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,1.75);
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    palco?.redimensionar(w,h);
  }
  redimensionar();
  const observador = new ResizeObserver(redimensionar);
  observador.observe(caixa);

  function texto(x: number, y: number, s: string, cor: string) { adicionarMensagemPesca(textos,{ x, y, texto: s, cor, t: 0 },w<500?12:24); }

  function efeitosDoPasso(e: EstadoPescaria) {
    for (const ev of e.eventos as EventoPescaria[]) {
      const j = "jogador" in ev ? e.jogadores[ev.jogador] : null;
      const humano = j && !vagas[j.id]?.bot;
      if (ev.tipo === "fisgou") { som.colocar(); if (humano) ganchos.vibrarLocal(ev.jogador, 80); texto(j!.x, SUPERFICIE - 1.6, "Fisgou!", "#fde047"); }
      else if (ev.tipo === "pegou") { som.moeda(); texto(j!.x, SUPERFICIE - 1.6, `${PEIXES[ev.peixe].nome} +${ev.pontos}`, CORES_JOGADORES[ev.jogador % 8]); }
      else if (ev.tipo === "arrebentou") { som.maldicao(); if (humano) ganchos.vibrarLocal(ev.jogador, 160); texto(j!.x, SUPERFICIE - 1.6, "A linha arrebentou!", "#f87171"); }
      else if (ev.tipo === "escapou") { som.clique(); texto(j!.x, SUPERFICIE - 1.6, "Escapou…", "#e2e8f0"); }
      else if (ev.tipo === "arpao") som.arremesso();
      else if (ev.tipo === "acertou") { som.chute(); if (ev.matou) texto(ev.x, ev.y - 0.8, `${PEIXES[ev.peixe].nome}!`, "#fde047"); }
      else if (ev.tipo === "tesouro") { som.powerup(); texto(ev.x, ev.y - 0.8, `+${ev.valor} na carga`, "#fbbf24"); }
      else if (ev.tipo === "entregou") { som.moeda(); texto(j!.x, SUPERFICIE - 1.4, `+${ev.valor}`, CORES_JOGADORES[ev.jogador % 8]); }
      else if (ev.tipo === "ferido") { som.explosao(0.4); if (humano) ganchos.vibrarLocal(ev.jogador, 120); texto(j!.x, j!.y - 1, ev.por === "tubarao" ? "Mordida! −30 O₂" : "Queimou! −18 O₂", "#f87171"); }
      else if (ev.tipo === "afogou") { som.morte(); ganchos.morte(ev.jogador); faixa = { texto: `${nomeDaVagaJogo(vagas,ev.jogador)} ficou sem ar!`, cor: CORES_JOGADORES[ev.jogador % 8], t: 0 }; }
      else if (ev.tipo === "impulso") { for (let k = 0; k < 5; k++) bolhas.push({ x: j!.x - j!.olhando * 0.6, y: j!.y + (Math.random() - 0.5) * 0.4, t: 0, r: 0.1 + Math.random() * 0.1 }); }
    }
  }

  function peixe(p: Peixe) {
    const [c1, c2] = COR_PEIXE[p.tipo];
    const r = PEIXES[p.tipo].raio * t;
    const x = p.x * t, y = p.y * t;
    if (p.tipo === "aguaviva") {
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 1.5;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.35, y); ctx.quadraticCurveTo(x + k * r * 0.35 + Math.sin(tempo * 4 + k) * 4, y + r, x + k * r * 0.35, y + r * 1.8); ctx.stroke(); }
      return;
    }
    const d = p.dir;
    const ondula = Math.sin(tempo * 10 + p.id) * r * 0.2;
    ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(x - d * r * 0.8, y); ctx.lineTo(x - d * r * 1.6, y - r * 0.6 + ondula); ctx.lineTo(x - d * r * 1.6, y + r * 0.6 + ondula); ctx.closePath(); ctx.fill();
    if (p.tipo === "tubarao") { ctx.beginPath(); ctx.moveTo(x - d * r * 0.2, y - r * 0.4); ctx.lineTo(x - d * r * 0.5, y - r * 1.1); ctx.lineTo(x + d * r * 0.3, y - r * 0.4); ctx.fill(); }
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, p.tipo === "baiacu" ? r * 0.9 : r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(x + d * r * 0.6, y - r * 0.12, Math.max(1.5, r * 0.12), 0, Math.PI * 2); ctx.fill();
  }

  return {
    slot: criarSlotNativo("pescaria", [modo, mar], vagas, () => ({ estado, tempo, faixa }), novo => { estado = novo.estado; tempo = novo.tempo; faixa = novo.faixa; pendentes = []; palco?.zerar(); capturar(estado); bolhas.length = 0; textos.length = 0; }),
    iniciarRodada() {
      estado = novaPartidaPescaria({ modo, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
      bolhas.length = 0; textos.length = 0; faixa = null; pendentes = [];
      palco?.zerar(); capturar(estado);
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      const fim = () => ({ vencedor: e.vencedor, pontos: e.jogadores.map(j => j.pontos) });
      if (e.terminado) return fim();
      capturar(e);
      const alertas=e.jogadores.map(j=>e.modo==="pescaria"?j.tensao>.75:j.oxigenio<=O2_MAX*.30);
      passoPescaria(e, entradas);
      if(e.jogadores.some((j,k)=>!vagas[k]?.bot&&!alertas[k]&&(e.modo==="pescaria"?j.tensao>.75:j.oxigenio<=O2_MAX*.30))){som.alerta();e.jogadores.forEach((j,k)=>{if(!vagas[k]?.bot&&!alertas[k]&&(e.modo==="pescaria"?j.tensao>.75:j.oxigenio<=O2_MAX*.30))ganchos.vibrarLocal(k,60);});}
      efeitosDoPasso(e);
      if (pendentes.length < 400) pendentes.push(...e.eventos);
      return e.terminado ? fim() : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      const fim = fase === "fimRodada" || fase === "fimPartida";
      const lerp = fase === "jogando" ? alfa : 1;
      const visual = palco?.desenhar(e, anteriores, peixesAntes, lerp, dt, tempo, fim, vencedor) ?? false;
      canvas.dataset.visual = visual ? "3d" : "2d";
      ctx.clearRect(0, 0, w, h);
      if (!visual) {
        const ceu = ctx.createLinearGradient(0, 0, 0, SUPERFICIE * t);
        ceu.addColorStop(0, M.ceu[0]); ceu.addColorStop(1, M.ceu[1]);
        ctx.fillStyle = ceu; ctx.fillRect(0, 0, w, SUPERFICIE * t);
        const agua = ctx.createLinearGradient(0, SUPERFICIE * t, 0, h);
        agua.addColorStop(0, M.agua[0]); agua.addColorStop(1, M.agua[1]);
        ctx.fillStyle = agua; ctx.fillRect(0, SUPERFICIE * t, w, h - SUPERFICIE * t);
        // Os mesmos feixes do shader, com gradiente suave no fallback 2D.
        const corLuz=LUZ_PESCARIA[mar].raio.join(","),y0=SUPERFICIE*t;
        for(const f of feixesPescaria(mar,tempo)){
          const x0=f.origem*w,x1=(f.origem+f.inclina)*w,l0=f.largura*w,l1=l0*2.6,g=ctx.createLinearGradient(0,y0,0,h);
          g.addColorStop(0,`rgba(${corLuz},${f.forca*.21})`);g.addColorStop(.35,`rgba(${corLuz},${f.forca*.21*atenuacaoPescaria(mar,.35)})`);g.addColorStop(1,`rgba(${corLuz},0)`);
          ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0-l0,y0);ctx.lineTo(x0+l0,y0);ctx.lineTo(x1+l1,h);ctx.lineTo(x1-l1,h);ctx.closePath();ctx.fill();
        }
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2; ctx.beginPath();
        for (let x = 0; x <= LW; x += 0.5) { const y = SUPERFICIE + Math.sin(x * 0.9 + tempo * 2) * 0.08; if (x === 0) ctx.moveTo(0, y * t); else ctx.lineTo(x * t, y * t); }
        ctx.stroke();
        // Fundo e algas.
        ctx.fillStyle = M.areia; ctx.beginPath(); ctx.moveTo(0, h);
        e.fundo.forEach((y, x) => { ctx.lineTo(x * t, y * t); ctx.lineTo((x + 1) * t, y * t); });
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = M.alga; ctx.lineWidth = 3;
        for (let x = 1.5; x < LW; x += 3.7) { const y = e.fundo[Math.floor(x)]; ctx.beginPath(); ctx.moveTo(x * t, y * t); ctx.quadraticCurveTo((x + Math.sin(tempo + x) * 0.5) * t, (y - 1) * t, (x + Math.sin(tempo * 1.3 + x) * 0.3) * t, (y - 2) * t); ctx.stroke(); }
        // Tesouros.
        for (const s of e.tesouros) {
          ctx.fillStyle = "#92400e"; ctx.fillRect((s.x - 0.4) * t, (s.y - 0.3) * t, t * 0.8, t * 0.55);
          ctx.fillStyle = "#facc15"; ctx.fillRect((s.x - 0.4) * t, (s.y - 0.1) * t, t * 0.8, t * 0.1); ctx.fillRect((s.x - 0.06) * t, (s.y - 0.2) * t, t * 0.12, t * 0.25);
        }
        for (const p of e.peixes) peixe({ ...p, ...posicaoSub(p, peixesAntes.get(p.id), lerp) });
        ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 2;
        for (const a of e.arpoes) { ctx.beginPath(); ctx.moveTo((a.x - Math.sign(a.vx) * 0.7) * t, a.y * t); ctx.lineTo(a.x * t, a.y * t); ctx.stroke(); }
      }
      const marcas:MarcaPesca[]=[],bloqueios:CaixaPesca[]=[];
      if(e.jogadores.length===1)bloqueios.push({x:w/2,y:19,largura:Math.min(w,200),altura:26});
      if(faixa&&faixa.t<2){ctx.font=`900 ${Math.max(16,t*1.1)}px system-ui`;bloqueios.push({x:w/2,y:h*.4,largura:Math.min(w,ctx.measureText(faixa.texto).width+8),altura:Math.max(20,t*1.3)});}
      // Jogadores.
      e.jogadores.forEach((j, k) => {
        const cor = CORES_JOGADORES[k % 8];
        const comemora = fim && vencedor === k;
        const pos = posicaoSub(j, anteriores[k],lerp);
        if (e.modo === "pescaria") {
          const bx = pos.x * t, by = alturaBote(tempo,k) * t;
          if (!visual) {
            folhas ??= vagas.map(v => folhaDoCorpo(v.avatar, `corpo-${JSON.stringify(v.avatar)}`));
            desenharCorpo(ctx, folhas[k], j.olhando < 0 ? "esquerda" : "direita", comemora ? "vitoria" : "parado", tempo + k * 0.3, bx, by - t * 0.2, t * 1.4);
            ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(bx - t * 1.1, by - t * 0.3); ctx.lineTo(bx + t * 1.1, by - t * 0.3); ctx.lineTo(bx + t * 0.8, by + t * 0.35); ctx.lineTo(bx - t * 0.8, by + t * 0.35); ctx.closePath(); ctx.fill();
          }
          // Vara e linha (fica vermelha quando a tensão passa de 75%).
          const px = bx + j.olhando * t * 0.92, py = by - t * 1.49;
          ctx.strokeStyle = visual ? "#775238" : "#78350f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by - t * 0.6); ctx.lineTo(px, py); ctx.stroke();
          const fisgado = j.peixe === null ? undefined : e.peixes.find(p => p.id === j.peixe);
          const alvo = fisgado ? posicaoSub(fisgado, peixesAntes.get(fisgado.id), lerp) : { x: pos.x, y: j.anzolY };
          const ax = alvo.x * t, ay = alvo.y * t;
          ctx.strokeStyle = j.tensao > 0.75 ? "#ef4444" : "rgba(255,255,255,.85)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + ax) / 2 + (1 - j.tensao) * t * .34, (py + ay) / 2 + (1 - j.tensao) * t, ax, ay); ctx.stroke();
          if (j.peixe === null) { ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, ay + t * 0.15, t * 0.15, 0, Math.PI); ctx.stroke(); ctx.fillStyle = "#f43f5e"; ctx.fillRect(bx - 2, ay - 2, 4, 4); }
          marcas.push({id:j.id,x:bx,y:by-t*1.6,cor,profundidade:Math.max(0,alvo.y-SUPERFICIE),valor:j.tensao,modo:"pescaria",fisgado:j.peixe!==null,carga:0,voltando:false});
        } else {
          if (j.voltaEm > e.passo) ctx.globalAlpha = 0.35;
          const sx = pos.x * t, sy = pos.y * t, d = j.olhando;
          if (!visual) {
            ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(sx, sy, t * 0.8, t * 0.45, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(sx - t * 0.2, sy - t * 0.75, t * 0.4, t * 0.35);
            ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.arc(sx + d * t * 0.4, sy - t * 0.05, t * 0.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#334155"; ctx.fillRect(sx - d * t * 0.95, sy - t * 0.2, t * 0.18, t * 0.4);
            if (Math.random() < 0.08 && j.y > SUPERFICIE + 0.5) bolhas.push({ x: j.x - d * 0.8, y: j.y, t: 0, r: 0.08 + Math.random() * 0.08 });
          }
          ctx.globalAlpha = 1;
          marcas.push({id:j.id,x:sx,y:sy-t*1.2,cor,profundidade:pos.y-SUPERFICIE,valor:j.oxigenio/O2_MAX,modo:"mergulho",fisgado:false,carga:j.carga,voltando:j.voltaEm>e.passo});
          if (comemora) { ctx.font = `${t}px system-ui`; ctx.fillText("🏆", sx, sy - t * 2.2); }
        }
      });
      ctx.fillStyle = "rgba(255,255,255,.5)";
      for (let k = bolhas.length - 1; k >= 0; k--) {
        const b = bolhas[k]; b.t += dt; b.y -= dt * 1.5;
        if (b.t > 1.6 || b.y < SUPERFICIE) { bolhas.splice(k, 1); continue; }
        ctx.beginPath(); ctx.arc(b.x * t, b.y * t, b.r * t, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = "800 13px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let k = textos.length - 1; k >= 0; k--) {
        const x = textos[k]; x.t += dt;
        if (x.t > 1.3) { textos.splice(k, 1); continue; }
        ctx.globalAlpha = 1 - x.t / 1.3; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.6)"; const l=Math.min(w-4,ctx.measureText(x.texto).width),px=Math.max(l/2+2,Math.min(w-l/2-2,x.x*t)),py=Math.max(8,Math.min(h-8,(x.y-x.t)*t));ctx.strokeText(x.texto,px,py,l); ctx.fillStyle = x.cor; ctx.fillText(x.texto,px,py,l);
      }
      ctx.globalAlpha = 1;
      const rotulos=desenharRotulosPesca(ctx,marcas,vagas,w,h,bloqueios);
      canvas.dataset.rotulos=String(rotulos.caixas.length);canvas.dataset.sobreposicoes=String(rotulos.sobreposicoes);canvas.dataset.fora=String(rotulos.caixas.filter(c=>c.x-c.largura/2<0||c.x+c.largura/2>w||c.y-c.altura/2<0||c.y+c.altura/2>h).length);
      if (e.jogadores.length === 1) {
        ctx.fillStyle = "rgba(15,23,42,.75)"; ctx.fillRect(w / 2 - 100, 6, 200, 26);
        ctx.fillStyle = "#e2e8f0"; ctx.fillText(`Meta: ${e.jogadores[0].pontos}/${META_SOLO[e.modo]} pontos`, w / 2, 19);
      }
      if (faixa) {
        faixa.t += dt;
        if (faixa.t > 2) faixa = null;
        else { ctx.globalAlpha = Math.min(1, (2 - faixa.t) * 2); ctx.font = `900 ${Math.max(16, t * 1.1)}px system-ui`; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,.7)"; ctx.strokeText(faixa.texto, w / 2, h * 0.4); ctx.fillStyle = faixa.cor; ctx.fillText(faixa.texto, w / 2, h * 0.4); ctx.globalAlpha = 1; }
      }
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      return {
        tempo: Math.max(0, Math.ceil((TEMPO - e.passo) / 60)),
        alerta: e.jogadores.some((j,k)=>!vagas[k]?.bot&&(e.modo==="mergulho"?j.oxigenio<=O2_MAX*.30:j.tensao>.75)),
        jogadores: e.jogadores.map(j => ({
          vivo: j.voltaEm <= e.passo,
          texto: e.modo === "pescaria" ? `🐟 ${j.capturas} · ${j.pontos} pts` : `O₂ ${Math.max(0, Math.round(j.oxigenio))} · 💰${j.carga} · ${j.pontos} pts`,
        })),
      };
    },
    redimensionar,
    destruir() { observador.disconnect(); palco?.destruir(); canvas.remove(); },
    quadro() { return estado ? serializar({ ...estado, eventos: [] }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoPescaria | null;
      if (!e || !Array.isArray(e.jogadores)) return;
      if (estado && e.passo < estado.passo) { palco?.zerar(); bolhas.length = 0; textos.length = 0; faixa = null; }
      capturar(estado && e.passo >= estado.passo ? estado : e);
      estado = e;
      e.eventos = eventos.map(x => desserializar(x)) as EventoPescaria[];
      efeitosDoPasso(e);
    },
  };
}
