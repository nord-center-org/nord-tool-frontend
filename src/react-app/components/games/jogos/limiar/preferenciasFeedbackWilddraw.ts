import {FEEDBACK_WILDDRAW_PADRAO,normalizarFeedbackWilddraw,type PreferenciasFeedbackWilddraw} from "./feedbackWilddraw.ts";
type Loja=Pick<Storage,"getItem"|"setItem">;
const PREF="nord:wilddraw:feedback:v1:",EVENTO="nord:wilddraw:feedback:alterado",memoria=new Map<string,PreferenciasFeedbackWilddraw>(),pendentes=new Set<string>();
export const chaveFeedbackWilddraw=(id?:number)=>PREF+(Number.isSafeInteger(id)&&Number(id)>0?id:"visitante");
function storage(){try{return globalThis.localStorage;}catch{return undefined;}}
export function lerFeedbackWilddraw(id?:number,loja?:Loja){
 const k=chaveFeedbackWilddraw(id);if(!loja&&pendentes.has(k))return memoria.get(k)??{...FEEDBACK_WILDDRAW_PADRAO};
 try{const l=loja??storage();if(l)return normalizarFeedbackWilddraw(JSON.parse(l.getItem(k)??"null"));}catch{/* mantém padrão */}
 return !loja&&memoria.has(k)?memoria.get(k)!:{...FEEDBACK_WILDDRAW_PADRAO};
}
export function salvarFeedbackWilddraw(v:Partial<PreferenciasFeedbackWilddraw>,id?:number,loja?:Loja){
 const k=chaveFeedbackWilddraw(id),p=normalizarFeedbackWilddraw({...lerFeedbackWilddraw(id,loja),...v});if(!loja)memoria.set(k,p);
 try{const l=loja??storage();if(l){l.setItem(k,JSON.stringify(p));if(!loja)pendentes.delete(k);}else if(!loja)pendentes.add(k);}catch{if(!loja)pendentes.add(k);}
 if(!loja&&typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO,{detail:k}));return p;
}
export function observarFeedbackWilddraw(f:(p:PreferenciasFeedbackWilddraw)=>void,id?:number){
 const k=chaveFeedbackWilddraw(id),atualizar=()=>f(lerFeedbackWilddraw(id));atualizar();
 if(typeof window==="undefined")return ()=>{};
 const local=(e:Event)=>{if((e as CustomEvent<string>).detail===k)atualizar();},externo=(e:StorageEvent)=>{if(e.key===k||e.key===null){pendentes.delete(k);memoria.delete(k);atualizar();}};
 window.addEventListener(EVENTO,local);window.addEventListener("storage",externo);return()=>{window.removeEventListener(EVENTO,local);window.removeEventListener("storage",externo);};
}
