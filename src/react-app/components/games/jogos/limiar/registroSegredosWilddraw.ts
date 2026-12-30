import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {PERFIS_SEGREDO_WILDDRAW,validarSegredoCapituloWilddraw,type TipoSegredoWilddraw} from "../../../../utils/games/segredoCapituloWilddraw.ts";
const TIPOS:readonly TipoSegredoWilddraw[]=["bau","pista","passagem"];
const ROTULOS:Record<TipoSegredoWilddraw,string>={bau:"Baú oculto",pista:"Inscrição antiga",passagem:"Passagem arcana"};
type Consulta=Pick<Storage,"getItem">;
type Escrita=Consulta&Pick<Storage,"setItem">;
const contaValida=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const chave=(c:number,bioma:string,tipo:TipoSegredoWilddraw)=>"nord:wilddraw:segredo:v1:"+c+":"+bioma+":"+tipo;
export type RegistroSegredoWilddraw={bioma:string;tipo:TipoSegredoWilddraw;nome:string;pista:string;rotulo:string;capitulo:number};
export function lerSegredosWilddraw(conta?:number,storage?:Consulta):RegistroSegredoWilddraw[]{
 if(!contaValida(conta))return [];
 try{const loja=storage??globalThis.localStorage;if(!loja)return [];const itens:RegistroSegredoWilddraw[]=[];
 for(const [bioma,p] of Object.entries(PERFIS_SEGREDO_WILDDRAW))for(const tipo of TIPOS){const raw=loja.getItem(chave(conta,bioma,tipo));if(!raw)continue;try{const n=JSON.parse(raw);if(Number.isSafeInteger(n)&&n>0)itens.push({bioma,tipo,nome:p.nome,pista:p.pista,rotulo:ROTULOS[tipo],capitulo:n});}catch{/* registro inválido não inventa descoberta */}}
 return itens;
 }catch{return [];}
}
export function criarRegistradorSegredosWilddraw(conta?:number,storage?:Escrita){
 const vistos=new Set(lerSegredosWilddraw(conta,storage).map(r=>r.bioma+":"+r.tipo));
 return {observar(e:EstadoLimiar,vaga:number,partidaReal:boolean){
 const s=e.segredoCapituloV1;if(!partidaReal||!contaValida(conta)||!e.combateV3||e.tituloEvento||e.modo!=="expedicao"||!s?.aberto||s.abertoPor!==vaga||!validarSegredoCapituloWilddraw(s)||!e.jogadores[vaga]||e.jogadores[vaga].id!==vaga||e.jogadores[vaga].bot||!PERFIS_SEGREDO_WILDDRAW[e.bioma]||!s.chave.startsWith(e.bioma+":")||!Number.isSafeInteger(e.andar)||e.andar<1)return false;
 const id=e.bioma+":"+s.tipo;if(vistos.has(id))return true;
 try{const loja=storage??globalThis.localStorage;if(!loja)return false;const k=chave(conta,e.bioma,s.tipo);if(loja.getItem(k)===null)loja.setItem(k,JSON.stringify(e.andar));const n=JSON.parse(loja.getItem(k)??"null");if(!Number.isSafeInteger(n)||n<=0)return false;vistos.add(id);return true;}catch{return false;}
 }};
}

/** Recorte cronológico do diário físico: nunca revela uma descoberta futura num capítulo anterior. */
export function pistasFisicasParaCapituloWilddraw(conta:number|undefined,capitulo:{bioma:string;capitulo:number},storage?:Consulta){
 if(!Number.isSafeInteger(capitulo.capitulo)||capitulo.capitulo<1)return [];
 return lerSegredosWilddraw(conta,storage).filter(r=>r.bioma===capitulo.bioma&&r.capitulo<=capitulo.capitulo).sort((a,b)=>a.capitulo-b.capitulo||TIPOS.indexOf(a.tipo)-TIPOS.indexOf(b.tipo));
}
