import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { H, SETORES, VOLTAS, W, novaPartidaEspacial, passoEspacial, pontosEspacial, type EstadoEspacial, type EventoEspacial, type ModoEspacial, type Setor } from "@/react-app/utils/games/espacial";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { quadroEspacialValido, eventosEspaciaisValidos } from "./validarSpaceRun";
import { criarCenaSpaceRun } from "./CenaSpaceRun";
import { amostrarMovimentoEspacial } from "./movimentoSpaceRun";
import { EfeitosSpaceRun, nivelEfeitosEspaciais } from "./efeitosSpaceRun";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, spriteDoAvatar } from "../../central/sprites";

/** Space Run: a apresentação 3D e o fallback leem o mesmo motor e espelho. */
export function criarMotorEspacial(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoEspacial, setor: Setor, ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Arena de Space Run");
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:10px;z-index:1";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const S = SETORES[setor];
  const palco = criarCenaSpaceRun(caixa, canvas, vagas, setor);
  let rostos: HTMLCanvasElement[] | undefined;
  const estrelas = Array.from({ length: 140 }, (_v, i) => ({ x: (i * 97.3) % W, y: (i * 53.7) % H, b: 0.3 + ((i * 7) % 10) / 14 }));
  let estado: EstadoEspacial | null = null;
  let anteriores: { x: number; y: number }[] = [];
  let pendentes: unknown[] = [];
  let w = 0, h = 0, t = 30, tempo = 0;
  const efeitos=new EfeitosSpaceRun();
  const rastro: { x: number; y: number; t: number; cor: string }[] = [];
  let faixa: { texto: string; cor: string; t: number } | null = null;

  function redimensionar() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(1, caixa.clientWidth - 8), ch = Math.max(1, caixa.clientHeight - 8);
    t = Math.max(1, Math.min(cw / W, ch / H));
    w = t * W; h = t * H;
    // ResizeObserver may fire after drawing; never clear the HUD when the buffer size is unchanged.
    const nw=Math.round(w*dpr), nh=Math.round(h*dpr);
    if(canvas.width!==nw)canvas.width=nw;if(canvas.height!==nh)canvas.height=nh;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    palco?.redimensionar(w, h);
  }
  redimensionar();
  const observador = new ResizeObserver(redimensionar);
  observador.observe(caixa);

  function efeitosDoPasso(e: EstadoEspacial) {
    efeitos.definirNivel(nivelEfeitosEspaciais(palco?.nivel()));
    for (const ev of e.eventos as EventoEspacial[]) {
      if(ev.tipo==="fim")continue;
      const n=e.naves[ev.nave];
      const soar=(somFn:()=>void,intervalo=4)=>{if(efeitos.somPermitido(ev.tipo,e.passo,intervalo))somFn();};
      if(ev.tipo==="tiro"&&n){efeitos.emitir("tiro",n.x+Math.cos(n.ang)*.5,n.y+Math.sin(n.ang)*.5);soar(()=>som.pulsoEspacial());}
      else if(ev.tipo==="explodiu"){efeitos.emitir("explodiu",ev.x,ev.y);soar(()=>som.explosao(1.5),8);ganchos.morte(ev.nave);}
      else if(ev.tipo==="atordoou"&&n){efeitos.emitir("atordoou",n.x,n.y);soar(()=>som.impactoEspacial());ganchos.vibrarLocal(ev.nave,60);}
      else if(ev.tipo==="anel"&&n){efeitos.emitir("anel",n.x,n.y);soar(()=>som.moeda());ganchos.vibrarLocal(ev.nave,20);}
      else if(ev.tipo==="chegou"){soar(()=>som.vitoria(),20);faixa={texto:`${vagas[ev.nave].nome} chegou em ${ev.lugar}º!`,cor:CORES_JOGADORES[ev.nave%8],t:0};}
      else if(ev.tipo==="rocha"){efeitos.emitir("rocha",ev.x,ev.y);soar(()=>som.bloco());}
      else if(ev.tipo==="cristal"&&n){efeitos.emitir("cristal",n.x,n.y);soar(()=>som.powerup());}
    }
  }

  return {
    slot: criarSlotNativo("espacial", [modo, setor], vagas, () => ({ estado, anteriores, tempo, faixa }), novo => { estado = novo.estado; anteriores = novo.anteriores; tempo = novo.tempo; faixa = novo.faixa; pendentes = []; palco?.reiniciar(); efeitos.limpar(); rastro.length = 0; }),
    iniciarRodada() {
      estado = novaPartidaEspacial({ modo, setor, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
      anteriores = estado.naves.map(n => ({ x: n.x, y: n.y }));
      efeitos.limpar(); rastro.length = 0; faixa = null; pendentes = []; palco?.reiniciar();
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      if (e.terminado) return { vencedor: e.vencedor, pontos: e.naves.map(n => pontosEspacial(e, n)) };
      anteriores = e.naves.map(n => ({ x: n.x, y: n.y }));
      passoEspacial(e, entradas);
      efeitosDoPasso(e);
      if (pendentes.length < 400) pendentes.push(...e.eventos);
      return e.terminado ? { vencedor: e.vencedor, pontos: e.naves.map(n => pontosEspacial(e, n)) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      const ativo = fase === "jogando";
      const visual = palco?.desenhar(e, anteriores, ativo ? alfa : 1, dt, tempo) ?? false;
      canvas.dataset.visual = visual ? "3d" : "2d";
      ctx.clearRect(0, 0, w, h);
      if (!visual) {
        ctx.fillStyle = "#020617"; ctx.fillRect(0, 0, w, h);
        for (const s of estrelas) { ctx.globalAlpha = s.b * (0.7 + Math.sin(tempo * 2 + s.x) * 0.3); ctx.fillStyle = "#e0f2fe"; ctx.fillRect(s.x * t, s.y * t, 2, 2); }
        ctx.globalAlpha = 1;
        for (const p of S.planetas) {
          const g = ctx.createRadialGradient(p.x * t, p.y * t, p.r * t * 0.6, p.x * t, p.y * t, p.r * t * 3);
          g.addColorStop(0, `${p.cor}40`); g.addColorStop(1, `${p.cor}00`);
          ctx.fillStyle = g; ctx.fillRect((p.x - p.r * 3) * t, (p.y - p.r * 3) * t, p.r * 6 * t, p.r * 6 * t);
          const c = ctx.createRadialGradient((p.x - p.r * 0.3) * t, (p.y - p.r * 0.3) * t, 2, p.x * t, p.y * t, p.r * t);
          c.addColorStop(0, "#ffffff"); c.addColorStop(0.15, p.cor); c.addColorStop(1, "#0f172a");
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.x * t, p.y * t, p.r * t, 0, Math.PI * 2); ctx.fill();
        }
        for (const r of e.rochas) {
          ctx.fillStyle = "#78716c"; ctx.beginPath();
          for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + r.id, rr = r.r * t * (0.8 + ((r.id * (k + 3)) % 5) / 15); ctx.lineTo(r.x * t + Math.cos(a) * rr, r.y * t + Math.sin(a) * rr); }
          ctx.closePath(); ctx.fill();
        }
        for (const c of e.cristais) {
          ctx.save(); ctx.translate(c.x * t, c.y * t); ctx.rotate(tempo * 2 + c.id);
          ctx.fillStyle = "#22d3ee"; ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.moveTo(0, -t * 0.3); ctx.lineTo(t * 0.2, 0); ctx.lineTo(0, t * 0.3); ctx.lineTo(-t * 0.2, 0); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 3;
        for (const x of e.tiros) { ctx.beginPath(); ctx.moveTo(x.x * t, x.y * t); ctx.lineTo((x.x - x.vx * 0.6) * t, (x.y - x.vy * 0.6) * t); ctx.stroke(); }
      }
      if (e.modo === "corrida") {
        const indices = new Map<string, number[]>();
        S.aneis.forEach(([x,y], i) => {
          const chave = x + "/" + y, junto = indices.get(chave) ?? [];
          junto.push(i); indices.set(chave,junto);
        });
        for (const junto of indices.values()) {
          const proximo = junto.find(i => e.naves.some(n => !n.bot && n.terminouEm === null && n.anel % S.aneis.length === i));
          const i = proximo ?? junto[0], [x,y] = S.aneis[i];
          if (!visual) {
            ctx.strokeStyle = proximo !== undefined ? "#facc15" : "rgba(250,204,21,.35)";
            ctx.lineWidth = proximo !== undefined ? 4 : 2;
            ctx.beginPath(); ctx.arc(x*t,y*t,t*1.1,0,Math.PI*2); ctx.stroke();
          }
          const rotulo = i === 0 ? "🏁" : proximo === undefined ? junto.join("/") : String(i);
          ctx.font = "800 "+Math.max(10,t*.51)+"px system-ui";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = proximo !== undefined ? "#fff0ad" : "#c5c9d2";
          ctx.fillText(rotulo,x*t,y*t);
        }
      }
      efeitos.definirNivel(nivelEfeitosEspaciais(visual?palco?.nivel():undefined));
      efeitos.desenhar(ctx,t,ativo?dt:0);
      const rotulos:{x:number;y:number;meia:number;altura:number}[]=[];
      e.naves.forEach((n, i) => {
        if (e.passo < n.explodidaAte || n.terminouEm !== null && e.modo === "corrida" && e.passo - n.terminouEm > 60) return;
        const a = anteriores[i] ?? n;
        const pos = amostrarMovimentoEspacial(a, n, ativo ? alfa : 1);
        const px = pos.x * t, py = pos.y * t;
        if (!visual) {
          rostos ??= vagas.map(v => spriteDoAvatar(v.avatar, `rosto-${JSON.stringify(v.avatar)}`));
          const cor = CORES_JOGADORES[i % 8];
          if (Math.hypot(n.vx, n.vy) > 0.05) rastro.push({ x: px, y: py, t: 0, cor });
          ctx.save(); ctx.translate(px, py); ctx.rotate(n.ang);
          ctx.fillStyle = cor;
          ctx.beginPath(); ctx.moveTo(t * 0.6, 0); ctx.lineTo(-t * 0.45, -t * 0.38); ctx.lineTo(-t * 0.25, 0); ctx.lineTo(-t * 0.45, t * 0.38); ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(rostos[i], px - t * 0.25, py - t * 0.25, t * 0.5, t * 0.5);
          if (e.passo < n.atordoadaAte) { ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, t * 0.7, 0, Math.PI * 2); ctx.stroke(); }
        }
        // A mesma identificação nos dois renderizadores. Nome não é recortado na borda.
        const nome=vagas[i].nome||"Jogador";
        const fonte=Math.max(10,Math.min(19,t*.43)), maxNome=Math.min(w*.30,160);
        ctx.font="800 "+fonte+"px system-ui";
        const escala=Math.min(1,maxNome/Math.max(1,ctx.measureText(nome).width));
        ctx.font="800 "+Math.max(1,fonte*escala)+"px system-ui";
        const meia=Math.min(maxNome,ctx.measureText(nome).width)/2+3;
        const pxNome=Math.max(meia,Math.min(w-meia,px));
        const alturaNome=Math.max(9,fonte*escala)+3;
        const limiteSuperior=Math.min(h/2,Math.max(20,t*.81)+alturaNome);
        const yBase=py<limiteSuperior+alturaNome?py+Math.max(12,t*.92):py-Math.max(9,t*.88);
        const limitarY=(v:number)=>Math.max(limiteSuperior,Math.min(h-alturaNome/2,v));
        const alternativas=[yBase,yBase-alturaNome,yBase+alturaNome*2,yBase-alturaNome*2,yBase+alturaNome*3].map(limitarY);
        const pyNome=alternativas.find(y=>rotulos.every(r=>Math.abs(pxNome-r.x)>=meia+r.meia||Math.abs(y-r.y)>=(alturaNome+r.altura)/2))??limitarY(yBase);
        rotulos.push({x:pxNome,y:pyNome,meia,altura:alturaNome});
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="#0a162a";
        ctx.strokeText(nome,pxNome,pyNome,maxNome);ctx.fillStyle=CORES_JOGADORES[i%8];ctx.fillText(nome,pxNome,pyNome,maxNome);
      });
      for (let k = rastro.length - 1; k >= 0; k--) {
        const r = rastro[k]; r.t += dt;
        if (r.t > 0.35 || rastro.length > 300) { rastro.splice(k, 1); continue; }
        ctx.globalAlpha = 0.5 * (1 - r.t / 0.35); ctx.fillStyle = r.cor; ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
      }
      ctx.globalAlpha = 1;
      ctx.font = `900 ${Math.max(12, t * 0.55)}px system-ui`; ctx.textAlign = "center"; ctx.fillStyle = "#e0f2fe";
      const resto = Math.max(0, Math.ceil((e.duracao - e.passo) / 60));
      const topo = e.modo === "corrida" ? `${VOLTAS} voltas pelos anéis · ${resto} s` : `${e.modo === "asteroides" ? "☄️ Asteroides" : "💎 Coleta"} · ${resto} s`;
      const lw = ctx.measureText(topo).width + 16;
      ctx.fillStyle="#071124d9"; ctx.fillRect((w-lw)/2,4,lw,Math.max(18,t*.81));
      ctx.fillStyle="#e0f2fe"; ctx.textBaseline="middle";
      ctx.fillText(topo,w/2,Math.max(12,t*.56));

      if (faixa) {
        faixa.t += dt;
        if (faixa.t > 2) faixa = null;
        else { ctx.globalAlpha = Math.min(1, (2 - faixa.t) * 2); ctx.font = `900 ${Math.max(16, t * 0.8)}px system-ui`; ctx.fillStyle = faixa.cor; ctx.fillText(faixa.texto, w / 2, h * 0.25); ctx.globalAlpha = 1; }
      }
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      const n = SETORES[e.setor].aneis.length;
      return {
        tempo: Math.max(0, Math.ceil((e.duracao - e.passo) / 60)),
        jogadores: e.naves.map(x => ({
          vivo: e.passo >= x.explodidaAte,
          texto: e.modo === "corrida" ? (x.terminouEm !== null ? `chegou ${e.chegada.indexOf(x.id) + 1}º` : `volta ${Math.min(VOLTAS, x.volta + 1)} · anel ${x.anel % n}`) : e.modo === "coleta" ? `💎 ${x.cristais}` : `${x.pontos} pts`,
        })),
      };
    },
    redimensionar,
    destruir() { observador.disconnect(); palco?.destruir(); canvas.remove(); },
    quadro() { return estado ? serializar({ ...estado, eventos: [] }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const quadro = desserializar(s);
      if (!quadroEspacialValido(quadro, modo, setor, vagas.length)) return;
      const anterior=estado;
      // O espelho só desenha o estado serializado; não executa passoEspacial nem sorteio.
      const e = quadro as EstadoEspacial;
      if (anterior && e.passo < anterior.passo) { palco?.reiniciar(); efeitos.limpar(); rastro.length = 0; faixa = null; }
      anteriores = (anterior && e.passo >= anterior.passo ? anterior : e).naves.map(n => ({ x: n.x, y: n.y }));
      estado = e;
      e.eventos = anterior && e.passo===anterior.passo ? [] : eventosEspaciaisValidos(eventos.map(x => desserializar(x)), vagas.length, setor);
      efeitosDoPasso(e);
    },
  };
}
