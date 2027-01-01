import { ALTURA_CAMADA, CAI_APOS, alturaDaCamada, type EstadoHex } from "../../../../utils/games/hexagonos.ts";
import { nomeCompactoVagaJogo } from "../../../../utils/games/nomesPartida.ts";

type Ponto = { x: number; y: number; z: number };
type Vaga = { nome?: string | null; bot?: unknown; reserva?: boolean };
const FOV_TAN = Math.tan(21 * Math.PI / 180), DIAG = Math.SQRT1_2, MARGEM = .80;
const limitar=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function camadaVisivelHex(e:EstadoHex,y:number){return limitar(Math.round(-y/ALTURA_CAMADA),0,e.camadas-1);}
export function camadaMaisBaixaHex(e:EstadoHex){return Math.max(0,...e.jogadores.filter(j=>j.vivo).map(j=>camadaVisivelHex(e,j.y)));}

/** Enquadra a arena inteira e todos os corpos/etiquetas (incluindo quem ainda está caindo).
 * A projeção usa a vista de 45°, fov 42°, com margem em ambos os eixos. */
export function cameraCompartilhadaHex(e:EstadoHex,aspect:number,alvoAtual?:number,interpolados:readonly Ponto[]=[]){
 const vivos=e.jogadores.filter(j=>j.vivo);
 const camadas=vivos.map(j=>camadaVisivelHex(e,j.y));
 const maxCamada=Math.max(0,...camadas),minCamada=camadas.length?Math.min(...camadas):0;
 const pontosExtras=[...vivos,...interpolados];
 const yMin=Math.min(alturaDaCamada(maxCamada)-.5,...pontosExtras.map(j=>j.y-.5));
 const yMax=Math.max(alturaDaCamada(minCamada)+2.5,...pontosExtras.map(j=>j.y+2.5));
 const alvo=(yMin+yMax)/2, y=Number.isFinite(alvoAtual)?alvoAtual!:alvo;
 const R=e.raio+(e.modo==="sumo"?1:0),xMax=R*Math.sqrt(3)+1.2,zMax=R*1.5+1.2;
 const pontos:Ponto[]=[];
 for(const xx of [-xMax,xMax])for(const zz of [-zMax,zMax])for(const yy of [yMin,yMax])pontos.push({x:xx,y:yy,z:zz});
 for(const j of pontosExtras)for(const x of [j.x-1,j.x+1])for(const yy of [j.y-.5,j.y+2.5])pontos.push({x,y:yy,z:j.z});
 const a=limitar(Number.isFinite(aspect)&&aspect>0?aspect:1,.04,20);
 let dist=12;
 for(const p of pontos){
 const dy=p.y-y,prof=(dy+p.z)*DIAG,cima=(dy-p.z)*DIAG;
 dist=Math.max(dist,prof+Math.abs(p.x)/(FOV_TAN*a*MARGEM),prof+Math.abs(cima)/(FOV_TAN*MARGEM));
 }
 return {alvo,dist:dist+1.5};
}
export function projetarHex(p:Ponto,alvo:number,dist:number,aspect:number){
 const dy=p.y-alvo,prof=dist-(dy+p.z)*DIAG;
 return {x:p.x/(prof*FOV_TAN*aspect),y:(dy-p.z)*DIAG/(prof*FOV_TAN)};
}

export type MarcaHex={id:number;x:number;y:number;camada:number;dash:boolean;caindo:boolean};
export type RotuloHex={x:number;y:number;largura:number};
const colide=(a:RotuloHex,b:RotuloHex)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<16;
export function sobreposicoesHex(rs:readonly RotuloHex[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length,0);}
export function encaixarRotuloHex(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly RotuloHex[]):RotuloHex{
 const l=Math.max(12,Math.min(w-4,largura)),lim=(xx:number,yy:number)=>({x:limitar(xx,l/2+2,w-l/2-2),y:limitar(yy,10,h-10),largura:l});
 const livre=(r:RotuloHex)=>ocupados.every(o=>!colide(r,o));
 for(let k=0;k<=8;k++)for(const dy of k===0?[0]:[-16*k,16*k])for(const dx of [0,-(l+5),l+5,-2*(l+5),2*(l+5)]){
  const r=lim(x+dx,y+dy);if(livre(r))return r;
 }
 for(let yy=10;yy<=h-10;yy+=17)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+5){const r=lim(xx,yy);if(livre(r))return r;}
 return lim(x,y);
}
function nomeHex(vagas:readonly Vaga[],id:number){
 const n=nomeCompactoVagaJogo(vagas,id),iguais=vagas.map((_,i)=>nomeCompactoVagaJogo(vagas,i)).filter(x=>x===n);
 return iguais.length>1?`${n} · ${vagas.slice(0,id+1).filter((_,i)=>nomeCompactoVagaJogo(vagas,i)===n).length}`:n;
}
/** Etiquetas em pixels CSS, com guias e a camada explícita, sobre a cena 3D ou o mapa. */
export function desenharRotulosHex(ctx:CanvasRenderingContext2D,marcas:readonly MarcaHex[],w:number,h:number,vagas:readonly Vaga[],cores:readonly string[]){
 const rotulos:RotuloHex[]=[];ctx.save();ctx.font="700 11px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of marcas){
  const nome=`${nomeHex(vagas,m.id)} · C${m.camada+1}${m.caindo?" ↓":""}`;
  const max=Math.max(24,Math.min(w*.34,126)),largura=Math.min(max,ctx.measureText(nome).width+12),r=encaixarRotuloHex(m.x,m.y-13,largura,w,h,rotulos);
  const cor=cores[m.id%cores.length]??"#fff";
  ctx.strokeStyle=cor;ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(r.x,r.y);ctx.stroke();
  ctx.fillStyle=cor;ctx.beginPath();ctx.arc(m.x,m.y,2.8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(5,12,28,.88)";ctx.fillRect(r.x-r.largura/2,r.y-7,r.largura,14);
  ctx.strokeStyle=cor;ctx.lineWidth=1;ctx.strokeRect(r.x-r.largura/2,r.y-7,r.largura,14);
  ctx.fillStyle="#f8fafc";ctx.fillText(nome,r.x,r.y,Math.max(1,r.largura-6));
  rotulos.push(r);
 }
 ctx.restore();return rotulos;
}

