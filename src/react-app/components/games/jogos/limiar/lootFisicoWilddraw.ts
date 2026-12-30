import {fichaEquipamento,type RaridadeEquipamento} from "./dadosInventarioWilddraw.ts";
export const MAX_DROP_EQUIPAMENTO_WILDDRAW=12;
export const ATRASO_DROP_EQUIPAMENTO_WILDDRAW=24;
const RARIDADE:Record<RaridadeEquipamento,{cor:string;luz:string;metal:string}>={
 comum:{cor:"#d4e0d2",luz:"#f2fff0",metal:"#aaa9a0"},
 incomum:{cor:"#72de88",luz:"#e0ffcf",metal:"#9aaf62"},
 rara:{cor:"#59aafa",luz:"#d4f3ff",metal:"#9ab8e8"},
 epica:{cor:"#dc82ff",luz:"#f7d7ff",metal:"#ca9fff"},
};
export function poseDropEquipamentoWilddraw(ficha:string|undefined,t:number,id:number){
 const raridade=fichaEquipamento(ficha??"")?.raridade??"comum",tom=RARIDADE[raridade],fase=(id%19)*.31,pulso=.5+.5*Math.sin(t*3.1+fase);
 return {...tom,raridade,pulso,raio:.77+.11*pulso,altura:1.32+.18*pulso,brilho:.75+.25*pulso,
   particulas:Array.from({length:5},(_,i)=>{const a=t*1.4+fase+i*Math.PI*2/5,f=((t*.6+i*.21)%1+1)%1;return{x:Math.cos(a)*(.43+.11*f),y:Math.sin(a)*(.43+.11*f),z:-.12+f*.95,tam:.052+.023*Math.sin(f*Math.PI)};})};
}
