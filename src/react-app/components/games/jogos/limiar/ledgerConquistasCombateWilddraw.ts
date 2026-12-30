import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {ARMAS_FANTASIA_WILDDRAW} from "./catalogoArmasFantasiaWilddraw.ts";

export type S=Pick<Storage,"getItem"|"setItem">;
export type Tipo="guardioes"|"armas"|"desafios";
export const catalogo:Record<Tipo,readonly string[]>={
 guardioes:BIOMAS_WILDDRAW.flatMap(b=>[b.id+":subchefe",b.id+":chefe"]),
 armas:Object.keys(ARMAS_FANTASIA_WILDDRAW),
 desafios:BIOMAS_WILDDRAW.flatMap(b=>["cacada","mercador","fenomeno","onda:cacada","onda:fenomeno"].map(t=>b.id+":"+t)),
};
export const valido=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
export const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
export const chave=(c:number,t:Tipo,v:string)=>"nord:wilddraw:conquista-combate:v1:"+c+":"+t+":"+v;
export const chaveTituloConquistaWilddraw=(c:number,t:string)=>"nord:wilddraw:missoes:v1:"+c+":titulo:"+t;
export function lerConquistasCombateWilddraw(conta?:number,s=storagePadrao()){
 const ler=(t:Tipo)=>{if(!valido(conta)||!s)return [];try{return catalogo[t].filter(v=>s.getItem(chave(conta,t,v))==="1");}catch{return [];}};
 return {guardioes:ler("guardioes"),armas:ler("armas"),desafios:ler("desafios")};
}
