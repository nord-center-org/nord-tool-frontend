import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { ALT, ARENAS, LARG, META_MOEDAS, novaPartidaCoroa, passoCoroa, pontosCoroa, segundosRestantesCoroa, type Arena, type EstadoCoroa, type EventoCoroa, type ModoCoroa } from "@/react-app/utils/games/coroa";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { criarCenaUsurper } from "./CenaUsurper";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";
import { nomeDaVagaJogo, nomeExibicaoJogo } from "@/react-app/utils/games/nomesPartida";
import { escalaPorOrcamento } from "../../render/nordRender";
import { desenharRotulosUsurper, sobreposicoesUsurper, type MarcaUsurper } from "./visualUsurper";

export const VISUAL_ARENA: Record<Arena, { nome: string; ceu: [string, string]; plataforma: string; borda: string }> = {
  castelo: { nome: "Castelo", ceu: ["#312e81", "#0f172a"], plataforma: "#78716c", borda: "#a8a29e" },
  floresta: { nome: "Floresta", ceu: ["#14532d", "#052e16"], plataforma: "#78350f", borda: "#65a30d" },
  nuvens: { nome: "Nuvens", ceu: ["#38bdf8", "#1e3a8a"], plataforma: "#e0f2fe", borda: "#ffffff" },
};

