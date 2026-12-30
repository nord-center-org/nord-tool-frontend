import type {AvatarConfig} from "../../../../utils/avatar.ts";

/** Preferência exclusivamente cosmética do Wilddraw. Não participa da simulação, dano, tamanho de colisão ou ranking. */
export const BIOTIPOS_WILDDRAW=["esguio","equilibrado","atletico","robusto","compacto"] as const;
export type BiotipoWilddraw=typeof BIOTIPOS_WILDDRAW[number];
export type AvatarConfigWilddraw=AvatarConfig&{biotipoWilddraw?:BiotipoWilddraw};
export const BIOTIPO_PADRAO_WILDDRAW:BiotipoWilddraw="equilibrado";
type Forma={rotulo:string;descricao:string;largura:number;profundidade:number;ombros:number;quadris:number;bracos:number;pernas:number;cabeca:number;peito:number;cintura:number;abdomen:number;coxa:number;antebraco:number;pe:number;mao:number;ombroZ:number;quadrilZ:number;cabecaZ:number;postura:number};
export const FORMAS_BIOTIPO_WILDDRAW:Readonly<Record<BiotipoWilddraw,Readonly<Forma>>>=Object.freeze({
 esguio:{rotulo:"Esguio",descricao:"Longilíneo, pernas mais compridas e cintura estreita.",largura:.93,profundidade:.91,ombros:.91,quadris:.88,bracos:.86,pernas:.86,cabeca:.95,peito:.90,cintura:.83,abdomen:-.006,coxa:.87,antebraco:.83,pe:.94,mao:.92,ombroZ:.025,quadrilZ:.045,cabecaZ:.044,postura:-.012},
 equilibrado:{rotulo:"Equilibrado",descricao:"Proporções harmoniosas.",largura:1,profundidade:1,ombros:1,quadris:1,bracos:1,pernas:1,cabeca:1,peito:1,cintura:1,abdomen:0,coxa:1,antebraco:1,pe:1,mao:1,ombroZ:0,quadrilZ:0,cabecaZ:0,postura:0},
 atletico:{rotulo:"Atlético",descricao:"Peito em V, ombros largos, cintura firme e pernas potentes.",largura:1.03,profundidade:1.03,ombros:1.24,quadris:.92,bracos:1.13,pernas:1.10,cabeca:.99,peito:1.18,cintura:.88,abdomen:-.004,coxa:1.18,antebraco:1.06,pe:1.04,mao:1.06,ombroZ:.027,quadrilZ:.017,cabecaZ:.025,postura:.018},
 robusto:{rotulo:"Robusto",descricao:"Tronco profundo, abdômen redondo, ombros e quadris largos.",largura:1.11,profundidade:1.16,ombros:1.18,quadris:1.20,bracos:1.19,pernas:1.17,cabeca:1.04,peito:1.14,cintura:1.28,abdomen:.029,coxa:1.22,antebraco:1.15,pe:1.16,mao:1.13,ombroZ:-.005,quadrilZ:-.016,cabecaZ:-.006,postura:-.035},
 compacto:{rotulo:"Compacto",descricao:"Estatura menor, pernas curtas, cabeça e pés arredondados.",largura:1.04,profundidade:1.07,ombros:.94,quadris:1.06,bracos:.95,pernas:1.04,cabeca:1.13,peito:1.02,cintura:1.02,abdomen:.008,coxa:1.07,antebraco:.92,pe:1.10,mao:1.03,ombroZ:-.039,quadrilZ:-.051,cabecaZ:-.068,postura:.025}
});
export function normalizarBiotipoWilddraw(v:unknown):BiotipoWilddraw{
 return typeof v==="string"&&(BIOTIPOS_WILDDRAW as readonly string[]).includes(v)?v as BiotipoWilddraw:BIOTIPO_PADRAO_WILDDRAW;
}
export function avatarComBiotipoWilddraw(base:AvatarConfig,biotipo:unknown):AvatarConfigWilddraw{
 return {...base,biotipoWilddraw:normalizarBiotipoWilddraw(biotipo)};
}
export function biotipoDeAvatarWilddraw(config?:AvatarConfig):BiotipoWilddraw{
 return normalizarBiotipoWilddraw((config as AvatarConfigWilddraw|undefined)?.biotipoWilddraw);
}
type StoragePerfil=Pick<Storage,"getItem"|"setItem">;
function storageSeguro():StoragePerfil|undefined{try{return typeof localStorage==="undefined"?undefined:localStorage;}catch{return undefined;}}
function chave(idUsuario?:number){return Number.isSafeInteger(idUsuario)&&idUsuario!>0?"nordtool:wilddraw:biotipo:v1:"+idUsuario:undefined;}
export function lerBiotipoWilddraw(idUsuario?:number,storage=storageSeguro()):BiotipoWilddraw{
 const k=chave(idUsuario);if(!k||!storage)return BIOTIPO_PADRAO_WILDDRAW;
 try{return normalizarBiotipoWilddraw(storage.getItem(k));}catch{return BIOTIPO_PADRAO_WILDDRAW;}
}
export function salvarBiotipoWilddraw(idUsuario:number|undefined,biotipo:unknown,storage=storageSeguro()):boolean{
 const k=chave(idUsuario);if(!k||!storage||!(BIOTIPOS_WILDDRAW as readonly unknown[]).includes(biotipo))return false;
 try{storage.setItem(k,biotipo as BiotipoWilddraw);return true;}catch{return false;}
}
/** Extensão segura do objeto de avatar que já circula nas vagas; não confia em campos de gameplay. */
export function biotipoDeAvatarSerializadoWilddraw(serializado:unknown):BiotipoWilddraw{
 try{const raw=typeof serializado==="string"?JSON.parse(serializado):serializado;return normalizarBiotipoWilddraw(raw&&typeof raw==="object"?raw.biotipoWilddraw:undefined);}catch{return BIOTIPO_PADRAO_WILDDRAW;}
}
