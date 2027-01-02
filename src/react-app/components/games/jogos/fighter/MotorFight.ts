import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type {Entrada} from "@/react-app/utils/games/bombas";
import {criarEstadoFight,entradaFight,passoFight,type EstadoFight,type ArenaFight,type ModoFight} from "@/react-app/utils/games/arenaFighter";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
import {desenharCorpo,folhaDoCorpo} from "../../central/sprites";
import { criarVisualFight3d } from "./VisualFight3d";
const TEMA:Record<ArenaFight,{ceu:[string,string];piso:string;plataforma:string;perigo:string}>={vulcao:{ceu:["#7f1d1d","#1c1917"],piso:"#44403c",plataforma:"#78716c",perigo:"#fb923c"},glaciar:{ceu:["#0c4a6e","#0f172a"],piso:"#bae6fd",plataforma:"#e0f2fe",perigo:"#38bdf8"},industria:{ceu:["#312e81","#020617"],piso:"#334155",plataforma:"#64748b",perigo:"#facc15"}};
export function criarMotorFight(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoFight,arena:ArenaFight,g:GanchosMotor):MotorJogo{
const visual=criarVisualFight3d(caixa,arena,vagas.length);
const canvas=document.createElement("canvas");canvas.style.cssText="position:absolute;inset:0;margin:auto;z-index:1;pointer-events:none;border-radius:12px";canvas.setAttribute("aria-label","Arena de Lutadores");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,"fighter-"+JSON.stringify(v.avatar)));let w=1,h=1,dpr=1,e:EstadoFight|null=null,anterior:EstadoFight|null=null;
function redimensionar(){dpr=Math.min(2,window.devicePixelRatio||1);w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);visual?.redimensionar(w,h);}redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
return{
slot: criarSlotNativo("fighter", [modo, arena], vagas, () => ({ estado: e }), novo => { e = novo.estado; anterior=e; }),
    iniciarRodada(){e=criarEstadoFight({jogadores:vagas.length,modo,arena,seed:(Math.random()*0xffffffff)>>>0,bots:vagas.map(v=>v.bot)});anterior=e;},
passo(ins:Entrada[]){if(!e)return null;const old=e.jogadores.map(p=>p.stocks);anterior=e;e=passoFight(e,e.jogadores.map((_,i)=>entradaFight(ins[i]?.direcao??null,ins[i]?.eixoX,ins[i]?.eixoY,ins[i]?.a??false,ins[i]?.b??false)));e.jogadores.forEach((p,i)=>{if(p.stocks<old[i])g.morte(i);});if(!e.terminou)return null;return{vencedor:e.vencedor,vencedores:e.vencedor===null?[]:[e.vencedor],pontos:e.jogadores.map(p=>p.pontos)};},
placar(){return{tempo:e?Math.ceil(e.restante/60):99,jogadores:vagas.map((_,i)=>({vivo:!!e&&e.jogadores[i].stocks>0,texto:e?"HP "+Math.max(0,e.jogadores[i].hp)+" · "+e.jogadores[i].stocks+" vidas · "+Math.round(e.jogadores[i].energia)+"%":"—"}))};},
redimensionar,
desenhar(alfa:number,_dt:number,fase:FasePartida,vencedor:number|null){if(!e)return;
const a=Math.max(0,Math.min(1,alfa));
const pontos=visual?.desenhar(e,anterior,a);
canvas.dataset.visual=pontos?"3d":"2d";
if(pontos){
  ctx.clearRect(0,0,w,h);
  e.jogadores.forEach((p,i)=>{
    if(p.fora)return;
    const pt=pontos[i]; if(!pt)return;
    const x=pt.x,y=Math.max(23,pt.y),tamanho=w<440?27:42;
    ctx.fillStyle="#08111f";ctx.fillRect(x-tamanho/2,y-7,tamanho,6);
    ctx.fillStyle=p.hp>50?"#7ef4a8":"#ff8299";ctx.fillRect(x-tamanho/2+1,y-6,(tamanho-2)*Math.max(0,Math.min(1,p.hp/100)),4);
    ctx.fillStyle="#3fdcf4";ctx.fillRect(x-tamanho/2,y+1,tamanho*Math.max(0,Math.min(1,p.energia/100)),2);
    ctx.textAlign="center";ctx.font="700 10px system-ui";ctx.lineWidth=3;ctx.strokeStyle="#09111f";
    const nome=nomeDaVagaJogo(vagas,i);
    ctx.strokeText(nome,x,y-10);ctx.fillStyle="#fff";ctx.fillText(nome,x,y-10);
  });
} else {
const t=TEMA[arena],bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,t.ceu[0]);bg.addColorStop(1,t.ceu[1]);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle="rgba(255,255,255,.07)";for(let i=0;i<10;i++){ctx.beginPath();ctx.arc((i*97)%w,h*.2+(i%4)*h*.07,12+i%3*4,0,Math.PI*2);ctx.fill();}
ctx.fillStyle="#0f172a";ctx.fillRect(w*.08,h*.8,w*.84,h*.16);ctx.fillStyle=t.piso;ctx.fillRect(w*.1,h*.77,w*.8,h*.06);ctx.fillStyle=t.plataforma;ctx.fillRect(w*.2,h*.57,w*.22,h*.025);ctx.fillRect(w*.58,h*.57,w*.22,h*.025);ctx.fillRect(w*.39,h*.4,w*.22,h*.025);ctx.strokeStyle=t.perigo;ctx.lineWidth=3;ctx.strokeRect(w*.08,h*.75,w*.84,h*.22);
for(const o of e.orbes){ctx.fillStyle="#facc15";ctx.shadowColor="#facc15";ctx.shadowBlur=16;ctx.beginPath();ctx.arc(w*(.5+o.x*.4),h*(.7+o.z*.18),8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
for(const b of e.projeteis){ctx.fillStyle=t.perigo;ctx.shadowColor=t.perigo;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(w*(.5+b.x*.4),h*(.7+b.z*.18-b.y*.5),7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
e.jogadores.forEach((p,i)=>{if(p.fora)return;const x=w*(.5+p.x*.4),y=h*(.7+p.z*.17-p.y*.5),scale=Math.max(.6,Math.min(1.4,h/480));ctx.globalAlpha=p.invulneravel>e!.passo&&Math.floor(e!.passo/5)%2?.45:1;desenharCorpo(ctx,folhas[i],p.vx>=0?"direita":"esquerda",Math.abs(p.vx)>.001?"andando":"parado",e!.passo/60+i*.2,x,y,scale);ctx.globalAlpha=1;ctx.fillStyle="#111827";ctx.fillRect(x-22,y-38,44,5);ctx.fillStyle=p.hp>50?"#4ade80":"#fb7185";ctx.fillRect(x-22,y-38,44*Math.max(0,p.hp/100),5);ctx.fillStyle="#38bdf8";ctx.fillRect(x-22,y-31,44*(p.energia/100),3);ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(nomeDaVagaJogo(vagas,i)+" · "+Math.round(p.dano)+"%",x,y-43);if(p.transformAte>0){ctx.strokeStyle="#facc15";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y-10,24+Math.sin(e!.passo/5)*3,0,Math.PI*2);ctx.stroke();}});
}
ctx.fillStyle="#fff";ctx.font="bold 14px system-ui";ctx.textAlign="right";ctx.fillText("TEMPO "+Math.ceil(e.restante/60)+"s",w-12,20);
if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.65)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(vencedor===null?"Empate":(vagas[vencedor]?.nome||"Lutador")+" venceu!",w/2,h/2);}
},
destruir(){ro.disconnect();visual?.destruir();canvas.remove();}
};}
