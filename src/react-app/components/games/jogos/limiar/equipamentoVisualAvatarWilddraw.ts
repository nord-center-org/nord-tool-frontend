import {encaixesLiberadosWilddraw,encantoWilddraw,gemaWilddraw,type VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import type {AvatarConfig} from "../../../../utils/avatar.ts";
import {SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,type EquipamentoVisualWilddraw,type SlotEquipamento} from "./dadosInventarioWilddraw.ts";

/** Extensão visual de vaga, sem atributos numéricos nem posse de inventário. */
export type AvatarEquipadoWilddraw=AvatarConfig&{equipamentosWilddraw?:EquipamentoVisualWilddraw;aprimoramentosWilddraw?:VisualAprimoramentosWilddraw};
/** undefined = compatibilidade com o avatar anterior; objeto (mesmo vazio) = equipamento realmente selecionado. */
export function normalizarEquipamentoVisualAvatarWilddraw(raw:unknown):EquipamentoVisualWilddraw|undefined{
 if(raw===undefined)return undefined;
 const out:EquipamentoVisualWilddraw={};
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 const valores=raw as Record<string,unknown>;
 for(const [slot] of SLOTS_EQUIPAMENTO){const id=valores[slot];if(typeof id!=="string")continue;
  const ficha=fichaEquipamento(id);if(ficha&&encaixaEquipamento(ficha.tipo,slot))out[slot]=id;
 }
 return out;
}
export function equipamentosDoAvatarWilddraw(avatar?:AvatarConfig):EquipamentoVisualWilddraw|undefined{
 return normalizarEquipamentoVisualAvatarWilddraw((avatar as AvatarEquipadoWilddraw|undefined)?.equipamentosWilddraw);
}
/** Aparência pública limitada aos slots equipados; nenhum recibo/atributo/conta é transportado. */
export function normalizarAprimoramentosAvatarWilddraw(raw:unknown,eq:EquipamentoVisualWilddraw|undefined):VisualAprimoramentosWilddraw{
 const out:VisualAprimoramentosWilddraw={};
 if(!eq||!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 const entradas=raw as Record<string,unknown>;
 for(const [slot] of SLOTS_EQUIPAMENTO){
  const f=fichaEquipamento(eq[slot]??""),v=entradas[slot];
  if(!f||!encaixaEquipamento(f.tipo,slot)||!v||typeof v!=="object"||Array.isArray(v))continue;
  const x=v as Record<string,unknown>,nivel=typeof x.nivel==="number"&&Number.isInteger(x.nivel)&&x.nivel>=0&&x.nivel<=5?x.nivel:0;
  const e=encantoWilddraw(x.encanto),encanto=e?.tipos.includes(f.tipo)?e.id:undefined;
  const n=encaixesLiberadosWilddraw(f,nivel),gemas=Array.from({length:n},(_,i)=>gemaWilddraw(Array.isArray(x.gemas)?x.gemas[i]:undefined)?.id??null);
  if(nivel||encanto||gemas.some(Boolean))out[slot]={nivel,...(encanto?{encanto}:{}),gemas};
 }
 return out;
}
export function aprimoramentosDoAvatarWilddraw(avatar?:AvatarConfig,eq=equipamentosDoAvatarWilddraw(avatar)){
 return normalizarAprimoramentosAvatarWilddraw((avatar as AvatarEquipadoWilddraw|undefined)?.aprimoramentosWilddraw,eq);
}
export function aprimoramentosDeAvatarSerializadoWilddraw(raw:unknown,eq=equipamentosDeAvatarSerializadoWilddraw(raw)){
 try{const o=typeof raw==="string"?JSON.parse(raw):raw;return normalizarAprimoramentosAvatarWilddraw(o?.aprimoramentosWilddraw,eq);}catch{return {};}
}
export function avatarComEquipamentosWilddraw(avatar:AvatarConfig,equipamentos:unknown,aprimoramentos?:unknown):AvatarEquipadoWilddraw{
 const e=normalizarEquipamentoVisualAvatarWilddraw(equipamentos),a=normalizarAprimoramentosAvatarWilddraw(aprimoramentos,e);
 const result:AvatarEquipadoWilddraw={...avatar};
 delete result.aprimoramentosWilddraw;
 if(e!==undefined)result.equipamentosWilddraw=e;
 if(Object.keys(a).length)result.aprimoramentosWilddraw=a;
 return result;
}
/** Chave canônica: mudanças não visuais não remontam o visor. */
export function chaveEquipamentoVisualWilddraw(raw:unknown):string{
 const limpo=normalizarEquipamentoVisualAvatarWilddraw(raw);return limpo===undefined?"legado":JSON.stringify(limpo);
}
export function equipamentoVisualTemWilddraw(eq:EquipamentoVisualWilddraw|undefined,slot:SlotEquipamento,id?:string):boolean{
 const atual=eq?.[slot];return eq===undefined||!!atual&&(id===undefined||atual===id||fichaEquipamento(atual)?.visualBase===id);
}

/** Transporte visual de vaga: aceita JSON antigo ou objeto; não confia em IDs inválidos. */
export function equipamentosDeAvatarSerializadoWilddraw(raw:unknown):EquipamentoVisualWilddraw|undefined{
 try{const obj=typeof raw==="string"?JSON.parse(raw):raw;
 return obj&&typeof obj==="object"?normalizarEquipamentoVisualAvatarWilddraw((obj as Record<string,unknown>).equipamentosWilddraw):undefined;}catch{return undefined;}
}
/** A silhueta de raiz retorcida conserva a empunhadura e os pontos da corda. */
export function perfilArcoEquipadoWilddraw(id:string|undefined,f:number,lado:number,tensao:number){
 const u=Math.max(0,Math.min(1,f)),raiz=id==="arco-raiz-antiga",campanario=id==="arco-campanario",envelope=u===0||u===1?0:Math.sin(Math.PI*u)**2;
 const curva=-.13*u*u-.08*tensao*u*u+.083*Math.max(0,(u-.72)/.28)**2;
 return {curva:curva+(raiz?.040*Math.sin(3*Math.PI*u+lado*.7)*envelope:campanario?-.024*Math.sin(2*Math.PI*u)*envelope:0),
  lateral:raiz?.034*Math.sin(2*Math.PI*u+lado*.4)*envelope:campanario?.020*Math.sin(Math.PI*u)*envelope:0,
  altura:lado*.37*u,
  raio:.032*(1-u*.58)*(raiz?1+.25*Math.sin(4*Math.PI*u+lado*.6)*envelope:campanario?1+.24*envelope:1)};
}
export function coresArcoEquipadoWilddraw(id?:string){
 if(id==="arco-campanario")return {madeira:"#514334",detalhe:"#a89b61",corda:"#d3ccb4"};return id==="arco-raiz-antiga"?{madeira:"#59452e",detalhe:"#93a963",corda:"#d5cba8"}:{madeira:"#a56c3f",detalhe:"#e7c68c",corda:"#ffedd0"};
}
