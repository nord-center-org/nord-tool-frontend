import {nomeCompactoVagaJogo} from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type MarcaFut={id:number;x:number;y:number;time:0|1;posse:boolean;carga:number};
export type CaixaFut={x:number;y:number;largura:number;altura:number};
const limitar=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const colide=(r:CaixaFut,o:CaixaFut)=>Math.abs(r.x-o.x)<(r.largura+o.largura)/2+3&&Math.abs(r.y-o.y)<(r.altura+o.altura)/2+3;
export function nomeFutebol(vagas:readonly Vaga[],id:number){
 const base=nomeCompactoVagaJogo(vagas,id),chave=(n:string)=>n.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR"),c=chave(base),nomes=vagas.map((_,i)=>chave(nomeCompactoVagaJogo(vagas,i)));
 return nomes.filter(n=>n===c).length>1?base+" · "+nomes.slice(0,id+1).filter(n=>n===c).length:base;
}
export function encaixarFutebol(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly CaixaFut[]):CaixaFut{
 const l=Math.max(8,Math.min(largura,w*.29,142,w-4)),a=Math.min(18,Math.max(4,h-4)),top=Math.min(84,Math.max(2,h*.23));
 const pos=(xx:number,yy:number)=>({x:limitar(xx,l/2+2,w-l/2-2),y:limitar(yy,top+a/2,h-a/2-2),largura:l,altura:a});
 const livre=(r:CaixaFut)=>ocupados.every(o=>!colide(r,o));
 for(let k=0;k<9;k++)for(const dy of k===0?[0]:[-22*k,22*k])for(const dx of [0,-l-5,l+5,-2*(l+5),2*(l+5)]){
  const r=pos(x+dx,y+dy);if(livre(r))return r;
 }
 for(let yy=top+a/2;yy<=h-a/2-2;yy+=a+4)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+5){const r=pos(xx,yy);if(livre(r))return r;}
 return pos(x,y);
}
export function sobreposicoesFutebol(rs:readonly CaixaFut[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length,0);}
export function desenharRotulosFutebol(ctx:CanvasRenderingContext2D,marcas:readonly MarcaFut[],w:number,h:number,vagas:readonly Vaga[],cores:readonly string[],cabecalho:CaixaFut){
 const caixas:CaixaFut[]=[],itens:{m:MarcaFut;r:CaixaFut;texto:string;cor:string}[]=[];
 ctx.save();ctx.font="700 11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of [...marcas].sort((a,b)=>Number(b.posse)-Number(a.posse)||b.carga-a.carga||a.id-b.id)){
  const texto=(m.posse?"◆ ":"")+nomeFutebol(vagas,m.id),r=encaixarFutebol(m.x,m.y,ctx.measureText(texto).width+14,w,h,[cabecalho,...caixas]),cor=m.posse?"#fde68a":cores[m.time];
  caixas.push(r);itens.push({m,r,texto,cor});
 }
 for(const {m,r,cor}of itens){if(Math.abs(r.x-m.x)>4||Math.abs(r.y-m.y)>4){ctx.strokeStyle=cor;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,m.y+6);ctx.lineTo(r.x,r.y);ctx.stroke();}}
 for(const {m,r,texto,cor}of itens){ctx.fillStyle="#0b1221f0";ctx.fillRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);ctx.strokeStyle=cor;ctx.lineWidth=m.posse?1.8:1;ctx.strokeRect(r.x-r.largura/2,r.y-r.altura/2,r.largura,r.altura);ctx.fillStyle="#f8fafc";ctx.fillText(texto,r.x,r.y,Math.max(1,r.largura-6));if(m.carga>0){ctx.fillStyle="#fde68a";ctx.fillRect(r.x-r.largura/2+2,r.y+r.altura/2-3,(r.largura-4)*Math.min(1,m.carga/90),2);}}
 ctx.restore();return caixas;
}