/** Usurper: a mesma partida alimenta a cena 3D, a tela espelhada e o Canvas 2D. */
export function criarMotorCoroa(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoCoroa, arena: Arena, ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Arena de Usurper");
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:10px";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const V = VISUAL_ARENA[arena];
  const palco = criarCenaUsurper(caixa, canvas, vagas, arena);
  let folhas: HTMLCanvasElement[] | undefined;
  let estado: EstadoCoroa | null = null;
  let anteriores: { x: number; y: number }[] = [];
  let pendentes: unknown[] = [];
  let w = 0, h = 0, t = 30, tempo = 0;
  const brilhos: { x: number; y: number; vx: number; vy: number; t: number; cor: string }[] = [];
  let faixa: { texto: string; cor: string; t: number } | null = null;

  function redimensionar() {
    const cw = Math.max(1, caixa.clientWidth - 8), ch = Math.max(1, caixa.clientHeight - 8);
    t = Math.max(1, Math.min(cw / LARG, ch / ALT));
    w = t * LARG; h = t * ALT;
    const dpr = escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    palco?.redimensionar(w, h);
  }
  redimensionar();
  const tamanho = new ResizeObserver(redimensionar);
  tamanho.observe(caixa);

  function faiscas(x: number, y: number, cor: string, n = 12) {
    for (let i = 0; i < n && brilhos.length < 180; i++) { const a = Math.random() * Math.PI * 2; brilhos.push({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3 - 2, t: 0, cor }); }
  }

  function efeitosDoPasso(e: EstadoCoroa) {
    for (const ev of e.eventos as EventoCoroa[]) {
      if (ev.tipo === "pulo") som.clique();
      else if (ev.tipo === "investida") som.arremesso();
      else if (ev.tipo === "pisao") { som.chute(); ganchos.vibrarLocal(ev.em, 60); }
      else if (ev.tipo === "roubou") {
        const j = e.jogadores[ev.jogador];
        faiscas(j.x, j.y - 1.2, e.modo === "coroa" ? "#facc15" : "#f87171");
        if (e.modo === "coroa") som.powerup(); else som.alerta();
        ganchos.vibrarLocal(ev.jogador, 40);
        if (ev.de !== null) ganchos.vibrarLocal(ev.de, [40, 30, 40]);
      } else if (ev.tipo === "explodiu") {
        const j = e.jogadores[ev.jogador];
        faiscas(j.x, j.y - 0.6, "#f97316", 40); som.explosao(2); ganchos.morte(ev.jogador);
        faixa = { texto: `BUM! ${nomeDaVagaJogo(vagas,ev.jogador)} está fora`, cor: "#f97316", t: 0 };
      } else if (ev.tipo === "moeda") { som.moeda(); const j=e.jogadores[ev.jogador];
        // Espelhos anteriores enviavam a moeda descartada em x=-99.
        if(j)faiscas(ev.x>=0&&ev.x<=LARG&&ev.y>=0&&ev.y<=ALT?ev.x:j.x,ev.x>=0&&ev.x<=LARG&&ev.y>=0&&ev.y<=ALT?ev.y:j.y-.5,"#fde047",8); }
    }
  }

  function coroaDesenho(x: number, y: number, s: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = "#facc15"; ctx.shadowBlur = 12;
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.5); ctx.lineTo(-s, -s * 0.3); ctx.lineTo(-s * 0.5, s * 0.1); ctx.lineTo(0, -s * 0.6); ctx.lineTo(s * 0.5, s * 0.1); ctx.lineTo(s, -s * 0.3); ctx.lineTo(s, s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function bombaDesenho(x: number, y: number, s: number, falta: number) {
    ctx.fillStyle = "#18181b"; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#a16207"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + s * 0.5, y - s * 0.8); ctx.quadraticCurveTo(x + s, y - s * 1.5, x + s * 1.2, y - s * 1.3); ctx.stroke();
    ctx.fillStyle = Math.floor(tempo * (falta < 5 ? 10 : 4)) % 2 ? "#f97316" : "#fde047";
    ctx.beginPath(); ctx.arc(x + s * 1.2, y - s * 1.3, s * 0.3, 0, Math.PI * 2); ctx.fill();
  }

  return {
    slot: criarSlotNativo("coroa", [modo, arena], vagas, () => ({ estado, anteriores, tempo, faixa }), novo => { estado = novo.estado; anteriores = novo.anteriores; tempo = novo.tempo; faixa = novo.faixa && nomeExibicaoJogo(novo.faixa.texto,"")===novo.faixa.texto ? novo.faixa : null; pendentes = []; palco?.novo(); brilhos.length = 0; }),
    iniciarRodada() {
      estado = novaPartidaCoroa({ modo, arena, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
      anteriores = estado.jogadores.map(j => ({ x: j.x, y: j.y }));
      brilhos.length = 0; faixa = null; pendentes = []; palco?.novo();
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      if (e.terminado) return { vencedor: e.vencedor, pontos: e.jogadores.map(j => pontosCoroa(e, j)) };
      anteriores = e.jogadores.map(j => ({ x: j.x, y: j.y }));
      passoCoroa(e, entradas);
      efeitosDoPasso(e);
      if (pendentes.length < 400) pendentes.push(...e.eventos);
      return e.terminado ? { vencedor: e.vencedor, pontos: e.jogadores.map(j => pontosCoroa(e, j)) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      const ativo = fase === "jogando";
      const fim = fase === "fimRodada" || fase === "fimPartida";
      const visual = palco?.desenhar(e, anteriores, ativo ? alfa : 1, dt, tempo, fim, vencedor) ?? false;
      canvas.dataset.visual = visual ? "3d" : "2d";
      ctx.clearRect(0, 0, w, h);
      if (!visual) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, V.ceu[0]); g.addColorStop(1, V.ceu[1]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Silhuetas de fundo (torres, árvores ou nuvens), em paralaxe lenta.
        ctx.fillStyle = "rgba(255,255,255,.06)";
        for (let k = 0; k < 8; k++) {
          const x = ((k * 3.7 + tempo * 0.2) % (LARG + 4)) - 2;
          if (arena === "nuvens") { ctx.beginPath(); ctx.ellipse(x * t, (2 + (k % 3) * 2) * t, t * 2, t * 0.6, 0, 0, Math.PI * 2); ctx.fill(); }
          else ctx.fillRect(x * t, h - (4 + (k % 3) * 2) * t, t * (arena === "castelo" ? 1.6 : 0.8), (4 + (k % 3) * 2) * t);
        }
        for (const p of ARENAS[arena]) {
          ctx.fillStyle = V.plataforma; ctx.fillRect(p.x * t, p.y * t, p.w * t, t * 0.45);
          ctx.fillStyle = V.borda; ctx.fillRect(p.x * t, p.y * t, p.w * t, t * 0.1);
        }
        for (const m of e.moedas) {
          const s = Math.abs(Math.cos(tempo * 3)) * t * 0.25 + 2;
          ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.ellipse(m.x * t, m.y * t, s, t * 0.25, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (e.dono === null && e.modo === "coroa") coroaDesenho(e.coroa.x * t, (e.coroa.y + Math.sin(tempo * 3) * 0.15) * t, t * 0.4);
      }
      const marcas:MarcaUsurper[]=[];
      e.jogadores.forEach((j, i) => {
        if (j.fora) return;
        const a = anteriores[i] ?? j;
        const px = (ativo ? a.x + (j.x - a.x) * alfa : j.x) * t, py = (ativo ? a.y + (j.y - a.y) * alfa : j.y) * t;
        const atordoado = e.passo < j.atordoadoAte;
        const comemora = (fase === "fimRodada" || fase === "fimPartida") && vencedor === i;
        if (!visual) {
          folhas ??= vagas.map(v => folhaDoCorpo(v.avatar, `corpo-${JSON.stringify(v.avatar)}`));
          if (e.dono === i) {
            const aura = ctx.createRadialGradient(px, py - t * 0.7, 0, px, py - t * 0.7, t * 1.4);
            aura.addColorStop(0, e.modo === "coroa" ? "rgba(250,204,21,.45)" : "rgba(248,113,113,.4)"); aura.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = aura; ctx.fillRect(px - t * 1.5, py - t * 2.2, t * 3, t * 3);
          }
          ctx.globalAlpha = e.dono === i && e.passo < e.protegidoAte && Math.floor(e.passo / 5) % 2 ? 0.6 : 1;
          desenharCorpo(ctx, folhas[i], comemora ? "baixo" : j.olhar > 0 ? "direita" : "esquerda", comemora ? "vitoria" : Math.abs(j.vx) > 0.02 && j.noChao ? "andando" : "parado", tempo + i * 0.3, px, py, t * 1.5);
          ctx.globalAlpha = 1;
          if (atordoado) { ctx.fillStyle = "#fde047"; ctx.font = `${t * 0.4}px system-ui`; ctx.textAlign = "center"; ctx.fillText("✦ ✦", px, py - t * 1.7 + Math.sin(tempo * 10) * 2); }
          if (e.dono === i) {
            if (e.modo === "coroa") coroaDesenho(px, py - t * 1.75, t * 0.3);
            else bombaDesenho(px, py - t * 1.9, t * 0.28, (e.bombaAte - e.passo) / 60);
          }
        }
        marcas.push({id:i,x:px,y:py-t*(e.dono===i?2.4:1.68)-8,alvoY:py-t*1.1,dono:e.dono===i,acima:py-t*1.65<0});
      });
      for (let k = brilhos.length - 1; k >= 0; k--) {
        const b = brilhos[k]; b.t += dt;
        if (b.t > 0.7) { brilhos.splice(k, 1); continue; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 6 * dt;
        ctx.globalAlpha = 1 - b.t / 0.7; ctx.fillStyle = b.cor; ctx.fillRect(b.x * t - 2, b.y * t - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      // Topo: tempo e, no Pega-Pega, a contagem da bomba.
      ctx.font = `900 ${Math.max(12, t * 0.55)}px system-ui`; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      const resto = segundosRestantesCoroa(e);
      const etiquetaTopo = e.modo === "pegapega" ? `💣 explode em ${resto} s` : e.modo === "moedas" ? `🪙 ${e.jogadores[0].moedas}/${META_MOEDAS} · ${resto} s` : `👑 ${resto} s`;
      const plate = Math.min(w-4,ctx.measureText(etiquetaTopo).width + 18),topo=Math.max(0,t*.15),alturaTopo=Math.max(20,t*.75);
      const rotulos=desenharRotulosUsurper(ctx,marcas,w,h,vagas,CORES_JOGADORES,{x:w/2,y:topo+alturaTopo/2,largura:plate,altura:alturaTopo});
      canvas.dataset.rotulos=String(rotulos.length);canvas.dataset.vivos=String(marcas.length);canvas.dataset.acima=String(marcas.filter(m=>m.acima).length);
      canvas.dataset.sobreposicoes=String(sobreposicoesUsurper(rotulos));
      canvas.dataset.fora=String(rotulos.filter(r=>r.x-r.largura/2<0||r.x+r.largura/2>w||r.y-r.altura/2<0||r.y+r.altura/2>h).length);
      ctx.fillStyle = "#0b1424de";
      ctx.fillRect(w / 2 - plate / 2, topo, plate, alturaTopo);
      ctx.fillStyle = "#fff";
      ctx.fillText(etiquetaTopo, w / 2, topo+alturaTopo*.76,Math.max(1,plate-8));
      if (faixa) {
        faixa.t += dt;
        if (faixa.t > 2) faixa = null;
        else { ctx.globalAlpha = Math.min(1, (2 - faixa.t) * 2); ctx.font = `900 ${Math.max(16, t * 0.8)}px system-ui`; ctx.fillStyle = faixa.cor; ctx.fillText(faixa.texto, w / 2, h * 0.3,Math.max(1,w-12)); ctx.globalAlpha = 1; }
      }
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      return {
        tempo: segundosRestantesCoroa(e),
        alerta: e.modo === "pegapega" && e.bombaAte - e.passo < 300,
        jogadores: e.jogadores.map((j, i) => ({
          vivo: !j.fora,
          texto: e.modo === "moedas" ? `🪙 ${j.moedas}` : j.fora ? "fora" : e.modo === "pegapega" ? (e.dono === i ? "💣 com a bomba" : `${Math.floor(j.tempoCoroa / 60)} s sem bomba`) : `👑 ${(j.tempoCoroa / 60).toFixed(1)} s${e.dono === i ? " ★" : ""}`,
        })),
      };
    },
    redimensionar,
    destruir() { tamanho.disconnect(); palco?.destruir(); canvas.remove(); },
    quadro() { return estado ? serializar({ ...estado, eventos: [] }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoCoroa | null;
      if (!e || !Array.isArray(e.jogadores)) return;
      if (estado && e.passo < estado.passo) { palco?.novo(); brilhos.length = 0; faixa = null; }
      anteriores = (estado && e.passo >= estado.passo ? estado : e).jogadores.map(j => ({ x: j.x, y: j.y }));
      estado = e;
      e.eventos = eventos.map(x => desserializar(x)) as EventoCoroa[];
      efeitosDoPasso(e);
    },
  };
}
