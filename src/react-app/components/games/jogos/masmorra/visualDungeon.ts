import {nomeCompactoVagaJogo} from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type CaixaDungeon={x:number;y:number;largura:number;altura:number};
export type MarcaDungeon={id:number;x:number;y:number;hp:number;hpMax:number;fantasma:boolean};
const limite=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const colide=(a:CaixaDungeon,b:CaixaDungeon)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+3;
export function nomeDungeon(vagas:readonly Vaga[],i:number){
 const n=nomeCompactoVagaJogo(vagas,i),chave=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR"),ns=vagas.map((_,j)=>chave(nomeCompactoVagaJogo(vagas,j))),v=chave(n);
 return ns.filter(x=>x===v).length>1?n+" · "+ns.slice(0,i+1).filter(x=>x===v).length:n;
}
export function caixaDungeon(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly CaixaDungeon[]):CaixaDungeon{
 const l=Math.max(8,Math.min(136,w*.32,w-4,largura)),a=Math.max(4,Math.min(22,h-4));
 const r=(xx:number,yy:number)=>({x:limite(xx,l/2+2,w-l/2-2),y:limite(yy,a/2+2,h-a/2-2),largura:l,altura:a});
 const livre=(q:CaixaDungeon)=>ocupados.every(o=>!colide(q,o));
 for(let k=0;k<10;k++)for(const dy of k===0?[0]:[-26*k,26*k])for(const dx of [0,-l-5,l+5,-2*(l+5),2*(l+5)]){const q=r(x+dx,y+dy);if(livre(q))return q;}
 for(let yy=a/2+2;yy<=h-a/2-2;yy+=a+4)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+5){const q=r(xx,yy);if(livre(q))return q;}
 return r(x,y);
}
export function sobreposicoesDungeon(rs:readonly CaixaDungeon[],bloqueios:readonly CaixaDungeon[]=[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length+bloqueios.filter(o=>colide(r,o)).length,0);}
export function desenharRotulosDungeon(ctx:CanvasRenderingContext2D,marcas:readonly MarcaDungeon[],vagas:readonly Vaga[],w:number,h:number,bloqueios:readonly CaixaDungeon[]){
 const caixas:CaixaDungeon[]=[],itens:{r:CaixaDungeon;m:MarcaDungeon;texto:string}[]=[];
 ctx.save();ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of marcas){
  const texto=nomeDungeon(vagas,m.id)+(m.fantasma?" · fantasma":""),r=caixaDungeon(m.x,m.y,ctx.measureText(texto).width+12,w,h,[...bloqueios,...caixas]);
  caixas.push(r);itens.push({r,m,texto});
 }
 for(const {r,m}of itens)if(Math.abs(r.x-m.x)+Math.abs(r.y-m.y)>8){ctx.strokeStyle="#d7d4e5a0";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,m.y+8);ctx.lineTo(r.x,r.y);ctx.stroke();}
 for(const {r,m,texto}of itens){
  const x=r.x-r.largura/2,y=r.y-r.altura/2,n=Math.max(1,Math.ceil(m.hpMax/2)),bw=Math.max(1,(r.largura-8)/n-2);
  ctx.fillStyle="#101017eb";ctx.fillRect(x,y,r.largura,r.altura);ctx.strokeStyle=m.fantasma?"#c4b5fd":"#d7b97d80";ctx.strokeRect(x,y,r.largura,r.altura);ctx.fillStyle=m.fantasma?"#ddd6fe":"#fff6db";ctx.fillText(texto,r.x,y+7,Math.max(1,r.largura-6));
  for(let k=0;k<n;k++){const cheio=m.hp-k*2;ctx.fillStyle=cheio>=2?"#ef4444":cheio===1?"#fca5a5":"#4b4351";ctx.fillRect(x+4+k*(bw+2),y+14,bw,5);}
 }
 ctx.restore();return {caixas,sobreposicoes:sobreposicoesDungeon(caixas,bloqueios)};
}
