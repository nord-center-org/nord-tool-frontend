import {DESEMPENHO_WILDDRAW_PADRAO,normalizarDesempenhoWilddraw,type PreferenciasDesempenhoWilddraw} from "./desempenhoWilddraw.ts";
type Loja=Pick<Storage,"getItem"|"setItem">;
const PREF="nord:wilddraw:desempenho:v1:",EVENTO="nord:wilddraw:desempenho:alterado",memoria=new Map<string,PreferenciasDesempenhoWilddraw>(),pendentes=new Set<string>();
export const chaveDesempenhoWilddraw=(id?:number)=>PREF+(Number.isSafeInteger(id)&&Number(id)>0?id:"visitante");
function storage(){try{return globalThis.localStorage;}catch{return undefined;}}
export function lerDesempenhoWilddraw(id?:number,loja?:Loja){
 const k=chaveDesempenhoWilddraw(id);if(!loja&&pendentes.has(k))return memoria.get(k)??{...DESEMPENHO_WILDDRAW_PADRAO};
 try{const l=loja??storage();if(l)return normalizarDesempenhoWilddraw(JSON.parse(l.getItem(k)??"null"));}catch{/* mantém padrão */}
 return !loja&&memoria.has(k)?memoria.get(k)!:{...DESEMPENHO_WILDDRAW_PADRAO};
}
export function salvarDesempenhoWilddraw(v:Partial<PreferenciasDesempenhoWilddraw>,id?:number,loja?:Loja){
 const k=chaveDesempenhoWilddraw(id),p=normalizarDesempenhoWilddraw({...lerDesempenhoWilddraw(id,loja),...v});if(!loja)memoria.set(k,p);
 try{const l=loja??storage();if(l){l.setItem(k,JSON.stringify(p));if(!loja)pendentes.delete(k);}else if(!loja)pendentes.add(k);}catch{if(!loja)pendentes.add(k);}
 if(!loja&&typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO,{detail:k}));return p;
}
export function observarDesempenhoWilddraw(f:(p:PreferenciasDesempenhoWilddraw)=>void,id?:number){
 const k=chaveDesempenhoWilddraw(id),atualizar=()=>f(lerDesempenhoWilddraw(id));atualizar();
 if(typeof window==="undefined")return ()=>{};
 const local=(e:Event)=>{if((e as CustomEvent<string>).detail===k)atualizar();},externo=(e:StorageEvent)=>{if(e.key===k||e.key===null){pendentes.delete(k);memoria.delete(k);atualizar();}};
 window.addEventListener(EVENTO,local);window.addEventListener("storage",externo);return()=>{window.removeEventListener(EVENTO,local);window.removeEventListener("storage",externo);};
}
