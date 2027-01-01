import {nomeCompactoVagaJogo} from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type CaixaFight={x:number;y:number;largura:number;altura:number};
export type MarcaFight={id:number;x:number;y:number;hp:number;energia:number;dano:number;stocks:number};
const limitar=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const colide=(a:CaixaFight,b:CaixaFight)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+3;
export function nomeFight(vagas:readonly Vaga[],i:number){
 const base=nomeCompactoVagaJogo(vagas,i),chave=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const nomes=vagas.map((_,j)=>chave(nomeCompactoVagaJogo(vagas,j))),v=chave(base);
 return nomes.filter(n=>n===v).length>1?base+" · "+nomes.slice(0,i+1).filter(n=>n===v).length:base;
}
export function caixaFight(x:number,y:number,largura:number,w:number,h:number,ocupados:readonly CaixaFight[]):CaixaFight{
 const l=Math.max(8,Math.min(142,w*.32,w-4,largura)),a=Math.max(4,Math.min(27,h-4));
 const r=(xx:number,yy:number)=>({x:limitar(xx,l/2+2,w-l/2-2),y:limitar(yy,a/2+2,h-a/2-2),largura:l,altura:a});
 const livre=(c:CaixaFight)=>ocupados.every(o=>!colide(c,o));
 for(let k=0;k<9;k++)for(const dy of k===0?[0]:[-31*k,31*k])for(const dx of [0,-l-5,l+5,-2*(l+5),2*(l+5)]){const c=r(x+dx,y+dy);if(livre(c))return c;}
 for(let yy=a/2+2;yy<=h-a/2-2;yy+=a+5)for(let xx=l/2+2;xx<=w-l/2-2;xx+=l+5){const c=r(xx,yy);if(livre(c))return c;}
 return r(x,y);
}
export function sobreposicoesFight(rs:readonly CaixaFight[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length,0);}
export function alturaCorpoFight(w:number,h:number){return Math.max(1,Math.min(w*.11,h*.16,84));}
export function desenharRotulosFight(ctx:CanvasRenderingContext2D,marcas:readonly MarcaFight[],vagas:readonly Vaga[],w:number,h:number){
 const topo={x:w-72,y:17,largura:140,altura:30},caixas:CaixaFight[]=[],itens:{r:CaixaFight;m:MarcaFight;texto:string}[]=[];
 ctx.save();ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const m of marcas){
  const texto=nomeFight(vagas,m.id)+" · "+Math.round(m.dano)+"% · "+m.stocks+"♥",r=caixaFight(m.x,m.y,ctx.measureText(texto).width+12,w,h,[topo,...caixas]);
  caixas.push(r);itens.push({r,m,texto});
 }
 for(const {r,m}of itens)if(Math.abs(r.x-m.x)+Math.abs(r.y-m.y)>8){ctx.strokeStyle="#d6e8fdb0";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,m.y+9);ctx.lineTo(r.x,r.y);ctx.stroke();}
 for(const {r,m,texto}of itens){
  const x=r.x-r.largura/2,y=r.y-r.altura/2,b=r.largura-8;
  ctx.fillStyle="#081321ee";ctx.fillRect(x,y,r.largura,r.altura);ctx.strokeStyle="#9ab5d580";ctx.strokeRect(x,y,r.largura,r.altura);
  ctx.fillStyle="#f7fbff";ctx.fillText(texto,r.x,y+7,Math.max(1,r.largura-6));
  ctx.fillStyle="#26384a";ctx.fillRect(x+4,y+15,b,4);ctx.fillRect(x+4,y+21,b,3);
  ctx.fillStyle=m.hp>50?"#7ef4a8":"#ff8299";ctx.fillRect(x+4,y+15,b*limitar(m.hp/100,0,1),4);
  ctx.fillStyle="#3fdcf4";ctx.fillRect(x+4,y+21,b*limitar(m.energia/100,0,1),3);
 }
 ctx.restore();return {caixas,sobreposicoes:sobreposicoesFight([topo,...caixas])};
}
