import {nomeCompactoVagaJogo} from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type CaixaPesca={x:number;y:number;largura:number;altura:number};
export type MarcaPesca={id:number;x:number;y:number;cor:string;profundidade:number;valor:number;modo:"pescaria"|"mergulho";fisgado:boolean;carga:number;voltando:boolean};
export type MensagemPesca={x:number;y:number;texto:string;cor:string;t:number};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function nomePesca(vagas:readonly Vaga[],i:number){
 const chave=(x:string)=>x.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const nome=nomeCompactoVagaJogo(vagas,i),n=chave(nome),ns=vagas.map((_,j)=>chave(nomeCompactoVagaJogo(vagas,j)));
 return ns.filter(x=>x===n).length>1?nome+" · "+ns.slice(0,i+1).filter(x=>x===n).length:nome;
}
const colide=(a:CaixaPesca,b:CaixaPesca)=>Math.abs(a.x-b.x)<(a.largura+b.largura)/2+3&&Math.abs(a.y-b.y)<(a.altura+b.altura)/2+3;
export function caixaPesca(x:number,y:number,l:number,w:number,h:number,ocupados:readonly CaixaPesca[]):CaixaPesca{
 const largura=Math.max(4,Math.min(l,w*.31,144,w-4)),altura=Math.max(4,Math.min(30,h-4));
 const r=(xx:number,yy:number)=>({x:clamp(xx,largura/2+2,w-largura/2-2),y:clamp(yy,altura/2+2,h-altura/2-2),largura,altura});
 const livre=(q:CaixaPesca)=>ocupados.every(o=>!colide(q,o));
 let melhor:CaixaPesca|undefined,dist=Infinity;
 const avaliar=(q:CaixaPesca)=>{const d=Math.hypot((q.x-x)*1.2,q.y-y);if(d<dist&&livre(q)){dist=d;melhor=q;}};
 for(let k=0;k<10;k++)for(const dy of k===0?[0]:[-k*(altura+4),k*(altura+4)])for(const dx of [0,-largura-5,largura+5,-2*(largura+5),2*(largura+5)])avaliar(r(x+dx,y+dy));
 if(melhor)return melhor;
 for(let yy=altura/2+2;yy<=h-altura/2-2;yy+=altura+4)for(let xx=largura/2+2;xx<=w-largura/2-2;xx+=largura+5)avaliar(r(xx,yy));
 return melhor??r(x,y);
}
export function sobreposicoesPesca(rs:readonly CaixaPesca[],bloqueios:readonly CaixaPesca[]=[]){return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>colide(r,o)).length+bloqueios.filter(o=>colide(r,o)).length,0);}
export function textoMedidorPesca(m:MarcaPesca){
 const p=clamp(Math.round(m.valor*100),0,100);
 return m.modo==="pescaria"?(m.fisgado?`Tensão ${p}%`:"Linha livre"):(m.voltando?"Voltando":`O₂ ${p}% · 💰${m.carga}`);
}
export function desenharRotulosPesca(ctx:CanvasRenderingContext2D,marcas:readonly MarcaPesca[],vagas:readonly Vaga[],w:number,h:number,bloqueios:readonly CaixaPesca[]){
 const caixas:CaixaPesca[]=[],itens:{r:CaixaPesca;m:MarcaPesca;nome:string;info:string}[]=[];
 ctx.save();ctx.font="800 "+(w<500?10:12)+"px system-ui";ctx.textBaseline="middle";ctx.textAlign="center";
 for(const m of marcas){const nome=nomePesca(vagas,m.id),info=textoMedidorPesca(m)+" · "+Math.max(0,Math.round(m.profundidade))+"m",r=caixaPesca(m.x,m.y,Math.max(ctx.measureText(nome).width,ctx.measureText(info).width)+13,w,h,[...bloqueios,...caixas]);caixas.push(r);itens.push({r,m,nome,info});}
 for(const {r,m}of itens)if(Math.abs(r.x-m.x)+Math.abs(r.y-m.y)>8){ctx.strokeStyle=m.cor;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x,m.y+10);ctx.lineTo(r.x,r.y);ctx.stroke();}
 for(const {r,m,nome,info}of itens){const x=r.x-r.largura/2,y=r.y-r.altura/2;ctx.fillStyle="#101823ed";ctx.fillRect(x,y,r.largura,r.altura);ctx.strokeStyle=m.cor;ctx.strokeRect(x,y,r.largura,r.altura);ctx.fillStyle="#f8fafc";ctx.fillText(nome,r.x,y+7,Math.max(1,r.largura-8));
  ctx.fillStyle="#dbeafe";ctx.font="700 "+(w<500?9:10)+"px system-ui";ctx.fillText(info,r.x,y+17,Math.max(1,r.largura-8));ctx.font="800 "+(w<500?10:12)+"px system-ui";
  const l=r.largura-8,p=clamp(m.valor,0,1);ctx.fillStyle="#344155";ctx.fillRect(x+4,y+24,l,3);
  ctx.fillStyle=m.modo==="pescaria"?(p>.75?"#ef4444":p>.45?"#facc15":"#22c55e"):(p<=.30?"#ef4444":p<=.50?"#facc15":"#38bdf8");ctx.fillRect(x+4,y+24,l*p,3);
 }
 ctx.restore();return {caixas,sobreposicoes:sobreposicoesPesca(caixas,bloqueios)};
}
/** Orçamento visual: evita rajadas de texto escondendo a linha e preserva avisos críticos. */
export function adicionarMensagemPesca(lista:MensagemPesca[],m:MensagemPesca,limite:number){
 limite=Math.max(1,Math.floor(limite));const crit=(x:MensagemPesca)=>x.cor==="#f87171";
 if(lista.some(x=>x.texto===m.texto&&Math.hypot(x.x-m.x,x.y-m.y)<1.6&&x.t<.25))return;
 while(lista.length>=limite){const i=lista.findIndex(x=>!crit(x));if(i>=0)lista.splice(i,1);else if(crit(m))lista.shift();else return;}
 lista.push(m);
}