type TemaHex={nome:string;camadas:readonly string[];ceu:string};
/** Visão de todas as camadas sem GPU; conserva estado e os controles do motor. */
export function desenharMapaHex(ctx:CanvasRenderingContext2D,e:EstadoHex,w:number,h:number,tema:TemaHex,vagas:readonly Vaga[],cores:readonly string[]){
 ctx.save();ctx.fillStyle=tema.ceu;ctx.fillRect(0,0,w,h);
 const horizontal=w>h*1.12,cols=horizontal?e.camadas:1,rows=horizontal?1:e.camadas;
 const topo=Math.min(30,h*.1),gap=6,pw=(w-gap*(cols+1))/cols,ph=(h-topo-gap*(rows+1))/rows;
 const R=e.raio+(e.modo==="sumo"?1:0),mx=R*Math.sqrt(3)+1.1,mz=R*1.5+1.1;
 const marcas:MarcaHex[]=[];
 ctx.font="700 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f8fafc";
 ctx.fillText(`Visão 2D · ${tema.nome} · ${Math.max(0,Math.ceil((e.duracao-e.passo)/60))}s`,w/2,13,Math.max(1,w-8));
 for(let k=0;k<e.camadas;k++){
  const x0=gap+(k%cols)*(pw+gap),y0=topo+gap+Math.floor(k/cols)*(ph+gap);
  const escala=Math.max(.1,Math.min((pw-12)/(2*mx),(ph-24)/(2*mz))),cx=x0+pw/2,cy=y0+ph/2+7;
  const X=(x:number)=>cx+x*escala,Y=(z:number)=>cy+z*escala;
  ctx.fillStyle="rgba(15,23,42,.75)";ctx.fillRect(x0,y0,pw,ph);ctx.strokeStyle="#334155";ctx.strokeRect(x0,y0,pw,ph);
  ctx.fillStyle="#e2e8f0";ctx.font="700 11px system-ui";ctx.fillText(e.camadas>1?`Camada ${k+1}`:"Sumô",cx,y0+9,pw-4);
  for(const p of e.pisos)if(p.camada===k&&p.caiuEm===null){
   const x=X(p.x),y=Y(p.z),raio=escala*.96;ctx.beginPath();
   for(let a=0;a<6;a++){const ang=a*Math.PI/3;ctx.lineTo(x+Math.sin(ang)*raio,y+Math.cos(ang)*raio);}ctx.closePath();
   ctx.fillStyle=p.pisadoEm===null?tema.camadas[k%tema.camadas.length]:"#f5b942";ctx.fill();
   ctx.strokeStyle="rgba(15,23,42,.75)";ctx.lineWidth=Math.max(.6,escala*.035);ctx.stroke();
   if(p.pisadoEm!==null){ctx.beginPath();ctx.moveTo(x-raio*.4,y-raio*.4);ctx.lineTo(x+raio*.10,y);ctx.lineTo(x-raio*.2,y+raio*.18);ctx.lineTo(x+raio*.4,y+raio*.5);ctx.strokeStyle=e.passo-p.pisadoEm>=CAI_APOS-10?"#991b1b":"#7c2d12";ctx.lineWidth=1.5;ctx.stroke();}
  }
  for(const j of e.jogadores)if(j.vivo&&camadaVisivelHex(e,j.y)===k){
   const x=limitar(X(j.x),x0+7,x0+pw-7),y=limitar(Y(j.z),y0+20,y0+ph-7),r=Math.max(3.5,Math.min(8,escala*.45));
   ctx.fillStyle=cores[j.id%cores.length]??"#fff";ctx.strokeStyle="#0f172a";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
   if(e.passo>=j.dashPronto){ctx.strokeStyle="#fef3c7";ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r+2,0,Math.PI*2);ctx.stroke();}
   marcas.push({id:j.id,x,y,camada:k,dash:e.passo>=j.dashPronto,caindo:!j.noChao&&j.vy<0});
  }
 }
 const rotulos=desenharRotulosHex(ctx,marcas,w,h,vagas,cores);ctx.restore();return {rotulos,marcas};
}
