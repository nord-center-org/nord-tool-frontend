import { nomeCompactoVagaJogo } from "../../../../utils/games/nomesPartida.ts";

type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type MarcaUsurper={id:number;x:number;y:number;alvoY:number;dono:boolean;acima:boolean};
export type CaixaUsurper={x:number;y:number;largura:number;altura:number};
const limite=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const colide=(a:CaixaUsurper,b:CaixaUsurper)=>
 Math.abs(a.x-b.x)<(a.largura+b.largura)/2+2&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+2;

export function nomeUsurper(vagas:readonly Vaga[],i:number){
 const base=nomeCompactoVagaJogo(vagas,i),chave=(n:string)=>n.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const iguais=vagas.map((_,j)=>chave(nomeCompactoVagaJogo(vagas,j))).filter(n=>n===chave(base));
 return iguais.length<=1?base:`${base} · ${vagas.slice(0,i+1).filter((_,j)=>chave(nomeCompactoVagaJogo(vagas,j))===chave(base)).length}`;
}

export function encaixarRotuloUsurper(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly CaixaUsurper[]):CaixaUsurper{
 const l=Math.max(8,Math.min(w-4,largura,Math.max(24,w*.30))),a=Math.min(17,Math.max(6,h-4));
 const pos=(xx:number,yy:number)=>({x:limite(xx,l/2+2,w-l/2-2),y:limite(yy,a/2+2,h-a/2-2),largura:l,altura:a});
 const livre=(r:CaixaUsurper)=>ocupados.every(o=>!colide(r,o));
 for(let k=0;k<=8;k++)for(const dy of k===0?[0]:[-19*k,19*k])for(const dx of [0,-l-4,l+4,-2*(l+4),2*(l+4)]){
  const r=pos(x+dx,y+dy);if(livre(r))return r;
 }
 for(let yy=a/2+2;yy<=h-a/2-2;yy+=a+3)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+4){const r=pos(xx,yy);if(livre(r))return r;}
 return pos(x,y);
}
export function sobreposicoesUsurper(rs:readonly CaixaUsurper[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length,0);}

/** A indicação de posse e nomes permanece legível na mesma coordenada em GPU e 2D. */
export function desenharRotulosUsurper(ctx:CanvasRenderingContext2D,marcas:readonly MarcaUsurper[],w:number,h:number,vagas:readonly Vaga[],cores:readonly string[],hud:CaixaUsurper){
 const caixas:CaixaUsurper[]=[];ctx.save();ctx.font="700 11px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of [...marcas].sort((a,b)=>Number(b.dono)-Number(a.dono)||a.id-b.id)){
  const texto=`${nomeUsurper(vagas,m.id)}${m.acima?" ↑":""}`,l=Math.min(Math.max(24,Math.min(w*.34,144)),ctx.measureText(texto).width+12);
  const r=encaixarRotuloUsurper(m.x,m.y,l,w,h,[hud,...caixas]),cor=cores[m.id%cores.length]??"#fff";
  if(Math.abs(r.x-m.x)>3||Math.abs(r.y-m.y)>3){ctx.strokeStyle=cor;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,limite(m.alvoY,1,h-1));ctx.lineTo(r.x,r.y);ctx.stroke();}
  ctx.fillStyle="rgba(8,16,32,.92)";ctx.fillRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);
  ctx.strokeStyle=m.dono?"#fde047":cor;ctx.lineWidth=m.dono?1.8:1;ctx.strokeRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);
  ctx.fillStyle="#f8fafc";ctx.fillText(texto,r.x,r.y,Math.max(1,r.largura-6));caixas.push(r);
 }
 ctx.restore();return caixas;
}
