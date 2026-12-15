import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoArk, entradaArk, entradaNpcArk, memoriaArkNpc, passoArk, type EstadoArk, type ModoArkanoid } from "@/react-app/utils/games/arkanoid";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

const CORES=["#38bdf8","#fb7185","#fbbf24","#a78bfa","#34d399","#fb923c","#f472b6","#a3e635"];
export function criarMotorArkanoid(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoArkanoid,ganchos:GanchosMotor):MotorJogo{
 const canvas=document.createElement("canvas");canvas.setAttribute("aria-label","Arena Quebra-Blocos");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;
 let w=1,h=1,dpr=1,estado:EstadoArk|null=null;let avisados=new Set<number>();
 function redimensionar(){dpr=Math.min(2,window.devicePixelRatio||1);w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}
 redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
 let memorias = vagas.map(() => memoriaArkNpc());
 function entrada(i:number,e:Entrada[]){
   const p = estado?.jogadores[i], nivel = vagas[i]?.bot;
   if (nivel && p && estado) return entradaNpcArk(p, estado.passo, nivel, memorias[i]);
   const a=e[i]; return entradaArk(a?.direcao,a?.eixoX,a?.a??false);
 }
 return {
  slot: criarSlotNativo("arkanoid", [modo], vagas, () => ({ estado, memorias, avisados }), novo => { estado = novo.estado; memorias = novo.memorias; avisados = novo.avisados;  }),
    iniciarRodada(){estado=criarEstadoArk({jogadores:vagas.length,modo});memorias=vagas.map(()=>memoriaArkNpc());avisados.clear();},
  passo(entradas:Entrada[]){if(!estado)return null;const antes=estado;estado=passoArk(antes,antes.jogadores.map((_,i)=>entrada(i,entradas)));for(const [i,p] of estado.jogadores.entries())if(!p.vivo&&!avisados.has(i)){avisados.add(i);ganchos.morte(i);}return estado.terminou?{vencedor:estado.vencedor,pontos:estado.jogadores.map(p=>p.pontos)}:null;},
  placar(){return{tempo:estado?Math.ceil(estado.restante/60):120,jogadores:vagas.map((_,i)=>({vivo:estado?.jogadores[i]?.vivo??true,texto:estado?stateText(estado,i):"—"}))};},
  redimensionar,
  desenhar(_alfa:number,_dt:number,fase:FasePartida,vencedor:number|null){if(!estado)return;ctx.fillStyle="#050816";ctx.fillRect(0,0,w,h);const n=estado.jogadores.length,lane=w/n;
   for(const [i,p] of estado.jogadores.entries()){ctx.save();ctx.translate(i*lane,0);ctx.fillStyle="#0f172a";ctx.fillRect(0,0,lane,h);if(n>1){ctx.strokeStyle="#334155";ctx.lineWidth=2;ctx.strokeRect(1,1,lane-2,h-2);}
    ctx.fillStyle="#cbd5e1";ctx.font="bold 12px system-ui";ctx.textAlign="left";ctx.fillText((vagas[i]?.nome||"P"+(i+1))+" · "+p.pontos+" pts",8,20);ctx.textAlign="right";ctx.fillText("♥".repeat(Math.max(0,p.vidas)),lane-8,20);
    for(const b of p.blocos){if(b.hp===0&&!b.indestrutivel)continue;const x=b.x*lane,y=b.y*h,bw=lane*.085,bh=h*.032;ctx.fillStyle=b.indestrutivel?"#64748b":b.hp>1?"#f97316":CORES[(Math.floor(b.y*100)+i)%CORES.length];ctx.fillRect(x-bw/2,y-bh/2,bw,bh);ctx.strokeStyle="rgba(255,255,255,.38)";ctx.strokeRect(x-bw/2,y-bh/2,bw,bh);if(b.hp>1&&!b.indestrutivel){ctx.fillStyle="#fff";ctx.font="10px system-ui";ctx.textAlign="center";ctx.fillText(String(b.hp),x,y+3);}}
    ctx.fillStyle="#e2e8f0";ctx.shadowColor="#22d3ee";ctx.shadowBlur=10;ctx.fillRect((p.paddle-p.largura/2)*lane,h*.91,p.largura*lane,h*.018);ctx.shadowBlur=0;
    for(const ball of p.bolas){ctx.fillStyle="#fef08a";ctx.shadowColor="#fde047";ctx.shadowBlur=14;ctx.beginPath();ctx.arc(ball.x*lane,ball.y*h,Math.max(4,Math.min(lane,h)*.012),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
    if(!p.vivo){ctx.fillStyle="rgba(2,6,23,.75)";ctx.fillRect(0,0,lane,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 18px system-ui";ctx.fillText("FORA",lane/2,h/2);}ctx.restore();
   }
   if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.62)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.font="bold 28px system-ui";ctx.textAlign="center";ctx.fillText(vencedor===null?"Fim da partida":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2);}
  },
  destruir(){ro.disconnect();canvas.remove();}
 };
}
function stateText(e:EstadoArk,i:number){const p=e.jogadores[i];return p?.vivo?p.pontos+" pts":"fora";}
