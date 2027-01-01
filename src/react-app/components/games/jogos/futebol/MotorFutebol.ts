import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoFut, entradaFut, passoFut, type EstadoFut, type CampoFut, type ModoFut } from "@/react-app/utils/games/futebolArcade";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { escalaPorOrcamento } from "../../render/nordRender";
import { desenharRotulosFutebol, sobreposicoesFutebol, type MarcaFut } from "./visualFutebol";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { CLIMA_FUTEBOL } from "./luzFutebol";
import { CAMPOS_FUT, criarCenaFutebol, posFut, TIMES_FUT } from "./CenaFutebol";

export function criarMotorFutebol(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoFut,campo:CampoFut,g:GanchosMotor):MotorJogo{
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-label","Campo de Street Soccer");
  canvas.style.cssText="position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:10px";
  caixa.appendChild(canvas);
  const ctx=canvas.getContext("2d")!;
  const cena=criarCenaFutebol(caixa,canvas,campo), pal=CAMPOS_FUT[campo];
  let w=1,h=1,e:EstadoFut|null=null,antes:EstadoFut|null=null,ultimoGols:[number,number]=[0,0];
  let animGol=0;
  function resetVisual(){antes=null;animGol=0;cena?.reset();}
  function redimensionar(){
    w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);
    const dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,1.65);
    canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
    cena?.redimensionar(w,h);
  }
  redimensionar();
  const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
  function fallback(estado:EstadoFut,alfa:number){
    const fw=Math.min(w*.86,h*.81*26/15),fh=fw*15/26,x=(w-fw)/2,y=(h-fh)/2;
    const pontos=(a:number,b:number)=>({x:x+a*fw,y:y+b*fh});
    const dot=(a:number,b:number,r:number,cor:string)=>{
      ctx.fillStyle="#03071280";ctx.beginPath();ctx.ellipse(a+r*.18,b+r*.45,r*1.18,r*.62,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=cor;ctx.strokeStyle="#101b29";ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    };
    const clima=CLIMA_FUTEBOL[campo],ceu=ctx.createLinearGradient(0,0,0,h);ceu.addColorStop(0,"rgb("+clima.alto.join(",")+")");ceu.addColorStop(1,"rgb("+clima.base.join(",")+")");ctx.fillStyle=ceu;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=pal.base;ctx.fillRect(x-9,y-7,fw+18,fh+14);
    for(let k=0;k<8;k++){ctx.fillStyle=k%2?pal.faixa:pal.piso;ctx.fillRect(x+k*fw/8,y,fw/8,fh);}
    ctx.save();ctx.beginPath();ctx.rect(x,y,fw,fh);ctx.clip();for(const u of [.10,.90]){const g=ctx.createRadialGradient(x+u*fw,y+fh*.32,0,x+u*fw,y+fh*.32,fw*.48);g.addColorStop(0,"rgba("+clima.halo.join(",")+",.18)");g.addColorStop(1,"rgba("+clima.halo.join(",")+",0)");ctx.fillStyle=g;ctx.fillRect(x,y,fw,fh);}ctx.restore();
    ctx.strokeStyle=pal.linha;ctx.lineWidth=1.5;
    ctx.strokeRect(x,y,fw,fh);ctx.beginPath();ctx.moveTo(w/2,y);ctx.lineTo(w/2,y+fh);ctx.stroke();
    ctx.beginPath();ctx.arc(w/2,h/2,fh*.13,0,Math.PI*2);ctx.stroke();
    ctx.strokeRect(x-8,y+fh*.38,8,fh*.24);ctx.strokeRect(x+fw,y+fh*.38,8,fh*.24);
    const r=Math.max(3.8,Math.min(11,fw*.021));
    for(const [i,p]of estado.jogadores.entries()){
      if(!p.vivo)continue;
      const q=posFut(p,antes?.jogadores[i],alfa),px=pontos(q.x,q.y);
      dot(px.x,px.y,r,TIMES_FUT[p.time]);
      if(estado.bola.dono===i){ctx.strokeStyle="#fde68a";ctx.beginPath();ctx.arc(px.x,px.y,r+2.5,0,Math.PI*2);ctx.stroke();}
    }
    for(const [i,k]of estado.goleiros.entries()){const p=pontos(i===0?.03:.97,k);dot(p.x,p.y,r,"#facc5b");}
    const b=posFut(estado.bola,antes?.bola,alfa),p=pontos(b.x,b.y);
    dot(p.x,p.y,Math.max(2.4,r*.66),"#fff8d6");
    return pontos;
  }
  function placar(estado:EstadoFut){
    const t=estado.golDeOuro?"GOL DE OURO":String(Math.floor(Math.max(0,Math.ceil(estado.restante/60))/60)).padStart(2,"0")+":"+String(Math.max(0,Math.ceil(estado.restante/60))%60).padStart(2,"0");
    const a=Math.max(77,Math.min(119,w*.25)),meio=w/2;
    ctx.fillStyle="#0b1221ed";ctx.beginPath();ctx.roundRect(meio-a,7,a*2,46,10);ctx.fill();
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 11px system-ui";
    ctx.fillStyle=TIMES_FUT[0];ctx.fillText("AZUL",meio-a*.68,20);
    ctx.fillStyle=TIMES_FUT[1];ctx.fillText("VERMELHO",meio+a*.68,20);
    ctx.fillStyle="#e5eefb";ctx.font="800 18px system-ui";
    ctx.fillText(estado.gols[0]+" : "+estado.gols[1],meio,21);
    ctx.font="700 10px system-ui";ctx.fillStyle=estado.golDeOuro?"#fde68a":"#a7bfd6";
    ctx.fillText(t,meio,42);ctx.textBaseline="alphabetic";
    if(animGol>0){
      ctx.globalAlpha=Math.min(1,animGol*2.5);ctx.fillStyle="#fdf0be";ctx.font="900 19px system-ui";
      ctx.fillText("GOL!",meio,76);ctx.globalAlpha=1;
    }
  }
  return {
    slot:criarSlotNativo("futebol",[modo,campo],vagas,()=>({estado:e,ultimoGols}),novo=>{e=novo.estado;ultimoGols=novo.ultimoGols;resetVisual();}),
    iniciarRodada(){
      const n=Math.max(2,vagas.length);
      const bots=Array.from({length:n},(_,i)=>i>=vagas.length?"medio" as const:vagas[i].bot);
      e=criarEstadoFut({jogadores:n,modo,campo,bots});ultimoGols=[0,0];resetVisual();
    },
    passo(ins:Entrada[]){
      if(!e)return null;
      antes=e;
      const inputs=Array.from({length:e.jogadores.length},(_,i)=>i<vagas.length?
        entradaFut(ins[i]?.direcao??null,ins[i]?.eixoX,ins[i]?.eixoY,ins[i]?.a??false,ins[i]?.b??false):
        {x:0,y:0,chute:false,carrinho:false});
      e=passoFut(e,inputs);
      if(e.gols[0]!==ultimoGols[0]||e.gols[1]!==ultimoGols[1]){
        const time=e.gols[0]>ultimoGols[0]?0:1;
        for(const [i,p]of e.jogadores.entries())if(p.time===time&&i<vagas.length)g.vibrarLocal(i,90);
        ultimoGols=[...e.gols];animGol=1.15;cena?.gol();
      }
      if(!e.terminou)return null;
      const time=e.gols[0]===e.gols[1]?null:(e.gols[0]>e.gols[1]?0:1);
      const winners=time===null?[]:e.jogadores.filter(p=>p.time===time).map(p=>p.id);
      return {vencedor:winners.find(i=>i<vagas.length)??null,vencedores:winners.filter(i=>i<vagas.length),time,pontos:e.jogadores.map(p=>p.pontos)};
    },
    placar(){
      return {tempo:e?Math.ceil(e.restante/60):120,alerta:!!e?.golDeOuro,jogadores:vagas.map((_,i)=>({
        vivo:true,texto:e?("T"+(e.jogadores[i]?.time===0?"A":"B")+" "+e.gols[e.jogadores[i]?.time??0]):"—",
      }))};
    },
    redimensionar,
    desenhar(a:number,dt:number,fase:FasePartida,vencedor:number|null){
      const estado=e;if(!estado)return;
      const alfa=fase==="jogando"?a:1;
      animGol=Math.max(0,animGol-dt);
      ctx.clearRect(0,0,w,h);
      const visual=cena?.pintar(estado,antes,alfa,dt)??false;
      canvas.dataset.visual=visual?"3d":"2d";
      canvas.dataset.atletas=String(estado.jogadores.length);
      const projetar=visual&&cena?cena.tela:fallback(estado,alfa);
      const marcas:MarcaFut[]=[];
      for(const [i,p]of estado.jogadores.entries()){
        if(!p.vivo||i>=vagas.length)continue;
        const pos=posFut(p,antes?.jogadores[i],alfa),q=projetar(pos.x,pos.y,1.98);
        marcas.push({id:i,x:q.x,y:visual?q.y-8:q.y-14,time:p.time,posse:estado.bola.dono===i,carga:p.carga});
      }
      const aTopo=Math.max(77,Math.min(119,w*.25)),cab={x:w/2,y:42,largura:aTopo*2,altura:84};
      const caixas=desenharRotulosFutebol(ctx,marcas,w,h,vagas,TIMES_FUT,cab);
      canvas.dataset.rotulos=String(caixas.length);canvas.dataset.fora=String(caixas.filter(r=>r.x-r.largura/2<0||r.y-r.altura/2<0||r.x+r.largura/2>w||r.y+r.altura/2>h).length);
      canvas.dataset.sobreposicoes=String(sobreposicoesFutebol([cab,...caixas]));
      placar(estado);
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="#0206179e";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";
        ctx.font="900 25px system-ui";ctx.fillText(vencedor===null?"Empate":nomeDaVagaJogo(vagas,vencedor)+" venceu!",w/2,h/2,w*.8);
      }
    },
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}
