import {acasoWilddraw} from "./biomaProceduralWilddraw.ts";
import {sementeDoAndarWilddraw} from "./mapaPartidaWilddraw.ts";
import {nomeCapituloWilddraw} from "./capitulosWilddraw.ts";

import { BIOMAS_JOGAVEIS, BIOMAS_WILDDRAW_LEGADOS, ehBiomaWilddraw, type BiomaLimiar as Bioma } from "./catalogoBiomasWilddraw.ts";
export type CapituloWilddraw={raiz:number;capitulo:number;bioma:Bioma;qualidadeCampoV2?:true;objetivosBiomaV1?:true;ondasTaticasV1?:true;arcoNarrativoV1?:true};
type Armazenamento=Pick<Storage,"getItem"|"setItem">|null|undefined;
export const inicioCampanhaWilddraw=(raiz:number):CapituloWilddraw=>({raiz:raiz>>>0,capitulo:1,bioma:"jardim"});

export function proximoBiomaWilddraw(raiz:number,capitulo:number,anterior:Bioma,legado=false):Bioma{
  const opcoes=(legado?BIOMAS_WILDDRAW_LEGADOS:BIOMAS_JOGAVEIS).filter(b=>b!==anterior);
  const r=acasoWilddraw(sementeDoAndarWilddraw(raiz,capitulo)^0x1f02ab7c);
  return opcoes[Math.floor(r()*opcoes.length)];
}
const chave=(dono:string)=>"@NordGames:wilddraw:campanha-v1:"+dono;

function valido(v:Partial<CapituloWilddraw>|null):v is CapituloWilddraw{
  return !!v&&Number.isInteger(v.raiz)&&v.raiz!>=0&&v.raiz!<=0xffffffff&&
    Number.isSafeInteger(v.capitulo)&&v.capitulo!>=1&&ehBiomaWilddraw(v.bioma)&&(v.qualidadeCampoV2===undefined||v.qualidadeCampoV2===true)&&(v.objetivosBiomaV1===undefined||v.objetivosBiomaV1===true)&&(v.ondasTaticasV1===undefined||v.ondasTaticasV1===true)&&(v.arcoNarrativoV1===undefined||v.arcoNarrativoV1===true);
}
type RegistroCampanha=CapituloWilddraw&{historico?:CapituloWilddraw[]};
function registro(storage:Armazenamento,dono:string):RegistroCampanha|null{
  if(!dono||!storage)return null;
  try{const v=JSON.parse(storage.getItem(chave(dono))??"null");return valido(v)?v:null;}catch{return null;}
}
const somenteCapitulo=({raiz,capitulo,bioma,qualidadeCampoV2,objetivosBiomaV1,ondasTaticasV1,arcoNarrativoV1}:CapituloWilddraw):CapituloWilddraw=>({raiz,capitulo,bioma,...(qualidadeCampoV2?{qualidadeCampoV2:true as const}:{}),...(objetivosBiomaV1?{objetivosBiomaV1:true as const}:{}),...(ondasTaticasV1?{ondasTaticasV1:true as const}:{}),...(arcoNarrativoV1?{arcoNarrativoV1:true as const}:{})});
/** O formato anterior guardava só o último capítulo. A rota anterior é reconstruída
 * deterministicamente quando possível, mantendo o último bioma exatamente como foi gravado. */
