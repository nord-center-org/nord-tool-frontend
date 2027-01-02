import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoParkour, entradaParkour, passoParkour, PARKOUR_TPS, type EstadoParkour, type CursoParkour, type ModoParkour } from "@/react-app/utils/games/parkour";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";
import { CORES_CURSO, MARCAS_PARKOUR, criarCenaParkour, interpolarParkour, molduraParkour } from "./CenaParkour";

export function criarMotorParkour(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoParkour,curso:CursoParkour,g:GanchosMotor):MotorJogo{
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-label","Percurso de Parkour");
  canvas.style.cssText="position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:8px";
  caixa.appendChild(canvas);
  const ctx=canvas.getContext("2d")!;
  const cena=criarCenaParkour(caixa,canvas,vagas,curso), c=CORES_CURSO[curso];
  let folhas: HTMLCanvasElement[]|undefined;
  let w=1,h=1,e:EstadoParkour|null=null, antes:EstadoParkour|null=null;
  let penalidades=Array<number>(vagas.length).fill(0);
  function redimensionar(){
    const dpr=Math.min(1.75,window.devicePixelRatio||1);
    w=Math.max(1,caixa.clientWidth-8);
    const altura=Math.max(1,caixa.clientHeight-8);
    // A pista de uma vaga não precisa ocupar a altura inteira de um celular em retrato.
    h=Math.round(Math.min(altura, Math.max(w*.60,vagas.length*Math.min(w*.38,250))));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);cena?.redimensionar(w,h);
  }
  redimensionar();
  const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
  return {
    slot: criarSlotNativo("parkour", [modo, curso], vagas, () => ({estado:e,penalidades}), novo=>{
      e=novo.estado;antes=e;penalidades=novo.penalidades;cena?.zerar(e);
    }),
    iniciarRodada(){
      e=criarEstadoParkour({jogadores:vagas.length,modo,curso,bots:vagas.map(v=>v.bot)});
      antes=e;penalidades.fill(0);cena?.zerar(e);
    },
    passo(ins:Entrada[]){
      if(!e)return null;
      antes=e;
      const entradas=e.jogadores.map((_,i)=>{
        const a=ins[i];
        return entradaParkour(a?.direcao??null,a?.eixoX,a?.a??false,a?.b??false);
      });
      e=passoParkour(e,entradas);
      e.jogadores.forEach((p,i)=>{
        if(p.penalidade>penalidades[i])g.vibrarLocal(i,80);
        penalidades[i]=p.penalidade;
      });
      return e.terminou?{vencedor:e.vencedor,vencedores:modo==="coop"?e.jogadores.map((_,i)=>i):undefined,pontos:e.jogadores.map(p=>p.pontos)}:null;
    },
    placar(){
      return{tempo:e?Math.ceil(e.restante/PARKOUR_TPS):120,
        jogadores:vagas.map((_,i)=>({vivo:!e?.jogadores[i]?.terminou,texto:e?(modo==="copa"?"V"+Math.min(3,(e.jogadores[i].volta??0)+1)+" · ":"")+Math.floor(e.jogadores[i].x*100)+"%":"—"}))};
    },
    redimensionar,
    desenhar(alfa:number,dt:number,fase:FasePartida,vencedor:number|null){
      const estado=e;if(!estado)return;
      const vis=cena?.desenhar(estado,antes,alfa,dt)??false;
      canvas.dataset.visual=vis?"3d":"2d";
      ctx.clearRect(0,0,w,h);
      const {faixa,esq,percurso,piso}=molduraParkour(w,h,estado.jogadores.length);
      const fonte=faixa<87?10:w<520?11:12;
      function selo(str:string,x:number,y:number,cor:string,align:"left"|"center"|"right"="left",tam=fonte){
        ctx.font="700 "+tam+"px system-ui";ctx.textAlign=align;ctx.textBaseline="middle";
        const largura=ctx.measureText(str).width+12;
        const left=align==="right"?x-largura+6:align==="center"?x-largura/2:x-6;
        ctx.fillStyle="#07141eeb";ctx.fillRect(left,y-tam*.68,largura,tam+5);
        ctx.fillStyle=cor;ctx.fillText(str,x,y,Math.max(20,w-12));
      }
      const sprites=vis?undefined:(folhas??=vagas.map(v=>folhaDoCorpo(v.avatar,"parkour-"+JSON.stringify(v.avatar))));
      if(!vis){
        const fundo=ctx.createLinearGradient(0,0,0,h);
        fundo.addColorStop(0,c.ceu);fundo.addColorStop(1,c.profundo);
        ctx.fillStyle=fundo;ctx.fillRect(0,0,w,h);
      }
      const coop=modo==="coop";
      const vivos=estado.jogadores.filter(p=>!p.terminou).length;
      estado.jogadores.forEach((p,i)=>{
        const y0=i*faixa, floor=y0+piso;
        const cor=CORES_JOGADORES[i%8], pos=interpolarParkour(p,antes?.jogadores[i],alfa);
        const x=esq+pos.x*percurso,y=floor-pos.altura*faixa*1.25;
        if(!vis){
          ctx.fillStyle=c.face;ctx.fillRect(esq,floor,percurso,faixa*.095);
          ctx.fillStyle=c.borda;ctx.fillRect(esq,floor,percurso,2);
          for(const o of estado.obstaculos){
            const xO=esq+o.x*percurso;
            if(o.tipo==="fosso"){
              ctx.fillStyle=c.profundo;ctx.fillRect(xO-percurso*.014,floor-1,percurso*.028,faixa*.12);
            }else if(o.tipo==="muro"){
              ctx.fillStyle=c.borda;ctx.fillRect(xO-percurso*.0125,floor-faixa*.15,percurso*.025,faixa*.15);
            }else{
              ctx.fillStyle="#fba052";ctx.beginPath();ctx.ellipse(xO,floor-faixa*.035,Math.max(3,Math.min(percurso*.019,faixa*.050)),faixa*.050,0,0,Math.PI*2);ctx.fill();
            }
          }
          for(const k of MARCAS_PARKOUR){
            const sx=esq+k*percurso;
            ctx.fillStyle=p.checkpoint>=k?"#79edaa":c.luz;
            ctx.fillRect(sx-1,floor-faixa*.28,2,faixa*.28);ctx.fillRect(sx-3,floor-faixa*.29,6,4);
          }
          if(sprites && (!p.penalidade||p.penalidade%10<7)){
            const esc=Math.max(.32,Math.min(1.15,faixa/102));
            desenharCorpo(ctx,sprites[i],p.velocidade>=0?"direita":"esquerda",p.terminou?"vitoria":p.altura||Math.abs(p.velocidade)>.0002?"andando":"parado",estado.passo/PARKOUR_TPS,x,y,esc);
          }
        }
        const prog=y0+faixa*.926;
        ctx.fillStyle="#a6c1d140";ctx.fillRect(esq,prog,percurso,3);
        ctx.fillStyle=cor;ctx.fillRect(esq,prog,percurso*pos.x,3);
        const rotulo=nomeDaVagaJogo(vagas,i)+"  ·  "+(modo==="copa"?"volta "+Math.min(3,(p.volta??0)+1)+"/3  ·  ":"")+Math.floor(p.x*100)+"%";
        selo(rotulo,esq,y0+Math.max(9,faixa*.113),p.terminou?"#94f4bb":"#eff9fd");
        if(p.penalidade && faixa>=55)selo("RETOMADA",esq+77,y0+Math.max(9,faixa*.113),"#ffd299","left",10);
        if(p.terminou && (coop&&vivos || fase==="jogando") && faixa>=56)selo("CHEGOU",esq+percurso-14,floor-faixa*.29,"#8df2bd","right",10);
      });
      const y0=Math.max(9,faixa*.113);
      selo(Math.ceil(estado.restante/PARKOUR_TPS)+" s",w-esq,y0,"#edfaff","right");
      if(w>490&&faixa>60)selo(c.titulo,w/2,y0,"#bedbef","center");
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="#0b1422a8";ctx.fillRect(0,0,w,h);
        selo(vencedor===null?"Fim do percurso":(vagas[vencedor]?.nome||"Jogador")+" venceu!",w/2,h/2,"#fff3d3","center",w<430?17:24);
      }
    },
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}
