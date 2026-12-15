import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { direcaoBotBatata, passoBatata, criarEstadoBatata, type EstadoBatata, type EntradaBatata } from "@/react-app/utils/games/batataQuente";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";

function vetor(e: Entrada | undefined): EntradaBatata {
  if (!e) return { x: 0, y: 0, dash: false };
  const d = e.direcao;
  const x = e.eixoX ?? (d === "direita" ? 1 : d === "esquerda" ? -1 : 0);
  const y = e.eixoY ?? (d === "baixo" ? 1 : d === "cima" ? -1 : 0);
  return { x, y, dash: e.a };
}

/** Arena de perseguição da Batata Quente, desenhada em Canvas e simulada no módulo puro de regras. */
export function criarMotorBatata(caixa: HTMLDivElement, vagas: VagaJogo[], ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Arena da Batata Quente");
  canvas.className = "rounded-lg";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const folhas = vagas.map(v => folhaDoCorpo(v.avatar, "batata-" + JSON.stringify(v.avatar)));
  let w = 1, h = 1, dpr = 1, tempo = 0, estado: EstadoBatata | null = null;
  let antes: {x:number;y:number}[] = []; let mortos = new Set<number>();
  function redimensionar() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, caixa.clientWidth - 8); h = Math.max(1, caixa.clientHeight - 8);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  redimensionar();
  const resize = new ResizeObserver(redimensionar); resize.observe(caixa);
  return {
    slot: criarSlotNativo("batata", [], vagas, () => ({ estado, antes, tempo, mortos }), novo => { estado = novo.estado; antes = novo.antes; tempo = novo.tempo; mortos = novo.mortos;  }),
    iniciarRodada() {
      estado = criarEstadoBatata({ semente: (Math.random() * 0xffffffff) >>> 0, bots: vagas.slice(1).map(v => v.bot) });
      antes = estado.jogadores.map(p => ({x:p.x,y:p.y})); mortos.clear(); tempo = 0;
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      if (e.terminou) return { vencedor: e.vencedor, pontos: e.jogadores.map(j => j.pontos) };
      antes = e.jogadores.map(p => ({x:p.x,y:p.y}));
      const input = e.jogadores.map((p,i) => p.bot ? direcaoBotBatata(e,i,e.passo) : vetor(entradas[i]));
      const {estado:proximo,eventos} = passoBatata(e,input);
      estado = proximo;
      for (const ev of eventos) if (ev.tipo === "explosao" && ev.jogador !== undefined && !mortos.has(ev.jogador)) {
        mortos.add(ev.jogador); ganchos.morte(ev.jogador);
      }
      return proximo.terminou ? { vencedor: proximo.vencedor, pontos: proximo.jogadores.map(j => j.pontos) } : null;
    },
    placar() { return { tempo: estado ? Math.ceil(estado.restante / 60) : 90, alerta: !!estado && estado.pavio < 5 * 60, jogadores: vagas.map((_,i) => ({ vivo: estado?.jogadores[i]?.vivo ?? true, texto: estado ? (estado.jogadores[i]?.vivo ? estado.jogadores[i].pontos + " pts" : "fora") : "—" })) }; },
    redimensionar,
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado; if (!e) return; tempo += dt;
      const fundo = ctx.createLinearGradient(0,0,0,h); fundo.addColorStop(0,"#082f49"); fundo.addColorStop(1,"#020617");
      ctx.fillStyle=fundo;ctx.fillRect(0,0,w,h);
      ctx.fillStyle="rgba(34,211,238,.08)";
      for(let i=0;i<12;i++){const x=(i*137+30)%w,y=(i*79+18)%h;ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle="#22d3ee";ctx.lineWidth=3;ctx.strokeRect(12,12,w-24,h-24);
      ctx.font="bold 13px system-ui";ctx.textAlign="left";ctx.fillStyle="#e2e8f0";ctx.fillText("TEMPO "+Math.ceil(e.restante/60)+"s",24,34);
      ctx.textAlign="right";ctx.fillText("EXPLOSÕES "+e.explosoes,w-24,34);
      e.jogadores.forEach((j,i)=>{
        if(!j.vivo)return;
        const a=antes[i]||j,px=(a.x+(j.x-a.x)*alfa)*w,py=(a.y+(j.y-a.y)*alfa)*h;
        const scale=Math.max(0.7,Math.min(1.5,Math.min(w,h)/420));
        desenharCorpo(ctx,folhas[i],Math.abs(j.x-a.x)>.001?(j.x>a.x?"direita":"esquerda"):"baixo","parado",tempo+i*.2,px,py,scale);
        ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillStyle=CORES_JOGADORES[i%8];ctx.fillText(vagas[i]?.nome||("P"+(i+1)),px,py-20*scale);
      });
      if(e.portador!==null){const p=e.jogadores[e.portador];if(p?.vivo){const x=p.x*w,y=p.y*h-28;ctx.save();ctx.shadowColor="#fb923c";ctx.shadowBlur=16;ctx.fillStyle="#111827";ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();ctx.restore();ctx.strokeStyle="#fde047";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+5,y-8);ctx.quadraticCurveTo(x+15,y-17,x+12,y-22);ctx.stroke();ctx.fillStyle="#fb923c";ctx.beginPath();ctx.arc(x+12,y-22,3,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 13px system-ui";ctx.fillText((e.pavio/60).toFixed(1),x,y-35);}}
      else {ctx.fillStyle="#f8fafc";ctx.textAlign="center";ctx.font="bold 20px system-ui";ctx.fillText("Próxima batata em "+(e.esperaNova/60).toFixed(1)+"s",w/2,h/2);}
      if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.68)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 28px system-ui";ctx.fillText(vencedor===null?"Fim da partida":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2);}
    },
    destruir() { resize.disconnect(); canvas.remove(); },
  };
}
