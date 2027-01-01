import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type {Entrada} from "@/react-app/utils/games/bombas";
import {criarEstadoFight,entradaFight,passoFight,type EstadoFight,type ArenaFight,type ModoFight} from "@/react-app/utils/games/arenaFighter";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
import {desenharCorpo,folhaDoCorpo} from "../../central/sprites";
import { criarVisualFight3d } from "./VisualFight3d";
import { escalaPorOrcamento } from "../../render/nordRender";
import { desenharRotulosFight, alturaCorpoFight, type MarcaFight } from "./visualFight";
import { TAM_CLIMA_FIGHT, pixelsClimaFight, deslocamentoFight, pixelsFachoFight, TAM_FACHO_FIGHT } from "./luzFight";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
const TEMA:Record<ArenaFight,{ceu:[string,string];piso:string;plataforma:string;perigo:string}>={vulcao:{ceu:["#7f1d1d","#1c1917"],piso:"#44403c",plataforma:"#78716c",perigo:"#fb923c"},glaciar:{ceu:["#0c4a6e","#0f172a"],piso:"#bae6fd",plataforma:"#e0f2fe",perigo:"#38bdf8"},industria:{ceu:["#312e81","#020617"],piso:"#334155",plataforma:"#64748b",perigo:"#facc15"}};
export function criarMotorFight(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoFight,arena:ArenaFight,g:GanchosMotor):MotorJogo{
const visual=criarVisualFight3d(caixa,arena,vagas.length);
const planos=([0,1,2] as const).map(i=>{const c=document.createElement("canvas");[c.width,c.height]=TAM_CLIMA_FIGHT;const ctx=c.getContext("2d")!;const im=ctx.createImageData(c.width,c.height),px=pixelsClimaFight(arena,i);for(let y=0;y<c.height;y++)im.data.set(px.subarray((c.height-1-y)*c.width*4,(c.height-y)*c.width*4),y*c.width*4);ctx.putImageData(im,0,0);return c;});
const facho=document.createElement("canvas");facho.width=facho.height=TAM_FACHO_FIGHT;const fctx=facho.getContext("2d")!,fim=fctx.createImageData(facho.width,facho.height);fim.data.set(pixelsFachoFight(arena));fctx.putImageData(fim,0,0);
const canvas=document.createElement("canvas");canvas.style.cssText="position:absolute;inset:0;margin:auto;z-index:1;pointer-events:none;border-radius:12px";canvas.setAttribute("aria-label","Arena de Lutadores");caixa.appendChild(canvas);const ctx=canvas.getContext("2d")!;const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,"fighter-"+JSON.stringify(v.avatar)));let w=1,h=1,dpr=1,e:EstadoFight|null=null,anterior:EstadoFight|null=null;
function redimensionar(){w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,1.75);canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);visual?.redimensionar(w,h);}redimensionar();const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
return{
slot: criarSlotNativo("fighter", [modo, arena], vagas, () => ({ estado: e }), novo => { e = novo.estado; anterior=e; }),
    iniciarRodada(){e=criarEstadoFight({jogadores:vagas.length,modo,arena,seed:(Math.random()*0xffffffff)>>>0,bots:vagas.map(v=>v.bot)});anterior=e;},
passo(ins:Entrada[]){if(!e)return null;const old=e.jogadores.map(p=>p.stocks);anterior=e;e=passoFight(e,e.jogadores.map((_,i)=>entradaFight(ins[i]?.direcao??null,ins[i]?.eixoX,ins[i]?.eixoY,ins[i]?.a??false,ins[i]?.b??false)));e.jogadores.forEach((p,i)=>{if(p.stocks<old[i])g.morte(i);});if(!e.terminou)return null;return{vencedor:e.vencedor,vencedores:e.vencedor===null?[]:[e.vencedor],pontos:e.jogadores.map(p=>p.pontos)};},
placar(){return{tempo:e?Math.ceil(e.restante/60):99,jogadores:vagas.map((_,i)=>({vivo:!!e&&e.jogadores[i].stocks>0,texto:e?"HP "+Math.max(0,e.jogadores[i].hp)+" · "+e.jogadores[i].stocks+" vidas · "+Math.round(e.jogadores[i].energia)+"%":"—"}))};},
redimensionar,
desenhar(alfa:number,dt:number,fase:FasePartida,vencedor:number|null){if(!e)return;
const a=Math.max(0,Math.min(1,alfa));
const pontos=visual?.desenhar(e,anterior,a,dt);
canvas.dataset.visual=pontos?"3d":"2d";
const marcas:MarcaFight[]=[];
const marca=(p:EstadoFight["jogadores"][number],x:number,y:number)=>marcas.push({id:p.id,x,y,hp:p.hp,energia:p.energia,dano:p.dano,stocks:p.stocks});
if(pontos){
  ctx.clearRect(0,0,w,h);
  e.jogadores.forEach((p,i)=>{if(!p.fora&&pontos[i])marca(p,pontos[i].x,pontos[i].y-12);});
} else {
const t=TEMA[arena],pos=e.jogadores.filter(p=>!p.fora).map(p=>p.x);planos.forEach((img,i)=>{const dx=i?deslocamentoFight(pos,i as 1|2)*w*.055:0;ctx.drawImage(img,-w*.06+dx,0,w*1.12,h);});
ctx.fillStyle="#0f172a";ctx.fillRect(w*.08,h*.8,w*.84,h*.16);ctx.fillStyle=t.piso;ctx.fillRect(w*.1,h*.77,w*.8,h*.06);ctx.drawImage(facho,w*.1,h*.77,w*.8,h*.06);ctx.fillStyle=t.plataforma;ctx.fillRect(w*.2,h*.57,w*.22,h*.025);ctx.fillRect(w*.58,h*.57,w*.22,h*.025);ctx.fillRect(w*.39,h*.4,w*.22,h*.025);ctx.strokeStyle=t.perigo;ctx.lineWidth=3;ctx.strokeRect(w*.08,h*.75,w*.84,h*.22);
for(const o of e.orbes){ctx.fillStyle="#facc15";ctx.shadowColor="#facc15";ctx.shadowBlur=16;ctx.beginPath();ctx.arc(w*(.5+o.x*.4),h*(.7+o.z*.18),8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
for(const b of e.projeteis){ctx.fillStyle=t.perigo;ctx.shadowColor=t.perigo;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(w*(.5+b.x*.4),h*(.7+b.z*.18-b.y*.5),7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
e.jogadores.forEach((p,i)=>{if(p.fora)return;const x=w*(.5+p.x*.4),y=h*(.7+p.z*.17-p.y*.5),altura=alturaCorpoFight(w,h);ctx.globalAlpha=p.invulneravel>e!.passo&&Math.floor(e!.passo/5)%2?.45:1;ctx.shadowColor=t.perigo;ctx.shadowBlur=5;desenharCorpo(ctx,folhas[i],p.vx>=0?"direita":"esquerda",Math.abs(p.vx)>.001?"andando":"parado",e!.passo/60+i*.2,x,y,altura);ctx.shadowBlur=0;ctx.globalAlpha=1;if(p.transformAte>0){ctx.strokeStyle="#facc15";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y-altura*.5,altura*.45+Math.sin(e!.passo/5)*3,0,Math.PI*2);ctx.stroke();}marca(p,x,y-altura-15);});
}
const r=desenharRotulosFight(ctx,marcas,vagas,w,h);canvas.dataset.rotulos=String(r.caixas.length);canvas.dataset.sobreposicoes=String(r.sobreposicoes);canvas.dataset.fora=String(r.caixas.filter(c=>c.x-c.largura/2<0||c.y-c.altura/2<0||c.x+c.largura/2>w||c.y+c.altura/2>h).length);
ctx.fillStyle="#fff";ctx.font="bold 14px system-ui";ctx.textAlign="right";ctx.fillText("TEMPO "+Math.ceil(e.restante/60)+"s",w-12,20);
if(fase==="fimRodada"||fase==="fimPartida"){ctx.fillStyle="rgba(2,6,23,.65)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(vencedor===null?"Empate":nomeDaVagaJogo(vagas,vencedor)+" venceu!",w/2,h/2,w*.8);}
},
destruir(){ro.disconnect();visual?.destruir();canvas.remove();}
};}
