import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type {Entrada} from "@/react-app/utils/games/bombas";
import {criarEstadoFut,entradaFut,passoFut,type EstadoFut,type CampoFut,type ModoFut} from "@/react-app/utils/games/futebolArcade";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
const TIMES=["#22d3ee","#fb7185"];
export function criarMotorFutebol(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoFut,campo:CampoFut,g:GanchosMotor):MotorJogo{
const canvas=document.createElement("canvas");canvas.setAttribute("aria-label","Campo de Futebol Arcade");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;let w=1,h=1,dpr=1,e:EstadoFut|null=null,ultimoGols:[number,number]=[0,0];
function redimensionar(){dpr=Math.min(2,window.devicePixelRatio||1);w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
function roster(){const n=Math.max(2,vagas.length);return Array.from({length:n},(_,i)=>({bot:i>=vagas.length?"medio":vagas[i].bot}));}
return{
slot: criarSlotNativo("futebol", [modo, campo], vagas, () => ({ estado: e, ultimoGols }), novo => { e = novo.estado; ultimoGols = novo.ultimoGols;  }),
    iniciarRodada(){const list=roster();e=criarEstadoFut({jogadores:list.length,modo,campo,bots:list.map(x=>x.bot)});ultimoGols=[0,0];},
passo(ins:Entrada[]){if(!e)return null;const n=e.jogadores.length;const inputs=Array.from({length:n},(_,i)=>i<vagas.length?entradaFut(ins[i]?.direcao??null,ins[i]?.eixoX,ins[i]?.eixoY,ins[i]?.a??false,ins[i]?.b??false):{x:0,y:0,chute:false,carrinho:false});e=passoFut(e,inputs);
if(e.gols[0]!==ultimoGols[0]||e.gols[1]!==ultimoGols[1]){for(const [i,p]of e.jogadores.entries())if(p.time=== (e.gols[0]>ultimoGols[0]?0:1)&&i<vagas.length)g.vibrarLocal(i,90);ultimoGols=[...e.gols];}
if(!e.terminou)return null;const time=e.gols[0]===e.gols[1]?null:(e.gols[0]>e.gols[1]?0:1);const winners=time===null?[]:e.jogadores.filter(p=>p.time===time).map(p=>p.id);return{vencedor:winners.find(i=>i<vagas.length)??null,vencedores:winners.filter(i=>i<vagas.length),time,pontos:e.jogadores.map(p=>p.pontos)};},
placar(){return{tempo:e?Math.ceil(e.restante/60):120,alerta:!!e?.golDeOuro,jogadores:vagas.map((_,i)=>({vivo:true,texto:e?("T"+(e.jogadores[i]?.time===0?"A":"B")+" "+e.gols[e.jogadores[i]?.time??0]):"—"}))};},
redimensionar,
desenhar(_a:number,_dt:number,fase:FasePartida,vencedor:number|null){if(!e)return;const x=w*.06,y=h*.09,fw=w*.88,fh=h*.82;ctx.fillStyle="#166534";ctx.fillRect(0,0,w,h);for(let k=0;k<8;k++){ctx.fillStyle=k%2?"rgba(255,255,255,.04)":"rgba(0,0,0,.035)";ctx.fillRect(x+k*fw/8,y,fw/8,fh);}
ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.strokeRect(x,y,fw,fh);ctx.beginPath();ctx.moveTo(w/2,y);ctx.lineTo(w/2,y+fh);ctx.stroke();ctx.beginPath();ctx.arc(w/2,y+fh/2,fh*.13,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#e2e8f0";ctx.fillRect(x-8,y+fh*.38,10,fh*.24);ctx.fillRect(x+fw-2,y+fh*.38,10,fh*.24);ctx.fillStyle="#f8fafc";ctx.textAlign="center";ctx.font="bold 15px system-ui";ctx.fillText(e.gols[0]+"   :   "+e.gols[1],w/2,28);ctx.font="bold 11px system-ui";ctx.fillText("TIME AZUL",w*.18,28);ctx.fillText("TIME VERMELHO",w*.82,28);
e.jogadores.forEach((p,i)=>{const px=x+p.x*fw,py=y+p.y*fh,r=Math.max(7,Math.min(w,h)*.018);ctx.fillStyle=TIMES[p.time];ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 10px system-ui";ctx.fillText(vagas[i]?.nome||"BOT",px,py-r-4);if(e!.bola.dono===i){ctx.strokeStyle="#facc15";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,r+4,0,Math.PI*2);ctx.stroke();}});
for(let side=0;side<2;side++){const gx=side===0?x+8:x+fw-8,gy=y+e.goleiros[side]*fh;ctx.fillStyle="#facc15";ctx.beginPath();ctx.arc(gx,gy,Math.max(8,fh*.025),0,Math.PI*2);ctx.fill();}
const bx=x+e.bola.x*fw,by=y+e.bola.y*fh;ctx.fillStyle="#fff";ctx.shadowColor="#fff";ctx.shadowBlur=8;ctx.beginPath();ctx.arc(bx,by,Math.max(4,Math.min(w,h)*.012),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="#fff";ctx.textAlign="right";ctx.font="bold 12px system-ui";ctx.fillText(e.golDeOuro?"GOL DE OURO":Math.ceil(e.restante/60)+" s",w-12,h-10);
if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.62)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(vencedor===null?"Empate":(vagas[vencedor]?.nome||"Time")+" venceu!",w/2,h/2);}
},
destruir(){ro.disconnect();canvas.remove();}
};}
