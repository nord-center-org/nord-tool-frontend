import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoRun, entradaRun, passoRun, type EstadoRun, type FaseRun, type ModoRun } from "@/react-app/utils/games/runGun";
import { CORES_JOGADORES } from "../../central/sprites";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { criarVisualRun3d } from "./VisualRun3d";

const FUNDOS = { costa: "#0e7490", ferrovia: "#334155", fortaleza: "#3f3f46" };

export function criarMotorRun(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoRun, faseRun: FaseRun, _g: GanchosMotor): MotorJogo {
  void _g;
  const visual = criarVisualRun3d(caixa, faseRun, vagas.length);
  const tela = document.createElement("canvas"), ctx = tela.getContext("2d")!;
  tela.setAttribute("aria-label","Operação Horizonte");
  tela.style.cssText = "position:absolute;inset:0;margin:auto;z-index:1;pointer-events:none;border-radius:12px";
  caixa.appendChild(tela);
  let w=1,h=1,estado:EstadoRun|null=null,anterior:EstadoRun|null=null;
  let fundo:CanvasGradient|null=null;
  function atualizar(novo:EstadoRun|null){ anterior=estado;estado=novo; }
  function redimensionar(){
    const maxH=Math.max(1,caixa.clientHeight-8), maxW=Math.max(1,caixa.clientWidth-8);
    w=Math.min(maxW,maxH*16/9);h=w*9/16;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    tela.width=Math.max(1,Math.round(w*dpr)); tela.height=Math.max(1,Math.round(h*dpr));
    tela.style.width=w+"px"; tela.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    fundo=ctx.createLinearGradient(0,0,w,h);fundo.addColorStop(0,FUNDOS[faseRun]);fundo.addColorStop(1,"#020617");
    visual?.redimensionar(w,h);
  }
  function desenhar2d(e:EstadoRun,alfa:number){
    ctx.fillStyle=fundo??FUNDOS[faseRun];ctx.fillRect(0,0,w,h);
    ctx.fillStyle="#475569";ctx.fillRect(0,h*.78,w,h*.22);
    for(const en of e.inimigos){
      ctx.fillStyle=en.tipo==="mech"?"#f97316":"#ef4444";ctx.fillRect(en.x*w,h*en.y-15,25,30);
    }
    for(const b of e.balas){
      ctx.fillStyle=b.hostil?"#fb7185":"#fde047";ctx.beginPath();ctx.arc(b.x*w,b.y*h,4,0,Math.PI*2);ctx.fill();
    }
    for(const p of e.jogadores){
      if(!p.vivo)continue;
      const antes=anterior?.jogadores[p.id]?.vivo?anterior.jogadores[p.id]:p;
      const x=(antes.x+(p.x-antes.x)*alfa)*w,y=(antes.y+(p.y-antes.y)*alfa)*h;
      ctx.fillStyle=CORES_JOGADORES[p.id%CORES_JOGADORES.length];
      ctx.fillRect(x-8,y-23,16,23);
    }
    for(const r of e.prisioneiros){ctx.fillStyle="#4ade80";ctx.fillText("✚",r.x*w,r.y*h);}
  }
  function hud(e:EstadoRun,tags:{x:number;y:number}[]|null){
    const segundos=Math.ceil(e.restante/60), texto=Math.floor(segundos/60)+":"+String(segundos%60).padStart(2,"0");
    ctx.fillStyle="#051421d6";ctx.fillRect(8,8,70,24);
    ctx.fillStyle="#f8faff";ctx.font="700 14px system-ui";ctx.textAlign="center";ctx.fillText(texto,43,25);
    for(const [i,p] of e.jogadores.entries()){
      if(!p.vivo)continue;
      const tag=tags?.[i];const x=Math.max(18,Math.min(w-18,tag?.x??p.x*w));
      const y=Math.max(42,Math.min(h-12,tag?.y??p.y*h-28));
      ctx.font="700 "+(w<520?9:11)+"px system-ui";ctx.lineWidth=3;ctx.strokeStyle="#14212a";ctx.textAlign="center";
      const texto=(w<520?"P"+(i+1):(vagas[i]?.nome??"P"+(i+1)).slice(0,12));
      ctx.strokeText(texto,x,y);ctx.fillStyle="#fff";ctx.fillText(texto,x,y);
      ctx.fillStyle="#07131d";ctx.fillRect(x-12,y+3,24,4);
      ctx.fillStyle=CORES_JOGADORES[i%CORES_JOGADORES.length];ctx.fillRect(x-11,y+4,22*Math.max(0,Math.min(1,p.hp/100)),2);
    }
  }
  redimensionar();
  const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
  return {
    slot:criarSlotNativo("run",[modo,faseRun],vagas,()=>({estado}),novo=>{estado=novo.estado;anterior=estado;}),
    iniciarRodada(){
      estado=criarEstadoRun({jogadores:vagas.length,modo,fase:faseRun,seed:Date.now(),bots:vagas.map(v=>v.bot)});
      anterior=estado;
    },
    passo(entradas:Entrada[]){
      if(!estado)return null;
      atualizar(passoRun(estado,estado.jogadores.map((_,i)=>{
        const a=entradas[i];return entradaRun(a?.direcao??null,a?.eixoX,a?.eixoY,a?.a??false,a?.b??false);
      })));
      const e=estado;
      return e.terminou?{vencedor:e.vencedor,pontos:e.jogadores.map(p=>p.pontos)}:null;
    },
    placar(){
      return {tempo:estado?Math.ceil(estado.restante/60):modo==="copa"?120:240,
        jogadores:vagas.map((_,i)=>({vivo:(estado?.jogadores[i]?.vidas??3)>0,
          texto:"❤"+(estado?.jogadores[i]?.vidas??3)+" · "+(estado?.jogadores[i]?.pontos??0)}))};
    },
    redimensionar,
    desenhar(alfa:number,_dt:number,fase:FasePartida,vencedor:number|null){
      if(!estado)return;
      const a=Math.max(0,Math.min(1,alfa));
      const tags=visual?.desenhar(estado,anterior,a)??null;
      tela.dataset.visual=tags?"3d":"2d";
      if(tags)ctx.clearRect(0,0,w,h);else desenhar2d(estado,a);
      hud(estado,tags);
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="rgba(3,9,18,.68)";ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="700 "+Math.min(24,Math.floor(w/17))+"px system-ui";
        ctx.fillText(vencedor===null?"Missão encerrada":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2);
      }
    },
    destruir(){ro.disconnect();visual?.destruir();tela.remove();},
  };
}
