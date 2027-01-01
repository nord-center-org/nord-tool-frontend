import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { quadroArk, aplicarQuadroArk, visaoArk, indiceVisaoArk } from "@/react-app/utils/games/visaoArk";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { ARK_DURACAO, ARK_TPS, criarEstadoArk, entradaArk, entradaNpcArk, memoriaArkNpc, passoArk, formacaoLimpaArk, type EstadoArk, type ModoArkanoid } from "@/react-app/utils/games/arkanoid";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { bolaVisualArk, CORES_ARK, corBlocoArk, criarCenaArkanoid, distribuirArk, type PainelArk } from "./CenaArkanoid";

/** A cena e o fallback compartilham as coordenadas do motor de quebra-blocos. */
export function criarMotorArkanoid(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoArkanoid,ganchos:GanchosMotor,telaPrincipal=false):MotorJogo {
  const privada=vagas.findIndex(v=>v.privada);
  const local=indiceVisaoArk(vagas,telaPrincipal);
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-label",local>=0?"Seu campo de quebra-blocos":"Campos de quebra-blocos");
  canvas.style.cssText="position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:10px";
  caixa.appendChild(canvas);
  const ctx=canvas.getContext("2d")!;
  const cena=criarCenaArkanoid(caixa,canvas);
  let w=1,h=1,estado:EstadoArk|null=null,antes:EstadoArk|null=null,pistas:PainelArk[]=[];
  let avisados=new Set<number>(),memorias=vagas.map(()=>memoriaArkNpc());
  function redimensionar(){
    const dpr=Math.min(1.75,window.devicePixelRatio||1);
    w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    pistas=distribuirArk(w,h,local>=0?1:vagas.length);
    cena?.redimensionar(w,h);
  }
  redimensionar();
  const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
  function entrada(i:number,e:Entrada[]){
    const p=estado?.jogadores[i],nivel=vagas[i]?.bot;
    if(nivel&&p&&estado)return entradaNpcArk(p,estado.passo,nivel,memorias[i]);
    const a=e[i];return entradaArk(a?.direcao,a?.eixoX,a?.a??false);
  }
  return {
    slot:privada>=0?undefined:criarSlotNativo("arkanoid",[modo],vagas,()=>({estado,memorias,avisados}),novo=>{
      estado=novo.estado;antes=estado;memorias=novo.memorias;avisados=novo.avisados;
      cena?.reiniciar();
    }),
    iniciarRodada(){
      estado=criarEstadoArk({jogadores:vagas.length,modo});antes=estado;
      memorias=vagas.map(()=>memoriaArkNpc());avisados.clear();cena?.reiniciar();
    },
    passo(entradas:Entrada[]){
      if(!estado||privada>=0)return null;
      antes=estado;
      estado=passoArk(antes,antes.jogadores.map((_,i)=>entrada(i,entradas)));
      for(const [i,p] of estado.jogadores.entries())if(!p.vivo&&!avisados.has(i)){
        avisados.add(i);ganchos.morte(i);
      }
      return estado.terminou?{vencedor:estado.vencedor,pontos:estado.jogadores.map(p=>p.pontos)}:null;
    },
    quadro(para:number){return estado?quadroArk(estado,para):null;},
    aplicar(dados){
      if(!estado||privada<0)return;
      const novo=aplicarQuadroArk(estado,privada,dados);if(!novo)return;
      antes=estado;estado=novo;
    },
    placar(){
      return {
        tempo: estado?Math.ceil(estado.restante/ARK_TPS):ARK_DURACAO/ARK_TPS,
        jogadores:vagas.map((_,i)=>({
          vivo:estado?.jogadores[i]?.vivo??true,
          texto:estado?(estado.jogadores[i]?.vivo?estado.jogadores[i].pontos+" pts":"fora"):"—",
        })),
      };
    },
    redimensionar,
    desenhar(alfa:number,dt:number,fase:FasePartida,vencedor:number|null){
      if(!estado)return;
      const e=visaoArk(estado,local), anterior=antes&&visaoArk(antes,local);
      canvas.dataset.pistas=String(e.jogadores.length);
      if(pistas.length!==e.jogadores.length)pistas=distribuirArk(w,h,e.jogadores.length);
      const lerp=fase==="jogando"?alfa:1;
      const visual=cena?.desenhar(e,anterior,lerp,dt)??false;
      canvas.dataset.visual=visual?"3d":"2d";
      ctx.clearRect(0,0,w,h);
      if(!visual){
        const f=ctx.createLinearGradient(0,0,w,h);f.addColorStop(0,"#0b1630");f.addColorStop(1,"#181c3b");
        ctx.fillStyle=f;ctx.fillRect(0,0,w,h);
      }
      for(const [i,p] of e.jogadores.entries()){
        const {x,y,w:bw,h:bh}=pistas[i],previous=anterior?.jogadores[i], id=p.id;
        const cor=CORES_ARK[id%8];
        const pequena=bw<94, texto=Math.max(8,Math.min(14,bw*.093));
        ctx.save();
        ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,bw,bh);ctx.clip();
        if(!visual){
          ctx.fillStyle="#10233d";ctx.fillRect(0,0,bw,bh);
          ctx.strokeStyle=cor;ctx.lineWidth=1.7;ctx.strokeRect(1,1,bw-2,bh-2);
          ctx.fillStyle="#17294d";
          for(let k=1;k<6;k++)ctx.fillRect(bw*k/6,0,1,bh);
          for(let k=1;k<12;k++)ctx.fillRect(0,bh*k/12,bw,1);
          for(const b of p.blocos){
            if(!b.indestrutivel&&b.hp===0)continue;
            const x=b.x*bw,y=b.y*bh,w=bw*.085,h=bh*.032;
            ctx.fillStyle=corBlocoArk(b.y,id,b.hp,b.indestrutivel);ctx.fillRect(x-w/2,y-h/2,w,h);
            ctx.strokeStyle="#ffffff77";ctx.lineWidth=.7;ctx.strokeRect(x-w/2,y-h/2,w,h);
          }
          const pos=(previous?.paddle??p.paddle)+(p.paddle-(previous?.paddle??p.paddle))*lerp;
          ctx.fillStyle=cor;ctx.fillRect((pos-p.largura/2)*bw,bh*.910,p.largura*bw,Math.max(2,bh*.018));
          p.bolas.forEach((b,k)=>{
            const q=bolaVisualArk(b,previous?.bolas[k],lerp);
            ctx.fillStyle="#fff5ba";ctx.beginPath();
            ctx.arc(q.x*bw,q.y*bh,Math.max(2.2,Math.min(8.5,Math.min(bw,bh)*.018)),0,Math.PI*2);ctx.fill();
          });
        }
        const etiqueta=vagas[id]?.nome||"Jogador";
        const yy=Math.max(8,bh*.047);
        ctx.font="700 "+texto+"px system-ui";ctx.textBaseline="middle";
        ctx.fillStyle="#091525e0";ctx.fillRect(2,2,bw-4,yy*1.55);
        ctx.fillStyle=cor;ctx.textAlign="left";ctx.fillText(etiqueta,5,yy,bw*.39);
        ctx.fillStyle="#eff6ff";ctx.textAlign="center";ctx.fillText(String(p.pontos),bw*.53,yy,bw*.28);
        ctx.fillStyle=p.vidas===1?"#ff9e9b":"#eac4dc";ctx.textAlign="right";
        ctx.fillText(pequena?"♥"+p.vidas:"♥".repeat(Math.max(0,p.vidas)),bw-5,yy,bw*.31);
        if(!pequena&&bh*.032>10){
          for(const b of p.blocos)if(b.hp>1&&!b.indestrutivel){
            ctx.font="800 "+Math.min(13,Math.max(9,bh*.018))+"px system-ui";
            ctx.textAlign="center";ctx.fillStyle="#111d30";ctx.fillText(String(b.hp),b.x*bw,b.y*bh);
          }
        }
        if(!p.vivo){
          ctx.fillStyle="#081221c4";ctx.fillRect(0,0,bw,bh);
          ctx.fillStyle="#fff2ed";ctx.font="800 "+Math.min(21,Math.max(11,bw*.15))+"px system-ui";
          ctx.textAlign="center";ctx.fillText("FORA",bw/2,bh/2,bw*.93);
        }else if(e.modo==="copa"&&formacaoLimpaArk(p)){
          ctx.fillStyle="#081221b8";ctx.fillRect(0,bh*.42,bw,bh*.14);
          ctx.fillStyle="#b8f5d2";ctx.font="800 "+Math.max(9,Math.min(20,bw*.096))+"px system-ui";
          ctx.textAlign="center";ctx.fillText("Formação limpa!",bw/2,bh/2,bw*.9);
        }else if(!pequena&&p.bolas.some(b=>b.presa)&&fase==="jogando"&&!vagas[id]?.bot){
          ctx.fillStyle="#cedff7";ctx.font="700 "+Math.max(9,Math.min(12,bw*.085))+"px system-ui";
          ctx.textAlign="center";ctx.fillText("Lance a bola",bw/2,bh*.756,bw*.93);
        }
        ctx.restore();
      }
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="#071125ab";ctx.fillRect(0,0,w,h);
        const texto=vencedor===null?"Fim da partida":(vagas[vencedor]?.nome||"Jogador")+" venceu!";
        ctx.fillStyle="#fff4d7";ctx.font="800 "+Math.min(27,Math.max(14,w*.055))+"px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(texto,w/2,h/2,w*.87);
      }
    },
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}
