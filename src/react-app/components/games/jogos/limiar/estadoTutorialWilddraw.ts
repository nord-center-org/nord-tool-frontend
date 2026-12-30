import type {DescobertasWilddraw} from "./descobertasWilddraw.ts";
type StorageTutorial=Pick<Storage,"getItem"|"setItem">;
export type StatusTutorialWilddraw="novo"|"dispensado"|"concluido";
export const chaveTutorialWilddraw=(id:number)=>"nord:wilddraw:tutorial:v1:"+id;
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
function local():StorageTutorial|undefined{try{return globalThis.localStorage;}catch{return undefined;}}
function lerBruto(raw:string|null):StatusTutorialWilddraw|undefined{
  if(raw===null)return "novo";
  try{const a=JSON.parse(raw);return a?.v===1&&(a.status==="dispensado"||a.status==="concluido")?a.status:undefined;}catch{return undefined;}
}
export function lerTutorialWilddraw(id?:number,storage:StorageTutorial|undefined=local()):StatusTutorialWilddraw{
  if(!contaValida(id)||!storage)return "novo";
  try{return lerBruto(storage.getItem(chaveTutorialWilddraw(id)))??"novo";}catch{return "novo";}
}
/** Descobertas são da fonte real de partidas; o exercício não grava nenhuma delas. */
export function veteranoWilddraw(capitulo:number,descobertas:DescobertasWilddraw):boolean{
  return Number.isSafeInteger(capitulo)&&capitulo>1||descobertas.biomas.length>0||descobertas.mobs.length>0||descobertas.poderes.length>0;
}
export function oferecerTutorialWilddraw(id:number|undefined,capitulo:number,descobertas:DescobertasWilddraw,storage:StorageTutorial|undefined=local()):boolean{
  return contaValida(id)&&capitulo===1&&!veteranoWilddraw(capitulo,descobertas)&&lerTutorialWilddraw(id,storage)==="novo";
}
export type EnsaioControlesWilddraw={x:number;y:number;distancia:number;moveu:boolean;esquivou:boolean;confirmou:boolean;esquivaAte:number;aAntes:boolean;bAntes:boolean;tempo:number};
export type EntradaEnsaioWilddraw={eixoX?:number;eixoY?:number;a:boolean;b:boolean};
export const iniciarEnsaioWilddraw=():EnsaioControlesWilddraw=>({x:.5,y:.5,distancia:0,moveu:false,esquivou:false,confirmou:false,esquivaAte:0,aAntes:false,bAntes:false,tempo:0});
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function avancarEnsaioWilddraw(e:EnsaioControlesWilddraw,entrada:EntradaEnsaioWilddraw,dt:number):EnsaioControlesWilddraw{
  if(!Number.isFinite(dt)||dt<=0)return e;
  const passo=Math.min(dt,.065),tempo=e.tempo+passo;
  const eixo=(n:unknown)=>typeof n==="number"&&Number.isFinite(n)?clamp(n,-1,1):0;
  let dx=eixo(entrada.eixoX),dy=eixo(entrada.eixoY);const l=Math.hypot(dx,dy);
  if(l>1){dx/=l;dy/=l;}
  const esquiva=e.moveu&&l>.14&&entrada.b&&!e.bAntes;
  const salto=esquiva?.20:.48*passo;
  const x=clamp(e.x+dx*salto,.06,.94),y=clamp(e.y+dy*salto,.07,.93);
  const distancia=e.distancia+(esquiva?0:Math.hypot(x-e.x,y-e.y));
  const moveu=e.moveu||distancia>=.17,esquivou=e.esquivou||esquiva;
  // Confirmar antes de realizar as outras atividades não conclui o ensaio.
  const confirmou=e.confirmou||e.moveu&&e.esquivou&&entrada.a&&!e.aAntes;
  return {x,y,distancia,moveu,esquivou,confirmou,esquivaAte:esquiva?tempo+.30:e.esquivaAte,aAntes:entrada.a,bAntes:entrada.b,tempo};
}
export const concluiuEnsaioWilddraw=(e:EnsaioControlesWilddraw)=>e.moveu&&e.esquivou&&e.confirmou;
export type ResultadoTutorialWilddraw={ok:true;status:"dispensado"|"concluido"}|{ok:false;motivo:string};
/** Dispensar não equivale a completar. Completar exige três entradas reais no ensaio. */
export function guardarTutorialWilddraw(id:number|undefined,acao:"dispensar"|"concluir",ensaio:EnsaioControlesWilddraw,storage:StorageTutorial|undefined=local()):ResultadoTutorialWilddraw{
  if(acao==="concluir"&&!concluiuEnsaioWilddraw(ensaio))return {ok:false,motivo:"Complete as três práticas antes de concluir."};
  const status=acao==="concluir"?"concluido":"dispensado";
  if(!contaValida(id)||!storage)return {ok:false,motivo:"A preferência não pôde ser guardada neste aparelho."};
  try{
    const k=chaveTutorialWilddraw(id),anterior=lerBruto(storage.getItem(k));
    if(anterior===undefined)return {ok:false,motivo:"O registro anterior está ilegível e foi preservado."};
    if(anterior==="concluido")return {ok:true,status:anterior};
    storage.setItem(k,JSON.stringify({v:1,status}));
    return {ok:true,status};
  }catch{return {ok:false,motivo:"A preferência não pôde ser guardada neste aparelho."};}
}
