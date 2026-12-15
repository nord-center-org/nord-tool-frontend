import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type {Entrada} from "@/react-app/utils/games/bombas";
import {criarEstadoParkour,entradaParkour,passoParkour,type EstadoParkour,type CursoParkour,type ModoParkour} from "@/react-app/utils/games/parkour";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
import {CORES_JOGADORES,desenharCorpo,folhaDoCorpo} from "../../central/sprites";
const CORES=["#38bdf8","#fb7185","#fbbf24","#a78bfa","#34d399","#fb923c","#f472b6","#a3e635"];
export function criarMotorParkour(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoParkour,curso:CursoParkour,g:GanchosMotor):MotorJogo{
const canvas=document.createElement("canvas");canvas.setAttribute("aria-label","Percurso de Parkour");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,"parkour-"+JSON.stringify(v.avatar)));let w=1,h=1,dpr=1,e:EstadoParkour|null=null;let penalidades=Array(vagas.length).fill(0);
function redimensionar(){dpr=Math.min(2,window.devicePixelRatio||1);w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
return{
slot: criarSlotNativo("parkour", [modo, curso], vagas, () => ({ estado: e, penalidades }), novo => { e = novo.estado; penalidades = novo.penalidades;  }),
    iniciarRodada(){e=criarEstadoParkour({jogadores:vagas.length,modo,curso,bots:vagas.map(v=>v.bot)});penalidades.fill(0);},
passo(ins:Entrada[]){if(!e)return null;const antes=e;const entradas=antes.jogadores.map((_,i)=>{const a=ins[i];return entradaParkour(a?.direcao??null,a?.eixoX,a?.a??false,a?.b??false);});e=passoParkour(antes,entradas);e.jogadores.forEach((p,i)=>{if(p.penalidade>penalidades[i])g.vibrarLocal(i,80);penalidades[i]=p.penalidade;});return e.terminou?{vencedor:e.vencedor,vencedores:modo==="coop"?e.jogadores.map((_,i)=>i):undefined,pontos:e.jogadores.map(p=>p.pontos)}:null;},
placar(){return{tempo:e?Math.ceil(e.restante/60):120,jogadores:vagas.map((_,i)=>({vivo:!e?.jogadores[i]?.terminou,texto:e?Math.floor(e.jogadores[i].x*100)+"%": "—"}))};},
redimensionar,
desenhar(_a:number,_dt:number,fase:FasePartida,vencedor:number|null){if(!e)return;const fundo=curso==="templo"?["#312e81","#0f172a"]:curso==="canyon"?["#b45309","#431407"]:["#334155","#020617"];const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,fundo[0]);grad.addColorStop(1,fundo[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);const linha=h/e.jogadores.length,esq=w*.07,dir=w*.94;
e.jogadores.forEach((p,i)=>{const y0=i*linha;ctx.fillStyle="rgba(255,255,255,.045)";ctx.fillRect(0,y0,w,linha);ctx.fillStyle="#475569";ctx.fillRect(esq,y0+linha*.78,dir-esq,linha*.12);ctx.fillStyle="#cbd5e1";ctx.fillRect(esq,y0+linha*.78,dir-esq,Math.max(2,linha*.018));const px=esq+p.x*(dir-esq),py=y0+linha*.78-p.altura*linha*1.25;ctx.fillStyle="#f8fafc";ctx.font="bold 11px system-ui";ctx.textAlign="left";ctx.fillText((vagas[i]?.nome||"P"+(i+1))+"  "+Math.floor(p.x*100)+"%",8,y0+14);
for(const c of [.3,.62,.88]){const cx=esq+c*(dir-esq);ctx.strokeStyle=p.checkpoint>=c?"#4ade80":"#94a3b8";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,y0+linha*.24);ctx.lineTo(cx,y0+linha*.78);ctx.stroke();ctx.fillStyle=p.checkpoint>=c?"#4ade80":"#e2e8f0";ctx.beginPath();ctx.arc(cx,y0+linha*.24,4,0,Math.PI*2);ctx.fill();}
for(const o of e!.obstaculos){const ox=esq+o.x*(dir-esq);if(o.tipo==="fosso"){ctx.fillStyle="#020617";ctx.beginPath();ctx.ellipse(ox,y0+linha*.82,linha*.055,linha*.06,0,0,Math.PI*2);ctx.fill();}else if(o.tipo==="muro"){ctx.fillStyle=curso==="templo"?"#a8a29e":"#64748b";ctx.fillRect(ox-5,y0+linha*.56,10,linha*.22);}else{ctx.fillStyle="#f97316";ctx.beginPath();ctx.arc(ox,y0+linha*.72,Math.max(5,linha*.07),0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fde047";ctx.beginPath();ctx.moveTo(ox-7,y0+linha*.72);ctx.lineTo(ox+7,y0+linha*.72);ctx.stroke();}}
if(!p.terminou){const escala=Math.max(.45,Math.min(1.15,linha/90));desenharCorpo(ctx,folhas[i],p.velocidade>=0?"direita":"esquerda",Math.abs(p.velocidade)>.001?"andando":"parado",e!.passo/60,px,py,escala);ctx.fillStyle=CORES_JOGADORES[i%8];ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText("P"+(i+1),px,py-12);}else{ctx.fillStyle=CORES[i%8];ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.fillText("✓ CHEGOU",px,y0+linha*.52);}
ctx.fillStyle="rgba(255,255,255,.15)";ctx.fillRect(esq,y0+linha*.96,dir-esq,3);ctx.fillStyle=CORES[i%8];ctx.fillRect(esq,y0+linha*.96,(dir-esq)*p.x,3);
});
ctx.textAlign="right";ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.fillText("TEMPO "+Math.ceil(e.restante/60)+"s",w-14,18);
if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.68)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(vencedor===null?"Fim do percurso":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2);}
},
destruir(){ro.disconnect();canvas.remove();}
};}
