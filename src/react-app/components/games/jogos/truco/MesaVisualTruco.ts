import { forcaCartaTruco, type CartaTruco, type EstadoTruco } from "@/react-app/utils/games/truco";
import { criarCenaTruco, type VisualCartaTruco } from "./CenaTruco";

import { climaTruco, perfilLuzTruco } from "./climaTruco";
import { graoPapelTruco, LADO_PAPEL_TRUCO, pontosCartaTruco } from "./modelosTruco";
import { ControleQualidade, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { escalaPorOrcamento } from "../../render/nordRender";

const NAIPES={paus:"♣",copas:"♥",espadas:"♠",ouros:"♦"} as const;
const TIMES=["#62cee8","#f58d9e"];
const FRENTE="#f5e7c9";
const COR_FECHADA="#194453";

export function criarMesaVisualTruco(caixa:HTMLDivElement,vagaLocal:number, nome:(i:number)=>string, bot:(i:number)=>boolean, tema?:string){
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-label","Mesa de Truco");
  canvas.style.cssText="position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:12px";
  caixa.appendChild(canvas);
  const clima=climaTruco(tema);
  const ctx=canvas.getContext("2d")!,cena=criarCenaTruco(caixa,canvas,clima);
  canvas.dataset.clima=clima.nome;
  const amostra=document.createElement("canvas");amostra.width=amostra.height=LADO_PAPEL_TRUCO;
  const papelCtx=amostra.getContext("2d")!;
  papelCtx.putImageData(new ImageData(new Uint8ClampedArray(graoPapelTruco()),LADO_PAPEL_TRUCO,LADO_PAPEL_TRUCO),0,0);
  const papel2d=ctx.createPattern(amostra,"repeat");
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* perfil só nesta sessão */}
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),alterarNivel);
  function alterarNivel(nivel:NivelQualidade){canvas.dataset.qualidade=nivel;cena?.nivel(nivel);size();}
  let w=1,h=1,tempo=0,contagemRemota:number[]|undefined,maoAnterior=-1;
  const entradas=new Map<string,number>();
  function size(){
    w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-8);
    const p=perfilLuzTruco(qualidade.nivel),dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,p.pixels,p.dpr);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
    cena?.redimensionar(w,h);
  }
  alterarNivel(qualidade.nivel);const ro=new ResizeObserver(size);ro.observe(caixa);
  function texto(s:string,x:number,y:number,fonte:number,c:string,larg?:number){
    ctx.font="800 "+fonte+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=c;
    if(larg!==undefined)ctx.fillText(s,x,y,Math.max(1,larg));else ctx.fillText(s,x,y);
  }
  function tarja(x:number,y:number,a:number,b:number,c:string,contorno?:string){
    if(a<=0||b<=0)return;
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,a,b,Math.min(7,b/3));ctx.fill();
    if(contorno){ctx.strokeStyle=contorno;ctx.lineWidth=1;ctx.stroke();}
  }
  function arte(c:VisualCartaTruco,visual:boolean){
    ctx.save();ctx.translate(c.x+c.w/2,c.y+c.h/2);ctx.rotate(c.ang??0);
    const a=c.w,b=c.h;
    if(!visual){
      tarja(-a/2+1,-b/2+3,a,b,clima.sombra,c.selecionada?"#5cddd9":c.manilha?"#eeb66d":undefined);
      tarja(-a/2,-b/2,a,b,c.carta?FRENTE:COR_FECHADA,c.selecionada?"#5cddd9":c.manilha?"#eeb66d":"#38515a");
    }
    if(!visual&&papel2d){
      ctx.save();ctx.beginPath();ctx.roundRect(-a/2+1,-b/2+1,Math.max(1,a-2),Math.max(1,b-2),Math.min(6,b*.10));ctx.clip();
      ctx.globalCompositeOperation="multiply";ctx.globalAlpha=.6;ctx.fillStyle=papel2d;
      ctx.fillRect(-a/2,-b/2,a,b);ctx.restore();
    }
    if(c.carta){
      const cor=c.carta.naipe==="copas"||c.carta.naipe==="ouros"?"#a6403c":"#183244";
      ctx.strokeStyle=c.manilha?"#c18940":"#82745366";ctx.lineWidth=Math.max(.65,a*.018);
      ctx.beginPath();ctx.roundRect(-a*.43,-b*.44,a*.86,b*.88,Math.min(6,b*.09));ctx.stroke();
      const naipe=NAIPES[c.carta.naipe],valor=c.carta.valor;
      const detalhada=a>=48;
      texto(valor,-a*.285,-b*.30,Math.max(7,Math.floor(a*(detalhada ? .28 : .36))),cor);
      if(detalhada&&/^[2-7]$/.test(valor)){
        for(const [x,y] of pontosCartaTruco(valor))texto(naipe,x*a,y*b,Math.floor(a*.28),cor);
      }else{
        if(detalhada&&["J","Q","K"].includes(valor)){
          // Brasão autoral, emoldurado por arabescos simples de impressão.
          ctx.save();ctx.strokeStyle="#9e7847";ctx.lineWidth=Math.max(.8,a*.025);
          ctx.beginPath();ctx.moveTo(-a*.25,-b*.20);ctx.lineTo(a*.25,-b*.20);
          ctx.quadraticCurveTo(a*.25,b*.10,0,b*.25);ctx.quadraticCurveTo(-a*.25,b*.10,-a*.25,-b*.20);ctx.stroke();
          ctx.beginPath();ctx.moveTo(-a*.15,-b*.19);ctx.lineTo(-a*.13,-b*.27);ctx.lineTo(0,-b*.20);
          ctx.lineTo(a*.09,-b*.28);ctx.lineTo(a*.15,-b*.19);ctx.stroke();ctx.restore();
        }
        texto(naipe,0,-b*.015,Math.max(9,Math.floor(a*(detalhada ? .52 : .68))),cor);
      }
      if(detalhada)texto(naipe,-a*.285,-b*.175,Math.floor(a*.18),cor);
      ctx.rotate(Math.PI);texto(valor,-a*.285,-b*.30,Math.max(7,Math.floor(a*(detalhada ? .28 : .36))),cor);
      if(detalhada)texto(naipe,-a*.285,-b*.175,Math.floor(a*.18),cor);
    }else{
      ctx.strokeStyle="#9ac9bf";ctx.lineWidth=Math.max(.5,a*.017);
      ctx.beginPath();ctx.roundRect(-a*.40,-b*.425,a*.80,b*.85,Math.min(4,b*.10));ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,-b*.20);ctx.lineTo(a*.23,0);ctx.lineTo(0,b*.20);ctx.lineTo(-a*.23,0);ctx.closePath();ctx.stroke();
      ctx.fillStyle="#bc9b63";ctx.beginPath();ctx.arc(0,0,Math.max(.6,a*.034),0,Math.PI*2);ctx.fill();
      if(a>=40){
        ctx.strokeStyle="#bc9b6380";
        for(let i=0;i<8;i++){
          ctx.save();ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.ellipse(0,-b*.13,a*.06,b*.14,0,0,Math.PI*2);ctx.stroke();ctx.restore();
        }
      }
    }
    ctx.restore();
  }
  function marca(c:CartaTruco|null,e:EstadoTruco){return !!c&&forcaCartaTruco(c,e.variante,e.manilha)>=100;}
  function pintar(e:EstadoTruco,sel:number,dt:number){
    if(w<30||h<68)return;
    qualidade.registrar(dt*1000,!document.hidden);
    const d=Math.min(.05,Math.max(0,dt)),previa=maoAnterior===e.mao;
    tempo+=d;if(!previa){entradas.clear();maoAnterior=e.mao;}
    const curto=h<350,compacto=w<480||curto;
    const largura=Math.min(w-25,770),xx=(w-largura)/2;
    const barY=curto?7:13,barH=curto?36:55,badgeY=barY+barH+6,badgeH=curto?17:23;
    const n=e.jogadores,cols=Math.min(n,w<530?4:8),rows=Math.ceil(n/cols),seatW=largura/cols;
    const topo=badgeY+rows*(badgeH+4);
    const rx=Math.min(w*.46,630),ry=Math.max(18,h*.398),cx=w/2,cy=h*.486;
    const mao=e.maos[vagaLocal]??[],tamanho=Math.min(curto?46:66,w*.14,h*.168),atlas:VisualCartaTruco[]=[];
    const vaza=e.vazas.at(-1),jogadas=vaza?.jogadas??[];
    const bandaW=largura*.72, cardW=Math.min(curto?28:52,bandaW/(Math.min(4,n)+.3)*.69),cardH=cardW*1.42;
    const dispersao=cardW*1.28,maxMesa=w<530?4:8;
    const campoY=Math.max(topo+33,h*.35);
    const compactH=curto?cardH*.86:cardH;
    const cardBaseX=cx+largura*.08;
    const destino=(k:number)=>{
      const fila=Math.floor(k/maxMesa),col=k%maxMesa,limite=Math.min(maxMesa,jogadas.length-fila*maxMesa);
      return{x:cardBaseX+(col-(limite-1)*.5)*dispersao-cardW/2,y:campoY+fila*(compactH+5)};
    };
    const eventosAtivos=new Set<string>();
    for(const [k,j]of jogadas.entries()){
      const alvo=destino(k),key=e.mao+":"+e.vazas.length+":"+k+":"+j.jogador;
      eventosAtivos.add(key);
      if(!entradas.has(key))entradas.set(key,previa?tempo:tempo-.4);
      const dec=Math.min(1,(tempo-(entradas.get(key)??0))/.31),q0=1-(1-dec)**3;
      const bx=xx+(j.jogador%cols+.5)*seatW,by=badgeY+Math.floor(j.jogador/cols)*(badgeH+4)+badgeH;
      const carta=j.coberta?null:j.carta;
      atlas.push({x:bx-cardW/2+(alvo.x-bx+cardW/2)*q0,y:by+(alvo.y-by)*q0-Math.sin(dec*Math.PI)*Math.min(22,cardW*.48),
        w:cardW,h:compactH,carta,manilha:marca(carta,e),ang:(k%2?.055:-.055)*q0,voo:3*(1-dec)});
    }
    for(const key of entradas.keys())if(!eventosAtivos.has(key))entradas.delete(key);
    const vx=xx+largura*.12,vy=campoY-2;
    if(e.variante==="paulista")atlas.push({x:vx-cardW/2,y:vy,w:cardW,h:compactH,carta:e.vira,ang:-.085});
    const cw=tamanho,ch=tamanho*1.40,mY=h-ch-19,left=cx-(Math.max(1,mao.length)*cw+(mao.length-1)*7)/2;
    mao.forEach((c,i)=>{
      atlas.push({x:left+i*(cw+7),y:mY-(i===sel?Math.min(10,ch*.12):0),w:cw,h:ch,carta:c,selecionada:i===sel,manilha:marca(c,e)});
    });
    ctx.clearRect(0,0,w,h);
    const visual=cena?.pintar(cx,cy,rx,ry,atlas,dt)??false;
    canvas.dataset.visual=visual?"3d":"2d";canvas.dataset.vagas=String(e.jogadores);canvas.dataset.pos=visual?cena?.pos()??"":"direto";
    if(!visual){
      const fundo=ctx.createRadialGradient(w*clima.foco[0],h*(1-clima.foco[1]),4,w*.5,h*.5,Math.hypot(w,h)*.65);
      fundo.addColorStop(0,clima.sala[1]);fundo.addColorStop(1,clima.sala[0]);
      ctx.fillStyle=fundo;ctx.fillRect(0,0,w,h);
      const elipse=(x:number,y:number,xx:number,yy:number,cor:string|CanvasGradient)=>{
        ctx.beginPath();ctx.ellipse(x,y,xx,yy,0,0,Math.PI*2);ctx.fillStyle=cor;ctx.fill();
      };
      elipse(cx,cy+6,rx+11,ry+12,clima.sombra);
      const madeira=ctx.createLinearGradient(0,cy-ry,0,cy+ry);madeira.addColorStop(0,clima.madeira[1]);madeira.addColorStop(1,clima.madeira[0]);
      elipse(cx,cy,rx+8,ry+7,madeira);
      const feltro=ctx.createRadialGradient(cx+(clima.foco[0]-.5)*rx,cy+(0.5-clima.foco[1])*ry,3,cx,cy,Math.max(rx,ry)*1.05);
      feltro.addColorStop(0,clima.feltro[1]);feltro.addColorStop(1,clima.feltro[0]);
      elipse(cx,cy,rx,ry,feltro);ctx.strokeStyle=clima.aro;ctx.lineWidth=2;ctx.stroke();
      ctx.beginPath();ctx.ellipse(cx,cy,Math.max(1,rx-7),Math.max(1,ry-7),0,0,Math.PI*2);
      ctx.setLineDash([2,6]);ctx.strokeStyle=clima.pesponto;ctx.lineWidth=.7;ctx.stroke();ctx.setLineDash([]);
    }
    for(const c of atlas)arte(c,visual);
    tarja(xx,barY,largura,barH,"#0d262aec","#a67f55");
    texto(e.variante==="mineiro"?"MINEIRO":e.alvo===6?"RÁPIDO":"PAULISTA",xx+largura*.135,barY+(curto?10:15),compacto?8:12,"#f2cd91",largura*.22);
    texto(e.placar[0]+" : "+e.placar[1],cx,barY+(curto?10:16),compacto?17:23,"#fff1cc",largura*.38);
    texto(e.valorAposta+" tentos",xx+largura*.845,barY+(curto?10:15),compacto?9:12,e.pendente?"#fbd583":"#b9e0d3",largura*.24);
    texto(e.ultimoEvento,cx,barY+(curto?26:39),compacto?9:12,"#e3efdf",largura-12);
    for(let i=0;i<n;i++){
      const x=xx+(i%cols)*seatW,y=badgeY+Math.floor(i/cols)*(badgeH+4),vez=e.proximo===i;
      tarja(x+1,y,seatW-3,badgeH,vez?"#1b4340":"#142c35",vez?"#cba260":undefined);
      const numero=contagemRemota?.[i]??e.maos[i]?.length??0;
      texto("P"+(i+1)+" "+nome(i)+(bot(i)?" · CPU":""),x+seatW*.42,y+badgeH/2,compacto?8:11,TIMES[i%2],seatW*.68);
      texto(String(numero),x+seatW*.86,y+badgeH/2,compacto?8:11,"#e3f0e2",seatW*.18);
    }
    if(!jogadas.length)texto("Aguardando a primeira carta",cardBaseX,campoY+compactH/2,compacto?10:15,"#d4e4d6",largura*.57);
    if(e.variante==="paulista"){
      texto("VIRA",vx,vy-8,compacto?8:10,"#efd6a4");
      texto("Manilha "+e.manilha,vx,vy+compactH+10,compacto?8:11,"#f3ddb6",largura*.23);
    }else{
      texto("Manilhas fixas",vx,vy+compactH*.39,compacto?8:11,"#efd6a4",largura*.22);
      texto("4♣  7♥  A♠  7♦",vx,vy+compactH*.67,compacto?8:12,"#e8eadb",largura*.23);
    }
    const base=h-9;
    texto(e.encerrada?"Mão encerrada":e.pendente?"A aceita · B aumenta ou corre · ↓ corre":"←/→ escolhe · A joga · B pede Truco",cx,base,compacto?8:11,e.pendente&&!e.encerrada?"#face79":"#def0df",largura);
  }
  return {size,pintar,contagem(vals:number[]|undefined){contagemRemota=vals;},
    reset(){maoAnterior=-1;entradas.clear();contagemRemota=undefined;},
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}
