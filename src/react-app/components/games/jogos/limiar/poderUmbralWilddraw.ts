/** Égide do Umbral: seis facetas arcanas protegem o arqueiro até absorver um
 * golpe; cada faceta se parte e se dispersa quando o motor consome a carga. */
export const PODER_UMBRAL=8;
export const CORES_UMBRAL={faceta:"#8886de",selo:"#b6e8ff",fratura:"#dfd3ff"} as const;
export function poseUmbral(t:number,escudo:number,passo:number,sinal?:number){
 const idade=sinal===undefined?Infinity:passo-sinal;
 const quebrando=idade>=0&&idade<22, f=quebrando?idade/22:0;
 if(!escudo&&!quebrando)return [];
 const r=quebrando?.52+f*1.13:.53+.035*Math.sin(t*4);
 return Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+t*(quebrando?.45:1.15);return {a,r,z:quebrando?.36+.35*Math.sin(Math.PI*f)+i%2*.09:.38+.13*Math.sin(t*3+i),tam:quebrando?.20*(1-f):.20+.022*Math.sin(t*4+i),cor:quebrando?CORES_UMBRAL.fratura:CORES_UMBRAL.faceta,quebrando};});
}
