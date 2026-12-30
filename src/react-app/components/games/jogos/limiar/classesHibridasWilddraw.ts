export { CLASSES_HIBRIDAS_WILDDRAW, type ClasseHibridaIdWilddraw } from "./contratosClassesHibridasWilddraw.ts";
import { CLASSES_HIBRIDAS_WILDDRAW, type ClasseHibridaIdWilddraw } from "./contratosClassesHibridasWilddraw.ts";
import type {EstadoLimiar,JogadorLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {CAMINHOS_EVOLUCAO_WILDDRAW,NOS_EVOLUCAO_WILDDRAW,type EstadoEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";



export function classeHibridaValidaWilddraw(v:unknown):v is ClasseHibridaIdWilddraw{return typeof v==="string"&&Object.hasOwn(CLASSES_HIBRIDAS_WILDDRAW,v);}
/** Class identity is derived from the validated earned tree, never a second
 * class purchase, stat multiplier, or weapon restriction. A mentor reset
 * changes it naturally on the next run; all actual node bonuses stay active. */
export function perfilClasseWilddraw(e:Pick<EstadoEvolucaoWilddraw,"graus">){
 const caminhos=CAMINHOS_EVOLUCAO_WILDDRAW.map(([id,nome])=>({id,nome,pontos:NOS_EVOLUCAO_WILDDRAW.filter(n=>n.caminho===id).reduce((s,n)=>{const grau=e.graus[n.id];return s+(Number.isInteger(grau)&&grau>=1&&grau<=3?grau:0);},0)}));
 const ativos=caminhos.filter(c=>c.pontos>0),id:ClasseHibridaIdWilddraw=ativos.length===0?"viajante":ativos.length===1?ativos[0].id:ativos.length===2?`${ativos[0].id}-${ativos[1].id}` as ClasseHibridaIdWilddraw:"convergente";
 return {id,...CLASSES_HIBRIDAS_WILDDRAW[id],caminhos:ativos.sort((a,b)=>b.pontos-a.pontos),hibrida:ativos.length>1};
}

/** Only after the authoritative local equipment/tree snapshot was applied. */
export function registrarClasseDaCampanhaWilddraw(e:EstadoLimiar,j:JogadorLimiar,evolucao:Pick<EstadoEvolucaoWilddraw,"graus">,equipamentoAplicado:boolean){
 if(!equipamentoAplicado||e.classesHibridasV1!==true||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||j.bot||j.classePerfilV1!==undefined)return false;
 j.classePerfilV1=perfilClasseWilddraw(evolucao).id;return true;
}
