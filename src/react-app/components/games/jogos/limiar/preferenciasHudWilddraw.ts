export type PreferenciasHudWilddraw={densidade:"compacto"|"completo";opacidade:number};
type Loja=Pick<Storage,"getItem"|"setItem">;
const PREFIXO="nord:wilddraw:hud:v1:",EVENTO="nord:wilddraw:hud:alterado";
const memoria=new Map<string,PreferenciasHudWilddraw>(),pendentes=new Set<string>();
export const HUD_WILDDRAW_PADRAO:Readonly<PreferenciasHudWilddraw>=Object.freeze({densidade:"compacto",opacidade:90});
export function chaveHudWilddraw(conta?:number){return PREFIXO+(Number.isSafeInteger(conta)&&Number(conta)>0?conta:"visitante");}
export function normalizarHudWilddraw(v:unknown):PreferenciasHudWilddraw{
 const p=v as Partial<PreferenciasHudWilddraw>|null;
 return {densidade:p?.densidade==="completo"?"completo":"compacto",opacidade:typeof p?.opacidade==="number"&&Number.isFinite(p.opacidade)?Math.max(65,Math.min(100,Math.round(p.opacidade/5)*5)):90};
}
function armazenamento():Loja|undefined{try{return globalThis.localStorage;}catch{return undefined;}}
export function lerHudWilddraw(conta?:number,loja?:Loja):PreferenciasHudWilddraw{
 const k=chaveHudWilddraw(conta);if(!loja&&pendentes.has(k))return memoria.get(k)??{...HUD_WILDDRAW_PADRAO};
 try{const l=loja??armazenamento();if(l)return normalizarHudWilddraw(JSON.parse(l.getItem(k)??"null"));}catch{/* armazenamento indisponível */}
 return !loja&&memoria.has(k)?memoria.get(k)!:{...HUD_WILDDRAW_PADRAO};
}
export function salvarHudWilddraw(parcial:Partial<PreferenciasHudWilddraw>,conta?:number,loja?:Loja){
 const k=chaveHudWilddraw(conta),p=normalizarHudWilddraw({...lerHudWilddraw(conta,loja),...parcial});
 if(!loja)memoria.set(k,p);
 try{const l=loja??armazenamento();if(l){l.setItem(k,JSON.stringify(p));if(!loja)pendentes.delete(k);}else if(!loja)pendentes.add(k);}catch{if(!loja)pendentes.add(k);}
 if(!loja&&typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO,{detail:k}));
 return p;
}
/** A configuração altera somente a apresentação, inclusive durante a partida. */
export function observarHudWilddraw(f:(p:PreferenciasHudWilddraw)=>void,conta?:number){
 const k=chaveHudWilddraw(conta),atualizar=()=>f(lerHudWilddraw(conta));atualizar();
 if(typeof window==="undefined")return ()=>{};
 const local=(e:Event)=>{if((e as CustomEvent<string>).detail===k)atualizar();};
 const externo=(e:StorageEvent)=>{if(e.key===k||e.key===null){pendentes.delete(k);memoria.delete(k);atualizar();}};
 window.addEventListener(EVENTO,local);window.addEventListener("storage",externo);
 return ()=>{window.removeEventListener(EVENTO,local);window.removeEventListener("storage",externo);};
}
type Esquiva={cargasEsquiva?:number;dashCd:number};
/** Snapshots de rede transmitem as cargas, mas não o prazo da próxima carga.
 * Só a máquina que simula a partida apresenta segundos precisos. */
export function resumoEsquivaHudWilddraw(j:Esquiva,passo:number,sentinela:boolean,remoto:boolean){
 const cargas=Math.max(0,Math.min(2,Math.floor(j.cargasEsquiva??2))),rotulo=sentinela?"Proteção":"Esquiva";
 const segundos=cargas<2&&!remoto?Math.max(0,Math.ceil((j.dashCd-passo)/60)):null;
 return {curto:(sentinela?"Prot.":"Esq.")+" "+cargas+"/2"+(segundos!==null?" · "+segundos+"s":""),detalhe:rotulo+" "+cargas+"/2"+(cargas<2?(segundos===null?" · recarga em andamento":" · próxima carga em "+segundos+"s"):" · cargas completas")};
}
