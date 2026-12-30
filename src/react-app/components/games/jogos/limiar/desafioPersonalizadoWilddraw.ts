import {ehBiomaWilddraw,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import {MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2} from "./replayCompeticaoV2Wilddraw.ts";
import {particaoRankingWilddraw,lerRegraCompetitivaWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
export const EDICAO_TREINO_PERSONALIZADO_WILDDRAW="treino-personalizado-v1";
export type DesafioPersonalizadoWilddraw=Readonly<{bioma:BiomaLimiar;modo:"surto"|"selo";dificuldade:"facil"|"medio"|"dificil";etapas:number;semente:number}>;
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validarDesafioPersonalizadoWilddraw(v:unknown):DesafioPersonalizadoWilddraw|null{
 if(!v||typeof v!=="object")return null;
 const d=v as Record<string,unknown>;
 if(!ehBiomaWilddraw(d.bioma)||(d.modo!=="surto"&&d.modo!=="selo")||(d.dificuldade!=="facil"&&d.dificuldade!=="medio"&&d.dificuldade!=="dificil")||!inteiro(d.etapas,1,10)||!inteiro(d.semente,0,0xffffffff))return null;
 return Object.freeze({bioma:d.bioma,modo:d.modo,dificuldade:d.dificuldade,etapas:d.etapas,semente:d.semente});
}
/** WD1 freezes the meaning of all fields, including the neutral engine.
 * The code is a rule identifier, not a credential, invitation or ranking proof. */
export function codigoDesafioPersonalizadoWilddraw(v:unknown):string{
 const d=validarDesafioPersonalizadoWilddraw(v);if(!d)throw TypeError("Regras de treino inválidas.");
 return ["WD1",d.bioma,d.modo,d.dificuldade,d.etapas,d.semente.toString(16).padStart(8,"0")].join(".");
}
export function lerCodigoDesafioPersonalizadoWilddraw(v:unknown):DesafioPersonalizadoWilddraw|null{
 if(typeof v!=="string"||v.length>100)return null;
 const m=/^WD1\.([a-z-]{1,32})\.(surto|selo)\.(facil|medio|dificil)\.([1-9]|10)\.([a-fA-F0-9]{8})$/.exec(v.trim());
 return m?validarDesafioPersonalizadoWilddraw({bioma:m[1],modo:m[2],dificuldade:m[3],etapas:Number(m[4]),semente:parseInt(m[5],16)}):null;
}
export function regraDesafioPersonalizadoWilddraw(v:unknown):RegraCompetitivaWilddraw{
 const d=validarDesafioPersonalizadoWilddraw(v);if(!d)throw TypeError("Regras de treino inválidas.");
 return Object.freeze({edicao:EDICAO_TREINO_PERSONALIZADO_WILDDRAW,modo:d.modo,dificuldade:d.dificuldade,versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2,bioma:d.bioma,semente:d.semente,limite:d.etapas,perfil:"neutro-v1"});
}
export function desafioPersonalizadoDaRegraWilddraw(v:unknown):DesafioPersonalizadoWilddraw|null{
 const r=lerRegraCompetitivaWilddraw(v);
 if(!r||r.edicao!==EDICAO_TREINO_PERSONALIZADO_WILDDRAW||r.versaoRegra!==REGRA_COMPETICAO_V2||r.versaoMotor!==MOTOR_COMPETICAO_V2)return null;
 const d=validarDesafioPersonalizadoWilddraw({bioma:r.bioma,modo:r.modo,dificuldade:r.dificuldade,etapas:r.limite,semente:r.semente});
 return d&&particaoRankingWilddraw(regraDesafioPersonalizadoWilddraw(d))===particaoRankingWilddraw(r)?d:null;
}
type Loja=Pick<Storage,"getItem"|"setItem">;
export const chaveRecordesDesafioWilddraw=(conta:number)=>"nord:wilddraw:recordes-desafio:v1:"+conta;
function lojaPadrao(){try{return globalThis.localStorage;}catch{return undefined;}}
function lerRecordes(conta:number|undefined,loja:Loja|undefined):Map<string,number>|null{
 if(!inteiro(conta,1,Number.MAX_SAFE_INTEGER)||!loja)return null;
 try{const v=JSON.parse(loja.getItem(chaveRecordesDesafioWilddraw(conta))??"{}");
  if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length>256)return null;
  const r=new Map<string,number>();
  for(const [codigo,pontos] of Object.entries(v)){const d=lerCodigoDesafioPersonalizadoWilddraw(codigo);if(!d||codigoDesafioPersonalizadoWilddraw(d)!==codigo||!inteiro(pontos,0,2147483647))return null;r.set(codigo,pontos);}
  return r;
 }catch{return null;}
}
export function lerRecordeDesafioWilddraw(conta:number|undefined,d:DesafioPersonalizadoWilddraw,loja:Loja|undefined=lojaPadrao()){
 return lerRecordes(conta,loja)?.get(codigoDesafioPersonalizadoWilddraw(d))??null;
}
/** Apenas marca pessoal deste aparelho; não concede recursos, nem é prova oficial. */
export function guardarRecordeDesafioWilddraw(conta:number|undefined,d:DesafioPersonalizadoWilddraw,pontos:unknown,loja:Loja|undefined=lojaPadrao()):number|null{
 if(!inteiro(pontos,0,2147483647)||!inteiro(conta,1,Number.MAX_SAFE_INTEGER)||!loja)return null;
 const r=lerRecordes(conta,loja);if(!r)return null;
 const codigo=codigoDesafioPersonalizadoWilddraw(d),antigo=r.get(codigo);
 if(antigo!==undefined&&antigo>=pontos)return antigo;
 if(antigo===undefined&&r.size>=256)return null;
 r.set(codigo,pontos);try{loja.setItem(chaveRecordesDesafioWilddraw(conta),JSON.stringify(Object.fromEntries(r)));return pontos;}catch{return null;}
}
