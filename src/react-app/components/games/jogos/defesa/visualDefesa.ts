import {nomeCompactoVagaJogo} from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type CaixaDefesa={x:number;y:number;largura:number;altura:number};
export type MarcaDefesa={id:number;x:number;y:number;icone:string;cor:string};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function nomeDefesa(vagas:readonly Vaga[],i:number){
 const chave=(x:string)=>x.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const nome=nomeCompactoVagaJogo(vagas,i),n=chave(nome),ns=vagas.map((_,j)=>chave(nomeCompactoVagaJogo(vagas,j)));
 return ns.filter(x=>x===n).length>1?nome+" · "+ns.slice(0,i+1).filter(x=>x===n).length:nome;
}
const colide=(a:CaixaDefesa,b:CaixaDefesa)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+3;
export function caixaDefesa(x:number,y:number,l:number,a:number,w:number,h:number,ocupados:readonly CaixaDefesa[]):CaixaDefesa{
 const largura=Math.max(4,Math.min(l,w*.33,140,w-4)),altura=Math.max(4,Math.min(a,h-4));
 const r=(xx:number,yy:number)=>({x:clamp(xx,largura/2+2,w-largura/2-2),y:clamp(yy,altura/2+2,h-altura/2-2),largura,altura});
 const livre=(q:CaixaDefesa)=>ocupados.every(o=>!colide(q,o));
 let melhor:CaixaDefesa|undefined,dist=Infinity;
 const avaliar=(q:CaixaDefesa)=>{if(!livre(q))return;const d=Math.hypot((q.x-x)*1.2,q.y-y);if(d<dist){dist=d;melhor=q;}};
 for(let k=0;k<10;k++)for(const dy of k===0?[0]:[-k*(altura+4),k*(altura+4)])for(const dx of [0,-largura-5,largura+5,-2*(largura+5),2*(largura+5)])avaliar(r(x+dx,y+dy));
 if(melhor)return melhor;
 for(let yy=altura/2+2;yy<=h-altura/2-2;yy+=altura+4)for(let xx=largura/2+2;xx<=w-largura/2-2;xx+=largura+5)avaliar(r(xx,yy));
 return melhor??r(x,y);
}
export function sobreposicoesDefesa(rs:readonly CaixaDefesa[],bloqueios:readonly CaixaDefesa[]=[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length+bloqueios.filter(o=>colide(r,o)).length,0);}
export function desenharRotulosDefesa(ctx:CanvasRenderingContext2D,marcas:readonly MarcaDefesa[],vagas:readonly Vaga[],w:number,h:number,bloqueios:readonly CaixaDefesa[]){
 const caixas:CaixaDefesa[]=[],itens:{r:CaixaDefesa;m:MarcaDefesa;texto:string}[]=[];
 ctx.save();ctx.font="800 "+(w<500?10:12)+"px system-ui";ctx.textBaseline="middle";ctx.textAlign="center";
 for(const m of marcas){const texto=nomeDefesa(vagas,m.id)+" "+m.icone,r=caixaDefesa(m.x,m.y,ctx.measureText(texto).width+14,18,w,h,[...bloqueios,...caixas]);caixas.push(r);itens.push({r,m,texto});}
 for(const {r,m}of itens)if(Math.abs(r.x-m.x)+Math.abs(r.y-m.y)>8){ctx.strokeStyle=m.cor;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,m.y+9);ctx.lineTo(r.x,r.y);ctx.stroke();}
 for(const {r,m,texto}of itens){const x=r.x-r.largura/2,y=r.y-r.altura/2;ctx.fillStyle="#101823ed";ctx.fillRect(x,y,r.largura,r.altura);ctx.strokeStyle=m.cor;ctx.strokeRect(x,y,r.largura,r.altura);ctx.fillStyle="#f8fafc";ctx.fillText(texto,r.x,r.y,Math.max(1,r.largura-8));}
 ctx.restore();return {caixas,sobreposicoes:sobreposicoesDefesa(caixas,bloqueios)};
}
