import type {AvatarConfig} from "../../../../utils/avatar.ts";
import {cosmeticoCristalinoValido,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw.ts";
type AvatarCosmeticoWilddraw<T extends AvatarConfig=AvatarConfig>=T&{cosmeticoWilddraw?:CosmeticoCristalinoId};
/** Somente ID público visual, nunca recibos, saldo, propriedade ou atributos. */
export function avatarComCosmeticoCristalinoWilddraw<T extends AvatarConfig>(avatar:T,id:unknown):AvatarCosmeticoWilddraw<T>{
 const a:AvatarCosmeticoWilddraw<T>={...avatar};delete a.cosmeticoWilddraw;if(cosmeticoCristalinoValido(id))a.cosmeticoWilddraw=id;return a;
}
export function cosmeticoDoAvatarWilddraw(avatar?:AvatarConfig):CosmeticoCristalinoId|undefined{
 const id=(avatar as AvatarCosmeticoWilddraw|undefined)?.cosmeticoWilddraw;return cosmeticoCristalinoValido(id)?id:undefined;
}
export function cosmeticoDeAvatarSerializadoWilddraw(raw:unknown):CosmeticoCristalinoId|undefined{
 try{const a=typeof raw==="string"?JSON.parse(raw):raw;return a&&typeof a==="object"?cosmeticoDoAvatarWilddraw(a as AvatarConfig):undefined;}catch{return undefined;}
}
