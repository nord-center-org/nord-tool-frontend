/** Corrida arcade top-down em micro-pistas, com física determinística e voltas por checkpoints. */
import type { Direcao, Dificuldade } from "./bombas.ts";
export const MICRO_TPS=60, MICRO_TEMPO=90*MICRO_TPS, MICRO_VOLTAS=3;
export type ModoMicro="voltas"|"eliminacao"|"revezamento"|"copa";
export type PistaMicro="oficina"|"cafe"|"brinquedo";
export interface CarroMicro{id:number;bot:Dificuldade|null;x:number;y:number;vx:number;vy:number;angulo:number;turbo:number;voltas:number;checkpoint:number;pontos:number;vivo:boolean}
export interface EstadoMicro{passo:number;restante:number;modo:ModoMicro;pista:PistaMicro;carros:CarroMicro[];terminou:boolean;vencedor:number|null}
export interface EntradaMicro{x:number;y:number;turbo:boolean}
const PONTOS=[{x:.5,y:.15},{x:.82,y:.5},{x:.5,y:.85},{x:.18,y:.5}];
function local(theta:number,lane:number){return{x:.5+Math.cos(theta)*(.29+lane*.025),y:.5+Math.sin(theta)*(.32+lane*.025)}}
export function criarEstadoMicro(op:{jogadores:number;modo:ModoMicro;pista:PistaMicro;bots?:(Dificuldade|null)[]}):EstadoMicro{const n=Math.max(1,Math.min(8,op.jogadores));return{passo:0,restante:MICRO_TEMPO,modo:op.modo,pista:op.pista,terminou:false,vencedor:null,carros:Array.from({length:n},(_,id)=>{const ang=-Math.PI/2-id*.09;const p=local(ang,id%4);return{id,bot:op.bots?.[id]??null,x:p.x,y:p.y,vx:0,vy:0,angulo:ang+Math.PI/2,turbo:100,voltas:0,checkpoint:1,pontos:0,vivo:true}})}}
function wrap(a:number){while(a<0)a+=Math.PI*2;while(a>=Math.PI*2)a-=Math.PI*2;return a}
export function passoMicro(e0:EstadoMicro,entradas:EntradaMicro[]):EstadoMicro{if(e0.terminou)return e0;const e:EstadoMicro={...e0,carros:e0.carros.map(c=>({...c}))};e.passo++;e.restante--;
for(const c of e.carros){if(!c.vivo)continue;let q=entradas[c.id]??{x:0,y:0,turbo:false};
if(c.bot){const target=PONTOS[c.checkpoint%4],dx=target.x-c.x,dy=target.y-c.y,desired=Math.atan2(dy,dx);let turn=Math.atan2(Math.sin(desired-c.angulo),Math.cos(desired-c.angulo));q={x:Math.max(-1,Math.min(1,turn*2)),y:-.7,turbo:c.turbo>50&&Math.abs(turn)<.3};}
const steer=Math.max(-1,Math.min(1,q.x));const aceleracao=q.y<0?0.00011:q.y>0?-.00018:-.00002;
c.angulo+=steer*(.012+Math.hypot(c.vx,c.vy)*.7);const boost=q.turbo&&c.turbo>0;c.turbo=Math.max(0,Math.min(100,c.turbo+(boost?-1.8:.2)));
const acel=(boost?1.8:1)*aceleracao; c.vx+=Math.cos(c.angulo)*acel;c.vy+=Math.sin(c.angulo)*acel;
const speed=Math.hypot(c.vx,c.vy),max=boost?.009:.0065;if(speed>max){c.vx*=max/speed;c.vy*=max/speed;}
c.vx*=.992;c.vy*=.992;c.x+=c.vx;c.y+=c.vy;
const dx=c.x-.5,dy=c.y-.5,dist=Math.hypot(dx/.29,dy/.32);if(dist>1.2){c.vx*=.87;c.vy*=.87;c.pontos=Math.max(0,c.pontos-1);}
const target=PONTOS[c.checkpoint%4];if(Math.hypot(c.x-target.x,c.y-target.y)<.095){c.checkpoint++;if(c.checkpoint%4===0){c.voltas++;c.pontos+=100;if(c.voltas>=MICRO_VOLTAS)c.vivo=false;}}
c.pontos+=Math.max(0,Math.round(speed*100));
}
const finish=e.carros.find(c=>c.voltas>=MICRO_VOLTAS);if(finish||e.restante<=0||(e.carros.length>1&&e.carros.filter(c=>c.vivo).length<=1)){e.terminou=true;const ranked=[...e.carros].sort((a,b)=>b.voltas-a.voltas||b.checkpoint-a.checkpoint||b.pontos-a.pontos);e.vencedor=ranked[0]?.id??null;}
return e;}
export function entradaMicro(d:Direcao|null,x:number|undefined,y:number|undefined,a:boolean):EntradaMicro{return{x:x??(d==="direita"?1:d==="esquerda"?-1:0),y:y??(d==="baixo"?1:d==="cima"?-1:0),turbo:a};}
