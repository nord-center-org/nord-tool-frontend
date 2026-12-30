import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import type {Entrada} from "../../../../utils/games/bombas.ts";
import {criarCampanhaEconomiaVerificavelWilddraw,registrarQuadroCampanhaEconomiaWilddraw,simularPassoCampanhaEconomiaWilddraw,terminouCampanhaEconomiaWilddraw,LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw,type RegrasCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export type PrefixoCampanhaEconomiaWilddraw={quadros:QuadroCampanhaEconomiaWilddraw[];ticks:number;terminou:boolean};
export function ticksPrefixoCampanhaEconomiaWilddraw(v:unknown):number|undefined{
 if(!Array.isArray(v)||v.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)return;
 let ticks=0;
 for(const q of v){
  if(!Array.isArray(q)||q.length!==6)return;
  const [n,x,y,b,c,esp]=q;
  if(!inteiro(n,1,LIMITE_TICKS_ECONOMIA_WILDDRAW-ticks)||!inteiro(x,-127,127)||!inteiro(y,-127,127)||!inteiro(b as unknown,0,3)||
   !(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c))||typeof esp!=="boolean"||esp&&n!==1)return;
  ticks+=n;
 }
 return ticks;
}
/** O prefixo RLE só pode crescer. O último quadro sem ação pode ser estendido, nunca alterado. */
export function estendePrefixoCampanhaEconomiaWilddraw(antes:readonly QuadroCampanhaEconomiaWilddraw[],depois:readonly QuadroCampanhaEconomiaWilddraw[]){
 if(depois.length<antes.length)return false;
 for(let i=0;i<antes.length;i++){
  const a=antes[i],b=depois[i];
  if(a.slice(1).some((v,k)=>v!==b[k+1])||b[0]<a[0])return false;
  if(i!==antes.length-1&&a[0]!==b[0])return false;
  if((a[4]!==null||a[5])&&a[0]!==b[0])return false;
 }
 return true;
}
/** Gravador usa o mesmo construtor e mesmo passo quantizado que o verificador.
 * Restaurar é reexecutar as entradas; nunca importar HP, moeda, XP ou RNG de JSON.
 * O estado continua sendo simulação local; só o servidor pode reconhecer a receita. */
export function criarGravadorCampanhaEconomiaWilddraw(regras:RegrasCampanhaEconomiaWilddraw,prefixo:readonly QuadroCampanhaEconomiaWilddraw[]=[]){
 const total=ticksPrefixoCampanhaEconomiaWilddraw(prefixo);if(total===undefined)throw Error("Prefixo inválido.");
 const e=criarCampanhaEconomiaVerificavelWilddraw(regras),q=prefixo.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw);
 for(const f of q)for(let i=0;i<f[0];i++)simularPassoCampanhaEconomiaWilddraw(e,f);
 let ticks=total,invalido=false;
 return {
  estado:e,
  passo(entrada:Entrada|undefined,carta:string|null,especial=false){
   if(invalido||terminouCampanhaEconomiaWilddraw(e)||ticks>=LIMITE_TICKS_ECONOMIA_WILDDRAW)throw Error("Partida encerrada ou limite excedido.");
   try{
    const frame=registrarQuadroCampanhaEconomiaWilddraw(q,entrada,carta,especial);
    if(q.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw Error("Limite de quadros.");
    simularPassoCampanhaEconomiaWilddraw(e,frame);ticks++;
   }catch(err){invalido=true;throw err;}
   return terminouCampanhaEconomiaWilddraw(e);
  },
  checkpoint():PrefixoCampanhaEconomiaWilddraw{
   if(invalido)throw Error("Replay inválido, não liquidável.");
   return {quadros:q.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw),ticks,terminou:terminouCampanhaEconomiaWilddraw(e)};
  },
 };
}
