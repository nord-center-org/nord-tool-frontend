import type { EstadoArk } from "./arkanoid.ts";

/** Telefone privado primeiro; tela compartilhada quando há mais de um jogador local. */
export function indiceVisaoArk(vagas:readonly {privada?:boolean;bot:unknown;controle?:number;gamepad?:number}[],telaPrincipal:boolean):number {
  const privada=vagas.findIndex(v=>v.privada);
  if(privada>=0)return privada;
  const locais=vagas.map((v,i)=>({v,i})).filter(({v})=>!v.bot&&v.controle===undefined);
  if(telaPrincipal||locais.length>1)return -1;
  return locais[0]?.i??0;
}

/** Renderizar apenas uma vaga não altera a simulação nem o placar. */
export function visaoArk(e:EstadoArk, vaga:number):EstadoArk {
  const p=e.jogadores[vaga];
  return p?{...e,jogadores:[p]}:e;
}
const q=(v:number)=>Math.round(v*10000);
const real=(v:number)=>v/10000;
export function quadroArk(e:EstadoArk, vaga:number) {
  const p=e.jogadores[vaga];
  return p?{
    v:1, vaga, passo:e.passo, restante:e.restante,
    nave:[q(p.paddle),q(p.largura),p.pontos,p.vidas,+p.vivo],
    hp:p.blocos.map(b=>b.hp),
    bolas:p.bolas.map(b=>[q(b.x),q(b.y),q(b.vx),q(b.vy),+b.presa,+b.perfurante]),
  }:null;
}
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const lista=(v:unknown,n:number,min:number,max:number):v is number[]=>Array.isArray(v)&&v.length===n&&v.every(x=>inteiro(x,min,max));
export function aplicarQuadroArk(e:EstadoArk,vaga:number,dados:unknown):EstadoArk|null {
  const base=e.jogadores[vaga];
  if(!base||!dados||typeof dados!=="object")return null;
  const x=dados as Record<string,unknown>;
  if(x.v!==1||x.vaga!==vaga||!inteiro(x.passo,0,7200)||!inteiro(x.restante,0,7200)||
    !lista(x.nave,5,0,1000000)||!lista(x.hp,base.blocos.length,0,10)||
    !Array.isArray(x.bolas)||x.bolas.length>8||!x.bolas.every(b=>lista(b,6,-20000,20000)))return null;
  const [paddle,largura,pontos,vidas,vivo]=x.nave, hp=x.hp;
  if(paddle>10000||largura>10000||vidas>3||vivo>1||x.bolas.some(b=>b[4]<0||b[4]>1||b[5]<0||b[5]>1))return null;
  const jogadores=[...e.jogadores];
  jogadores[vaga]={...base,paddle:real(paddle),largura:real(largura),pontos,vidas,vivo:!!vivo,
    blocos:base.blocos.map((b,i)=>({...b,hp:hp[i]})),
    bolas:x.bolas.map(([x,y,vx,vy,presa,perfurante])=>({x:real(x),y:real(y),vx:real(vx),vy:real(vy),presa:!!presa,perfurante:!!perfurante}))};
  return {...e,passo:x.passo,restante:x.restante,jogadores};
}
