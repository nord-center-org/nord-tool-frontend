import type {ClasseCombateWilddraw} from "./combateWilddraw.ts";

export const ARENAS_PVE_WILDDRAW=[
 {id:"investida",nome:"Investida da fronteira",tempo:75,extra:2,classes:["simples","simples","forte","simples","distancia"]},
 {id:"vigia",nome:"Vigia das torres",tempo:90,extra:0,classes:["distancia","simples","distancia","suporte","forte"]},
 {id:"elite",nome:"Guarda de elite",tempo:105,extra:0,classes:["forte","simples","forte","elite","suporte","simples"]},
] as const satisfies readonly {id:string;nome:string;tempo:number;extra:number;classes:readonly ClasseCombateWilddraw[]}[];
export type ArenaPveWilddraw={dia:number;rodada:number;entrada:number;abatesBase:number;chefesBase:number;vencidas:number;guardiaoInvocado?:true;dano:number[]};
type PveJogador={id:number;hp:number;abates:number;pontos:number};
const inteiro=(v:unknown,min:number,max:number):v is number=>Number.isSafeInteger(v)&&Number(v)>=min&&Number(v)<=max;
export const diaArenaWilddraw=(agora=new Date())=>Math.max(0,Math.floor((agora.getTime()-3*3600000)/86400000));
export const diaArenaValidoWilddraw=(dia:unknown):dia is number=>inteiro(dia,0,1000000);
export const perfilArenaWilddraw=(dia:number)=>ARENAS_PVE_WILDDRAW[dia%ARENAS_PVE_WILDDRAW.length];
export function fatoresArenaPveWilddraw(a:ArenaPveWilddraw|undefined,chefe=false){const r=a?Math.max(0,Math.min(2,a.rodada-1)):0;return a?{vida:chefe?.78:.82+.06*r,movimento:.72+.055*r,dano:chefe?.30:.26+.035*r}:{vida:1,movimento:1,dano:1};}
export function criarArenaPveWilddraw(dia:number,jogadores:number):ArenaPveWilddraw{
 return {dia,rodada:1,entrada:0,abatesBase:0,chefesBase:0,vencidas:0,dano:Array.from({length:jogadores},()=>0)};
}
export function prepararArenaPveWilddraw(a:ArenaPveWilddraw,rodada:number,jogadores:readonly PveJogador[],chefes:number){
 a.rodada=rodada;a.entrada=0;delete a.guardiaoInvocado;a.abatesBase=jogadores.reduce((s,j)=>s+j.abates,0);a.chefesBase=chefes;
}
export function pontuarArenaPveWilddraw(a:ArenaPveWilddraw,j:PveJogador,antes:number,depois:number){
 if(!Number.isFinite(antes)||!Number.isFinite(depois)||!inteiro(j.id,0,a.dano.length-1))return;
 const dano=Math.max(0,antes-Math.max(0,depois));
 a.dano[j.id]+=dano;j.pontos=Math.floor(a.dano[j.id]);
}
export function concluirArenaPveWilddraw(a:ArenaPveWilddraw,jogadores:readonly PveJogador[],chefes:number){
 if(!a.entrada||a.rodada!==a.vencidas+1||!jogadores.some(j=>j.hp>0)||jogadores.reduce((s,j)=>s+j.abates,0)-a.abatesBase<a.entrada||a.rodada===3&&(!a.guardiaoInvocado||chefes<=a.chefesBase))return false;
 a.vencidas++;return true;
}
export function textoArenaPveWilddraw(a:ArenaPveWilddraw,id:number){
 return perfilArenaWilddraw(a.dia).nome+"\nRodada "+a.rodada+"/3 \u00b7 "+Math.floor(a.dano[id]??0)+" pts"+(a.guardiaoInvocado?" · Guardião final":"")+(a.dano.length>1?" \u00b7 Equipe "+Math.floor(a.dano.reduce((s,p)=>s+p,0)):"");
}
export function validarArenaPveWilddraw(v:unknown,rodada:number,n:number):v is ArenaPveWilddraw|undefined{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;const a=v as ArenaPveWilddraw;
 return diaArenaValidoWilddraw(a.dia)&&a.rodada===rodada&&inteiro(rodada,1,3)&&inteiro(a.entrada,0,38)&&inteiro(a.abatesBase,0,200)&&inteiro(a.chefesBase,0,3)&&inteiro(a.vencidas,0,rodada)&&(a.guardiaoInvocado===undefined||a.guardiaoInvocado===true&&rodada===3)&&Array.isArray(a.dano)&&a.dano.length===n&&a.dano.every(x=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1e7);
}