function historico(v:RegistroCampanha):CapituloWilddraw[]{
  const conhecidos=new Map<number,CapituloWilddraw>();
  for(const c of Array.isArray(v.historico)?v.historico:[]){
    if(valido(c)&&c.raiz===v.raiz&&c.capitulo<=v.capitulo)conhecidos.set(c.capitulo,somenteCapitulo(c));
  }
  conhecidos.set(v.capitulo,somenteCapitulo(v));
  if(!conhecidos.has(1))conhecidos.set(1,inicioCampanhaWilddraw(v.raiz));
  // Limite defensivo contra gravação antiga corrompida; não limita capítulos novos.
  const ate=Math.min(v.capitulo,10000);
  let anterior=conhecidos.get(1)!;
  for(let n=2;n<=ate;n++){
    const atual=conhecidos.get(n)??{raiz:v.raiz,capitulo:n,bioma:proximoBiomaWilddraw(v.raiz,n,anterior.bioma)};
    conhecidos.set(n,atual);anterior=atual;
  }
  return [...conhecidos.values()].sort((a,b)=>a.capitulo-b.capitulo);
}
export function lerCampanhaWilddraw(storage:Armazenamento,dono:string){
  const v=registro(storage,dono);return v?somenteCapitulo(v):null;
}
export function listarCapitulosWilddraw(storage:Armazenamento,dono:string,atual:CapituloWilddraw):CapituloWilddraw[]{
  const salvo=registro(storage,dono);
  return historico(salvo&&salvo.raiz===atual.raiz&&salvo.capitulo>=atual.capitulo?salvo:atual);
}
export const nomeDoCapituloSalvoWilddraw=(c:CapituloWilddraw)=>nomeCapituloWilddraw(c.bioma,sementeDoAndarWilddraw(c.raiz,c.capitulo));
export function abrirCampanhaWilddraw(storage:Armazenamento,dono:string,sortearRaiz:()=>number):CapituloWilddraw{
  const salvo=lerCampanhaWilddraw(storage,dono);
  if(salvo)return salvo;
  const inicio={...inicioCampanhaWilddraw(sortearRaiz()),qualidadeCampoV2:true as const,objetivosBiomaV1:true as const,ondasTaticasV1:true as const,arcoNarrativoV1:true as const};
  return salvarCapituloWilddraw(storage,dono,inicio)??inicio;
}
export function salvarCapituloWilddraw(storage:Armazenamento,dono:string,novo:CapituloWilddraw){
  if(!valido(novo))return lerCampanhaWilddraw(storage,dono);
  if(!dono||!storage)return novo;
  const anterior=registro(storage,dono);
  if(anterior&&(anterior.raiz!==novo.raiz||anterior.capitulo>=novo.capitulo))return somenteCapitulo(anterior);
  const lista=anterior?historico(anterior):[];
  try{storage.setItem(chave(dono),JSON.stringify({...novo,historico:[...lista,somenteCapitulo(novo)]}));}
  catch{ /* Progresso desta sessão continua disponível. */ }
  return somenteCapitulo(novo);
}

/** O motor consulta a versão exata do capítulo persistido, nunca deduz de capítulos vizinhos. */
export function versaoObjetivosCapituloWilddraw(storage:Armazenamento,dono:string,raiz:number,capitulo:number,bioma:Bioma):true|undefined{
 const salvo=registro(storage,dono);
 if(!salvo||salvo.raiz!==raiz||capitulo>salvo.capitulo)return;
 if(salvo.capitulo===capitulo)return salvo.bioma===bioma?salvo.objetivosBiomaV1:undefined;
 const itens=Array.isArray(salvo.historico)?salvo.historico:[];
 for(let i=itens.length-1;i>=0;i--){const c=itens[i];if(valido(c)&&c.raiz===raiz&&c.capitulo===capitulo)return c.bioma===bioma?c.objetivosBiomaV1:undefined;}
}

export function versaoOndasCapituloWilddraw(storage:Armazenamento,dono:string,raiz:number,capitulo:number,bioma:Bioma):true|undefined{
 const salvo=registro(storage,dono);
 if(!salvo||salvo.raiz!==raiz||capitulo>salvo.capitulo)return;
 if(salvo.capitulo===capitulo)return salvo.bioma===bioma?salvo.ondasTaticasV1:undefined;
 const itens=Array.isArray(salvo.historico)?salvo.historico:[];
 for(let i=itens.length-1;i>=0;i--){const c=itens[i];if(valido(c)&&c.raiz===raiz&&c.capitulo===capitulo)return c.bioma===bioma?c.ondasTaticasV1:undefined;}
}

export function versaoArcoCapituloWilddraw(storage:Armazenamento,dono:string,raiz:number,capitulo:number,bioma:Bioma):true|undefined{
 const salvo=registro(storage,dono);
 if(!salvo||salvo.raiz!==raiz||capitulo>salvo.capitulo)return;
 if(salvo.capitulo===capitulo)return salvo.bioma===bioma?salvo.arcoNarrativoV1:undefined;
 const itens=Array.isArray(salvo.historico)?salvo.historico:[];
 for(let i=itens.length-1;i>=0;i--){const c=itens[i];if(valido(c)&&c.raiz===raiz&&c.capitulo===capitulo)return c.bioma===bioma?c.arcoNarrativoV1:undefined;}
}
