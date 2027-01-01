import { nomeCompactoVagaJogo } from "../../../../utils/games/nomesPartida.ts";
type Vaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export type CaixaParkour={x:number;y:number;largura:number;altura:number};
const limitar=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
/** Nomes de exibição, nunca login ou P1. Homônimos recebem ordinal estável. */
export function nomeParkour(vagas:readonly Vaga[],id:number){
 const base=nomeCompactoVagaJogo(vagas,id),chave=(n:string)=>n.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const nomes=vagas.map((_,i)=>chave(nomeCompactoVagaJogo(vagas,i)));
 const igual=chave(base);return nomes.filter(n=>n===igual).length>1?base+" · "+nomes.slice(0,id+1).filter(n=>n===igual).length:base;
}
/** Uma caixa por faixa, limitada ao seu espaço. A largura disponível nunca cobre o relógio ou a pista vizinha. */
export function caixaSeloParkour(x:number,y:number,larguraTexto:number,maximo:number,tam:number,w:number,h:number,align:"left"|"center"|"right"):CaixaParkour{
 const largura=Math.max(1,Math.min(w,Math.max(1,maximo),Math.max(1,larguraTexto+12))),altura=Math.max(1,Math.min(h,tam+5));
 const esquerda=align==="right"?x-largura+6:align==="center"?x-largura/2:x-6;
 return {x:limitar(esquerda,0,w-largura),y:limitar(y-tam*.68,0,h-altura),largura,altura};
}
export function sobreposicoesParkour(rs:readonly CaixaParkour[]){
 return rs.reduce((n,r,i)=>n+rs.slice(0,i).filter(o=>r.x<o.x+o.largura&&r.x+r.largura>o.x&&r.y<o.y+o.altura&&r.y+r.altura>o.y).length,0);
}
