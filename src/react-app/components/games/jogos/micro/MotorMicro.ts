import type {Entrada} from "@/react-app/utils/games/bombas";
import {criarEstadoMicro,entradaMicro,passoMicro,type EstadoMicro,type ModoMicro,type PistaMicro} from "@/react-app/utils/games/microCorrida";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
import {CORES_JOGADORES,desenharCorpo,folhaDoCorpo} from "../../central/sprites";
const CORES=["#38bdf8","#fb7185","#fbbf24","#a78bfa","#34d399","#fb923c","#f472b6","#a3e635"];
export function criarMotorMicro(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoMicro,pista:PistaMicro,ganchos:GanchosMotor):MotorJogo{
const canvas=document.createElement("canvas");canvas.setAttribute("aria-label","Corrida de Micro-Pistas");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;
let w=1,h=1,dpr=1,estado:EstadoMicro|null=null;const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,"micro-"+JSON.stringify(v.avatar)));const avisados=new Set<number>();
function redimensionar(){dpr=Math.min(2,window.devicePixelRatio||1);w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
function controles(i:number,entradas:Entrada[]){const c=estado?.carros[i];if(vagas[i]?.bot&&c){const b=c;const target=[{x:.5,y:.15},{x:.82,y:.5},{x:.5,y:.85},{x:.18,y:.5}][b.checkpoint%4];const desired=Math.atan2(target.y-b.y,target.x-b.x);const turn=Math.atan2(Math.sin(desired-b.angulo),Math.cos(desired-b.angulo));return{x:Math.max(-1,Math.min(1,turn*2)),y:-.7,turbo:b.turbo>50&&Math.abs(turn)<.3};}const e=entradas[i];return entradaMicro(e?.direcao??null,e?.eixoX,e?.eixoY,e?.a??false);}
return{
 iniciarRodada(){estado=criarEstadoMicro({jogadores:vagas.length,modo,pista,bots:vagas.map(v=>v.bot?"medio":null)});avisados.clear();},
 passo(entradas:Entrada[]){if(!estado)return null;estado=passoMicro(estado,estado.carros.map((_,i)=>controles(i,entradas)));for(const [i,c]of estado.carros.entries())if(!c.vivo&&!avisados.has(i)){avisados.add(i);ganchos.morte(i);}return estado.terminou?{vencedor:estado.vencedor,pontos:estado.carros.map(c=>c.pontos)}:null;},
 placar(){return{tempo:estado?Math.ceil(estado.restante/60):90,jogadores:vagas.map((_,i)=>({vivo:estado?.carros[i]?.vivo??true,texto:estado?estado.carros[i].voltas+" voltas":"—"}))};},
 redimensionar,
 desenhar(_a:number,_dt:number,fase:FasePartida,vencedor:number|null){if(!estado)return;ctx.fillStyle=pista==="oficina"?"#854d0e":pista==="cafe"?"#92400e":"#166534";ctx.fillRect(0,0,w,h);ctx.fillStyle=pista==="oficina"?"#a16207":pista==="cafe"?"#b45309":"#15803d";ctx.fillRect(w*.025,h*.04,w*.95,h*.92);
ctx.fillStyle="#166534";ctx.beginPath();ctx.ellipse(w*.5,h*.5,w*.37,h*.40,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#334155";ctx.beginPath();ctx.ellipse(w*.5,h*.5,w*.30,h*.32,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=pista==="oficina"?"#64748b":pista==="cafe"?"#65a30d":"#84cc16";ctx.beginPath();ctx.ellipse(w*.5,h*.5,w*.22,h*.23,0,0,Math.PI*2);ctx.fill();
ctx.setLineDash([10,10]);ctx.strokeStyle="#fef3c7";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(w*.5,h*.5,w*.30,h*.32,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
if(pista==="oficina"){ctx.fillStyle="#fef3c7";ctx.fillRect(w*.03,h*.08,w*.10,h*.05);ctx.fillStyle="#7c2d12";ctx.fillRect(w*.84,h*.83,w*.11,h*.06);}else if(pista==="cafe"){ctx.fillStyle="#d6d3d1";ctx.beginPath();ctx.arc(w*.12,h*.18,Math.min(w,h)*.055,0,Math.PI*2);ctx.fill();ctx.fillStyle="#713f12";ctx.fillRect(w*.82,h*.12,w*.10,h*.14);}else{ctx.fillStyle="#dc2626";ctx.fillRect(w*.43,h*.07,w*.14,h*.04);ctx.fillRect(w*.43,h*.89,w*.14,h*.04);}
const start=ctx.createLinearGradient(0,h*.14,0,h*.2);start.addColorStop(0,"#fff");start.addColorStop(1,"#94a3b8");ctx.fillStyle=start;ctx.fillRect(w*.49,h*.14,w*.02,h*.04);
estado.carros.forEach((c,i)=>{if(!c.vivo)return;const x=c.x*w,y=c.y*h,s=Math.max(10,Math.min(w,h)*.032);ctx.save();ctx.translate(x,y);ctx.rotate(c.angulo);ctx.fillStyle=CORES[i%8];ctx.shadowColor=CORES[i%8];ctx.shadowBlur=8;ctx.beginPath();ctx.roundRect(-s,-s*.55,s*2,s*1.1,s*.3);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#0f172a";ctx.fillRect(s*.35,-s*.35,s*.38,s*.7);ctx.restore();ctx.fillStyle=CORES_JOGADORES[i%8];ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText("P"+(i+1),x,y-s);});
ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.textAlign="left";ctx.fillText("TEMPO "+Math.ceil(estado.restante/60)+"s",14,20);
if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.6)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(vencedor===null?"Fim da corrida":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2);}
},
destruir(){ro.disconnect();canvas.remove();}
};}
