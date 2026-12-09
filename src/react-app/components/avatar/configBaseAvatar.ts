import { ACESSORIOS, BARBAS, BATONS, BOCAS, CABELOS, CORES_CABELO, CORES_CAPACETE, DETALHES, ENFEITES, FORMATOS_OLHOS, FUNDOS, FUNCOES, OLHOS, PELES, SOBRANCELHAS, TRACOS } from "../../utils/avatar.ts";
import { CALCADOS, CORES_CALCA, CORES_OLHOS, CORTES_ESTUDIO, ESTAMPAS, type AvatarConfigEstudio as AvatarConfig } from "../../utils/avatarEstudio.ts";
import { CAMPOS_CORPO, CAMPOS_ROSTO, PALETA_ESTUDIO, ROUPAS_ESTUDIO, type CampoProporcao } from "../../utils/avatarEstudio.ts";

export const CORES_PELE_BASE={original:"#ae8973",...PELES};
export const CORES_ROUPA_BASE={original:"#6c7473",...PALETA_ESTUDIO};
export const FUNDOS_BASE={original:"#d6d8d5",...FUNDOS};
export const CORTES_BASE=[...CABELOS,...(Object.keys(CORTES_ESTUDIO) as (keyof typeof CORTES_ESTUDIO)[])] as const;
export { CORES_CABELO };
const rosto={tracos:TRACOS,formatoOlhos:FORMATOS_OLHOS,olhos:OLHOS,corOlhos:Object.keys(CORES_OLHOS),sobrancelha:SOBRANCELHAS,
  boca:BOCAS,batom:Object.keys(BATONS),detalhe:DETALHES};
const cabelo={barba:BARBAS,enfeite:ENFEITES};
const roupa={estiloRoupa:ROUPAS_ESTUDIO,corCalca:Object.keys(CORES_CALCA),estampa:ESTAMPAS,calcado:CALCADOS,
  funcao:Object.keys(FUNCOES),corCapacete:Object.keys(CORES_CAPACETE),acessorio:ACESSORIOS};
const opcoes={...rosto,...cabelo,...roupa};
type Aparencia=Pick<Partial<AvatarConfig>,keyof typeof opcoes|"capacete">;
export type ConfigBaseAvatar={
  medidas:Partial<Record<CampoProporcao,number>>;
  aparencia:Aparencia;
  pele:keyof typeof CORES_PELE_BASE;
  roupa:keyof typeof CORES_ROUPA_BASE;
  fundo:keyof typeof FUNDOS_BASE;
  cabelo:(typeof CORTES_BASE)[number];
  corCabelo:keyof typeof CORES_CABELO;
};
export const CONFIG_BASE_AVATAR:ConfigBaseAvatar={medidas:{},aparencia:{},pele:"original",roupa:"original",fundo:"original",cabelo:"careca",corCabelo:"castanho"};
const pertence=<T extends object>(obj:T,k:unknown):k is keyof T=>typeof k==="string"&&Object.prototype.hasOwnProperty.call(obj,k);
export function lerConfigBaseAvatar(json:string|null):ConfigBaseAvatar{
  if(!json)return CONFIG_BASE_AVATAR;
  try{
    const c=JSON.parse(json) as Partial<ConfigBaseAvatar>|null;
    if(!c)return CONFIG_BASE_AVATAR;
    const medidas:ConfigBaseAvatar["medidas"]={};
    for(const k of [...CAMPOS_CORPO,...CAMPOS_ROSTO]){
      const v=c.medidas?.[k];
      if(typeof v==="number"&&Number.isFinite(v)&&v!==50)medidas[k]=Math.max(0,Math.min(100,Math.round(v)));
    }
    const selecao:Record<string,string|boolean>={};
    for(const [k,lista] of Object.entries(opcoes)){
      const v=c.aparencia?.[k as keyof typeof opcoes];
      if(typeof v==="string"&&(lista as readonly string[]).includes(v))selecao[k]=v;
    }
    if(c.aparencia?.capacete===true)selecao.capacete=true;
    return {medidas,aparencia:selecao,
      pele:pertence(CORES_PELE_BASE,c.pele)?c.pele:"original",
      roupa:pertence(CORES_ROUPA_BASE,c.roupa)?c.roupa:"original",
      fundo:pertence(FUNDOS_BASE,c.fundo)?c.fundo:"original",
      cabelo:typeof c.cabelo==="string"&&(CORTES_BASE as readonly string[]).includes(c.cabelo)?c.cabelo:"careca",
      corCabelo:pertence(CORES_CABELO,c.corCabelo)?c.corCabelo:"castanho"};
  }catch{return CONFIG_BASE_AVATAR;}
}
export function gerarBaseAvatar(c:ConfigBaseAvatar, travas:{rosto:boolean;cabelo:boolean;roupa:boolean}, sorte=Math.random):ConfigBaseAvatar{
  const medidas={...c.medidas};
  if(!travas.rosto)for(const k of CAMPOS_ROSTO)medidas[k]=32+Math.floor(sorte()*37);
  if(!travas.roupa)for(const k of CAMPOS_CORPO)medidas[k]=31+Math.floor(sorte()*39);
  const pick=<T,>(o:readonly T[])=>o[Math.floor(sorte()*o.length)];
  return { ...c,medidas,
    aparencia:{
      ...c.aparencia,
      ...(!travas.rosto?{corOlhos:pick(Object.keys(CORES_OLHOS) as AvatarConfig["corOlhos"][]),sobrancelha:pick(SOBRANCELHAS),olhos:"normal"}:{}),
      ...(!travas.roupa?{estiloRoupa:pick(ROUPAS_ESTUDIO),estampa:pick(ESTAMPAS),corCalca:pick(Object.keys(CORES_CALCA) as NonNullable<AvatarConfig["corCalca"]>[]),calcado:pick(CALCADOS)}:{}),
    },
    pele:travas.rosto?c.pele:pick(Object.keys(CORES_PELE_BASE) as ConfigBaseAvatar["pele"][]),
    roupa:travas.roupa?c.roupa:pick(Object.keys(CORES_ROUPA_BASE) as ConfigBaseAvatar["roupa"][]),
    cabelo:travas.cabelo?c.cabelo:pick(CORTES_BASE),
    corCabelo:travas.cabelo?c.corCabelo:pick(Object.keys(CORES_CABELO) as ConfigBaseAvatar["corCabelo"][])};
}
