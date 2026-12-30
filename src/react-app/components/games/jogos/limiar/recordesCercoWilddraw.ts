import type {MissaoCercoWilddraw} from "../../../../utils/games/missaoCercoWilddraw.ts";

type Loja=Pick<Storage,"getItem"|"setItem">;
export type RecordeCercoWilddraw={ondas:number;guardioes:number;selos:number;pontos:number};
const vazio:RecordeCercoWilddraw={ondas:0,guardioes:0,selos:0,pontos:0};
const lojaPadrao=()=>{try{return globalThis.localStorage;}catch{return undefined;}};
const chave=(conta:number)=>"nord:wilddraw:recorde-cerco:v1:"+conta;
const inteiro=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
const categoria=(humanos:number,bots:number)=>humanos+"h-"+bots+"b";
export function lerRecordesCercoWilddraw(conta:number|undefined,loja:Loja|undefined=lojaPadrao()):Record<string,RecordeCercoWilddraw>{
 if(!Number.isSafeInteger(conta)||conta!<=0)return {};
 try{
  const v=JSON.parse(loja?.getItem(chave(conta!))??"{}");
  if(!v||typeof v!=="object"||Array.isArray(v))return {};
  const r:Record<string,RecordeCercoWilddraw>={};
  for(const [k,x] of Object.entries(v).slice(0,36)){
   const m=/^([1-8])h-([0-7])b$/.exec(k),a=x as RecordeCercoWilddraw;
   if(m&&Number(m[1])+Number(m[2])<=8&&a&&[a.ondas,a.guardioes,a.selos,a.pontos].every(inteiro)&&a.guardioes<=a.ondas&&a.selos<=a.ondas)r[k]={ondas:a.ondas,guardioes:a.guardioes,selos:a.selos,pontos:a.pontos};
  }
  return r;
 }catch{return {};}
}
export function guardarRecordeCercoWilddraw(
 conta:number,local:number,e:{missaoCercoV1?:MissaoCercoWilddraw;jogadores:readonly {bot?:unknown;pontos:number}[]},
 loja:Loja|undefined=lojaPadrao(),
){
 const m=e.missaoCercoV1,h=e.jogadores.filter(j=>!j.bot).length,b=e.jogadores.length-h,p=e.jogadores[local];
 if(!Number.isSafeInteger(conta)||conta<=0||!m||m.ondasVencidas<1||!m.ultimo||!p||p.bot||!inteiro(p.pontos)||h<1||h+b>8)return;
 const todos=lerRecordesCercoWilddraw(conta,loja),k=categoria(h,b),v=todos[k]??vazio;
 const r={ondas:Math.max(v.ondas,m.ondasVencidas),guardioes:Math.max(v.guardioes,m.guardioes),selos:Math.max(v.selos,m.missoes),pontos:Math.max(v.pontos,p.pontos)};
 if(Object.keys(r).every(k=>r[k as keyof RecordeCercoWilddraw]===v[k as keyof RecordeCercoWilddraw]))return v;
 try{loja?.setItem(chave(conta),JSON.stringify({...todos,[k]:r}));return r;}catch{return;}
}
export function resumoRecordesCercoWilddraw(conta:number|undefined,loja?:Loja){
 const r=lerRecordesCercoWilddraw(conta,loja);
 return Object.entries(r).map(([k,v])=>{
  const [humanos,bots]=k.match(/\d+/g)!.map(Number);
  return {chave:k,rotulo:humanos===1&&bots===0?"Solo":humanos+" jogador"+(humanos>1?"es":"")+(bots?" + "+bots+" bot"+(bots>1?"s":""):""),...v};
 }).sort((a,b)=>b.ondas-a.ondas||b.pontos-a.pontos);
}
