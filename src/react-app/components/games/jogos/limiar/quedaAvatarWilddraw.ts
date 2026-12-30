/** Derrota exclusivamente cosmética. Direção local é usada apenas quando vem de dano confirmado. */
import {PERFIS_DERROTA_WILDDRAW,type MotivoDerrotaWilddraw} from "./derrotaVisualWilddraw.ts";
import type {BiotipoWilddraw} from "./perfilAvatarWilddraw.ts";
export type QuedaAvatarWilddraw={idade:number;rotX:number;rotY:number;rotZ:number;compressao:number;soltar:number;finalizada:boolean};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const suave=(x:number)=>{const u=clamp(x,0,1);return u*u*(3-2*u);};
const ritmos:Record<BiotipoWilddraw,number>={esguio:.93,equilibrado:1,atletico:1.08,robusto:1.16,compacto:.86};
export function poseQuedaAvatarWilddraw(idade:number,biotipo:BiotipoWilddraw="equilibrado",dirX=-1,dirY=0,motivo?:MotivoDerrotaWilddraw):QuedaAvatarWilddraw{
 const t=clamp(Number.isFinite(idade)?idade:0,0,2),perfil=motivo?PERFIS_DERROTA_WILDDRAW[motivo]:undefined,tempo=ritmos[biotipo]*(perfil?.ritmo??1),u=t/tempo;
 const n=Math.hypot(dirX,dirY),x=n>.001?dirX/n:-1,y=n>.001?dirY/n:0;
 // Joelhos cedem, corpo perde o apoio, ombro/quadril chegam ao chão e acomodam.
 const compressao=(perfil?.compressao??.15)*suave(u/.23)*(1-.60*suave((u-.44)/.51));
 const atraso=perfil?.preparo??.10,cair=suave((u-atraso)/(.82-atraso)),assentar=Math.sin(Math.PI*clamp((u-.82)/.23,0,1))*(perfil?.ressalto??.065);
 const ang=(Math.PI*.5+.035)*cair-assentar;
 return {idade:t,rotX:-y*ang,rotY:x*ang,rotZ:y*(perfil?.torcao??.12)*cair,compressao,soltar:suave(u/.18),finalizada:u>=1.05};
}
export function criarQuedaAvatarWilddraw(biotipo:BiotipoWilddraw="equilibrado"){
 let idade=0,morto=false,x=-1,y=0,motivo:MotivoDerrotaWilddraw|undefined;
 function atualizar(e:{dt:number;hp:number;dirX?:number;dirY?:number;motivo?:MotivoDerrotaWilddraw}):QuedaAvatarWilddraw|undefined{
  if(e.hp>0){morto=false;idade=0;motivo=undefined;return undefined;}
  if(!morto){morto=true;idade=0;motivo=e.motivo;x=Number.isFinite(e.dirX)?e.dirX!:-1;y=Number.isFinite(e.dirY)?e.dirY!:0;}
  idade=Math.min(2,idade+clamp(Number.isFinite(e.dt)?e.dt:0,0,.12));
  return poseQuedaAvatarWilddraw(idade,biotipo,x,y,motivo);
 }
 return {atualizar};
}

/** Converte o vetor da arena (Y para baixo) no eixo local do avatar. */
export function direcaoQuedaLocalWilddraw(dx:number,dy:number,rotacao:number){
 const c=Math.cos(rotacao),s=Math.sin(rotacao);
 return {x:dx*c-dy*s,y:-dx*s-dy*c};
}
