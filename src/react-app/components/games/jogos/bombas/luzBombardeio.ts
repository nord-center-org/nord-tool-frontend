import type { Bioma } from "../../../../utils/games/bombas.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Clima={nome:string;ambiente:string;terra:string;principal:string;recorte:string;forca:number;fill:number;luz:number;exposicao:number;centro:RGB;borda:RGB;seed:number;flash:string};
export const CLIMAS_BOMBARDEIO={
 fabrica:{nome:"Usina de âmbar",ambiente:"#c3dce5",terra:"#424b53",principal:"#ffe2b9",recorte:"#6ea9d6",forca:2.05,fill:1.15,luz:1.12,exposicao:.93,centro:[28,46,60],borda:[9,19,28],seed:1945,flash:"#ffb45c"},
 gelo:{nome:"Câmara de geada",ambiente:"#cfebff",terra:"#40516c",principal:"#d4eeff",recorte:"#afc2f5",forca:2.12,fill:1.05,luz:1.06,exposicao:.91,centro:[36,65,93],borda:[13,25,47],seed:2026,flash:"#ffdf9e"},
 vulcao:{nome:"Fornalha de basalto",ambiente:"#f3c9ae",terra:"#422b40",principal:"#ffb786",recorte:"#b7a0f5",forca:2.0,fill:1.12,luz:1.2,exposicao:.98,centro:[68,33,37],borda:[25,12,25],seed:713,flash:"#ffad66"},
} as const satisfies Record<Bioma,Clima>;
export const FUNDO_BOMBARDEIO_TAM=96;
export const FLASH_BOMBARDEIO_DURACAO=.24;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** Atmosfera original, mapeada no fundo, nunca sobre a grade nem sobre os avisos. */
export function pixelsClimaBombardeio(tipo:Bioma){
 const c=CLIMAS_BOMBARDEIO[tipo],ruido=criarRuido(c.seed,.075,3),n=FUNDO_BOMBARDEIO_TAM,px=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1),v=y/(n-1),r=Math.hypot((u-.5)*1.15,v-.5);
  const forma=tipo==="fabrica"?Math.exp(-((u-.32)**2*3+(v-.42)**2*4)):tipo==="gelo"?Math.exp(-((u-.5)**2*3+(v-.70)**2*3)):Math.exp(-((u-.7)**2*3+(v-.23)**2*5));
  const f=clamp(forma*(1-r*.55)+ruido(x,y)*.10),i=(y*n+x)*4;
  for(let k=0;k<3;k++)px[i+k]=Math.round(c.borda[k]+(c.centro[k]-c.borda[k])*f);
  px[i+3]=255;
 }
 return px;
}
/** Luz de curta duração para evento visual já disparado; não altera a chama/célula do motor. */
export function luzExplosaoBombardeio(restante:number,tamanho:number){
 if(!Number.isFinite(restante)||!Number.isFinite(tamanho)||restante<=0)return 0;
 const f=clamp(restante/FLASH_BOMBARDEIO_DURACAO);
 return Math.min(7,2.8+Math.max(0,tamanho)*.38)*f*f;
}
