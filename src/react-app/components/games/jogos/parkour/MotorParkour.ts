import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoParkour, entradaParkour, passoParkour, resultadoParkour, PARKOUR_TPS, type EstadoParkour, type CursoParkour, type ModoParkour } from "@/react-app/utils/games/parkour";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";
import { escalaPorOrcamento } from "../../render/nordRender";
import { nomeParkour, caixaSeloParkour, sobreposicoesParkour, type CaixaParkour } from "./visualParkour";
import { CLIMA_PARKOUR, alturaCorpoParkour, sombraParkour } from "./luzParkour";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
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
    w=Math.max(1,caixa.clientWidth-8);
    const altura=Math.max(1,caixa.clientHeight-8);
    // A pista de uma vaga não precisa ocupar a altura inteira de um celular em retrato.
    h=Math.round(Math.min(altura, Math.max(w*.60,vagas.length*Math.min(w*.38,250))));
    const dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,1.75);
    canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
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
      return resultadoParkour(e);
    },
    placar(){
      return{tempo:e?Math.ceil(e.restante/PARKOUR_TPS):120,
        jogadores:vagas.map((_,i)=>({vivo:!e?.jogadores[i]?.terminou,texto:e?Math.floor(e.jogadores[i].x*100)+"%":"—"}))};
    },
    redimensionar,
    desenhar(alfa:number,dt:number,fase:FasePartida,vencedor:number|null){
      const estado=e;if(!estado)return;
      const vis=cena?.desenhar(estado,antes,alfa,dt)??false;
      canvas.dataset.visual=vis?"3d":"2d";
      ctx.clearRect(0,0,w,h);
      const {faixa,esq,percurso,piso}=molduraParkour(w,h,estado.jogadores.length);
      const fonte=faixa<87?10:w<520?11:12;
      const caixas:CaixaParkour[]=[];
      function selo(str:string,x:number,y:number,cor:string,align:"left"|"center"|"right"="left",tam=fonte,maximo=w*.38,registrar=true){
        ctx.font="700 "+tam+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
        const r=caixaSeloParkour(x,y,ctx.measureText(str).width,maximo,tam,w,h,align);
        ctx.fillStyle="#07141eeb";ctx.fillRect(r.x,r.y,r.largura,r.altura);
        ctx.fillStyle=cor;ctx.fillText(str,r.x+r.largura/2,r.y+r.altura/2,Math.max(1,r.largura-6));
        if(registrar)caixas.push(r);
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
            const esc=alturaCorpoParkour(faixa,w),s=sombraParkour(pos.altura);
            if(!estado.obstaculos.some(o=>o.tipo==="fosso"&&Math.abs(o.x-pos.x)<.014)){
              ctx.save();ctx.globalAlpha=s.opacidade;const grad=ctx.createRadialGradient(x,floor,0,x,floor,Math.max(2,esc*.32*s.largura));grad.addColorStop(0,CLIMA_PARKOUR[curso].sombra);grad.addColorStop(1,"transparent");
              ctx.translate(x,floor);ctx.scale(1,.25);ctx.translate(-x,-floor);ctx.fillStyle=grad;ctx.fillRect(x-esc,floor-esc,esc*2,esc*2);ctx.restore();
            }
            desenharCorpo(ctx,sprites[i],p.velocidade>=0?"direita":"esquerda",p.terminou?"vitoria":p.altura||Math.abs(p.velocidade)>.0002?"andando":"parado",estado.passo/PARKOUR_TPS,x,y,esc);
          }
        }
        const prog=y0+faixa*.926;
        ctx.fillStyle="#a6c1d140";ctx.fillRect(esq,prog,percurso,3);
        ctx.fillStyle=cor;ctx.fillRect(esq,prog,percurso*pos.x,3);
        const rotulo=nomeParkour(vagas,i)+" · "+Math.floor(p.x*100)+"%";
        selo(rotulo,esq,y0+Math.max(9,faixa*.113),p.terminou?"#94f4bb":"#eff9fd");
        if(p.penalidade && faixa>=55)selo("RETOMADA",w*.58,y0+Math.max(9,faixa*.113),"#ffd299","center",10,w*.25);
        if(p.terminou && (coop&&vivos || fase==="jogando") && faixa>=56)selo("CHEGOU",w-esq,floor-faixa*.29,"#8df2bd","right",10,w*.20);
      });
      const y0=Math.max(9,faixa*.113);
      selo(Math.ceil(estado.restante/PARKOUR_TPS)+" s",w-esq,y0,"#edfaff","right",fonte,w*.20);
      if(w>490&&faixa>60&&!estado.jogadores[0]?.penalidade)selo(c.titulo,w*.58,y0,"#bedbef","center",fonte,w*.25);
      canvas.dataset.rotulos=String(estado.jogadores.length);
      canvas.dataset.fora=String(caixas.filter(r=>r.x<0||r.y<0||r.x+r.largura>w||r.y+r.altura>h).length);
      canvas.dataset.sobreposicoes=String(sobreposicoesParkour(caixas));
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="#0b1422a8";ctx.fillRect(0,0,w,h);
        selo(vencedor===null?"Tempo acabou":coop?"Equipe concluiu!":nomeDaVagaJogo(vagas,vencedor)+" venceu!",w/2,h/2,"#fff3d3","center",w<430?17:24,w*.8,false);
      }
    },
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}
