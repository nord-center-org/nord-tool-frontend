import { nomeCompactoVagaJogo } from "../../../../utils/games/nomesPartida.ts";

type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type MarcaBatata={id:number;x:number;y:number;alvoY:number;portador:boolean;protegido:boolean};
export type CaixaBatata={x:number;y:number;largura:number;altura:number};
const limitar=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const colide=(a:CaixaBatata,b:CaixaBatata)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+3;
export function nomeBatata(vagas:readonly Vaga[],id:number){
 const base=nomeCompactoVagaJogo(vagas,id),chave=(n:string)=>n.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const nomes=vagas.map((_,i)=>chave(nomeCompactoVagaJogo(vagas,i)));
 return nomes.filter(n=>n===chave(base)).length>1?`${base} · ${nomes.slice(0,id+1).filter(n=>n===chave(base)).length}`:base;
}
export function sobreposicoesBatata(rs:readonly CaixaBatata[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length,0);}
export function encaixarBatata(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly CaixaBatata[]):CaixaBatata{
 const l=Math.max(8,Math.min(w-4,largura,Math.max(24,w*.34))),a=Math.min(18,Math.max(4,h-4));
 const pos=(xx:number,yy:number)=>({x:limitar(xx,l/2+2,w-l/2-2),y:limitar(yy,a/2+2,h-a/2-2),largura:l,altura:a});
 const livre=(r:CaixaBatata)=>ocupados.every(o=>!colide(r,o));
 for(let k=0;k<=8;k++)for(const dy of k===0?[0]:[-22*k,22*k])for(const dx of [0,-l-6,l+6,-2*(l+6),2*(l+6)]){
  const r=pos(x+dx,y+dy);if(livre(r))return r;
 }
 for(let yy=a/2+2;yy<=h-a/2-2;yy+=a+4)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+6){const r=pos(xx,yy);if(livre(r))return r;}
 return pos(x,y);
}
/** Mesmo HUD no 3D e no fallback, sem mudar a posição física. ◆ portador, ◇ imune ao repasse. */
export function desenharRotulosBatata(ctx:CanvasRenderingContext2D,marcas:readonly MarcaBatata[],w:number,h:number,vagas:readonly Vaga[],cores:readonly string[],cabecalho:CaixaBatata){
 const caixas:CaixaBatata[]=[],itens:{marca:MarcaBatata;rotulo:CaixaBatata;texto:string;cor:string}[]=[];ctx.save();ctx.font="700 12px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of [...marcas].sort((a,b)=>Number(b.portador)-Number(a.portador)||a.id-b.id)){
  const texto=(m.portador?"◆ ":m.protegido?"◇ ":"")+nomeBatata(vagas,m.id);
  const l=Math.min(Math.max(24,Math.min(w*.34,148)),ctx.measureText(texto).width+14),r=encaixarBatata(m.x,m.y,l,w,h,[cabecalho,...caixas]),cor=m.portador?"#fbd27a":cores[m.id%cores.length]??"#fff";
  caixas.push(r);itens.push({marca:m,rotulo:r,texto,cor});
 }
 // Primeiro as guias; depois todas as placas. Nenhuma linha sobre o texto de outra vaga.
 for(const {marca:m,rotulo:r,cor} of itens){
  if(Math.abs(r.x-m.x)>3||Math.abs(r.y-m.y)>3){
   ctx.strokeStyle=cor;ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(m.x,limitar(m.alvoY,1,h-1));ctx.lineTo(r.x,r.y);ctx.stroke();
  }
 }
 for(const {marca:m,rotulo:r,texto,cor} of itens){
  ctx.fillStyle="#07141e";ctx.fillRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);
  ctx.strokeStyle=cor;ctx.lineWidth=m.portador?1.8:1;ctx.strokeRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);
  ctx.fillStyle=m.portador?"#ffe0a0":"#f8fafc";ctx.fillText(texto,r.x,r.y,Math.max(1,r.largura-6));
 }
 ctx.restore();return caixas;
}
