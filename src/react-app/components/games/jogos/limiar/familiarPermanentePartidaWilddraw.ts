import {familiarPermanenteWilddraw,parceiroCompativelWilddraw,type FamiliarIdWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
export type VisualFamiliarPermanenteWilddraw={id:FamiliarIdWilddraw;nivel:number;equipamento?:string;nivelEquipamento:number;sinal?:number;alvoX?:number;alvoY?:number};
export type SnapshotFamiliarPermanenteWilddraw=VisualFamiliarPermanenteWilddraw&{forca:number;proximo:number;escudoAte?:number};
type PontoFamiliar={x:number;y:number;id:number;movX?:number;movY?:number;familiarPermanenteV1?:VisualFamiliarPermanenteWilddraw};
const clamp=(n:unknown,min:number,max:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(min,Math.min(max,n)):min;
export function visualFamiliarPermanenteWilddraw(v:unknown):VisualFamiliarPermanenteWilddraw|undefined{
 if(!v||typeof v!=="object")return undefined;const x=v as VisualFamiliarPermanenteWilddraw,f=familiarPermanenteWilddraw(x.id);if(!f)return undefined;
 const gear=parceiroCompativelWilddraw(x.id,x.equipamento)?x.equipamento:undefined;
 return {id:f.id,nivel:Math.floor(clamp(x.nivel,0,5)),...(gear?{equipamento:gear}:{}),nivelEquipamento:gear?Math.floor(clamp(x.nivelEquipamento,0,5)):0,
   ...(Number.isSafeInteger(x.sinal)&&x.sinal!>=0?{sinal:x.sinal}:{}),
   ...(typeof x.alvoX==="number"&&Number.isFinite(x.alvoX)&&typeof x.alvoY==="number"&&Number.isFinite(x.alvoY)?{alvoX:clamp(x.alvoX,0,28),alvoY:clamp(x.alvoY,0,18)}:{})};
}
export function posicaoFamiliarPermanenteWilddraw(j:PontoFamiliar,passo:number){
 const dx=j.movX??0,dy=j.movY??-1,n=Math.max(.1,Math.hypot(dx,dy));
 // Animal acompanha um flanco do arqueiro, não ocupa índices das órbitas ou familiares temporários.
 const lado=j.id%2===0?1:-1,atrás=.67,flanco=.83+Math.sin(passo*.045+j.id)*.13;
 const voo=j.familiarPermanenteV1?.id==="familiar-coruja-geada"||j.familiarPermanenteV1?.id==="familiar-raia-mare";
 return {x:clamp(j.x-dx/n*atrás-dy/n*flanco*lado,.2,27.8),y:clamp(j.y-dy/n*atrás+dx/n*flanco*lado,.2,17.8),z:voo?1.1+Math.sin(passo*.08)*.08:.10};
}
export function intervaloFamiliarPermanenteWilddraw(f:SnapshotFamiliarPermanenteWilddraw){
 const ficha=familiarPermanenteWilddraw(f.id);return Math.max(60,Math.round((ficha?.intervalo??900)*(1-Math.floor(clamp(f.nivel,0,5))*.035)));
}
export function fatorFamiliarPermanenteWilddraw(f:SnapshotFamiliarPermanenteWilddraw){return 1+clamp(f.forca,0,.25);}
