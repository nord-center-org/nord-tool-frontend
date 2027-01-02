import { eixoAnalogicoToque } from "./configControles.ts";
export type PontoJoystick = { x:number; y:number };
type Tamanho = "p"|"m"|"g";
const MM = {p:8,m:10,g:12} as const;
/** CSS reference pixel (96dpi), with viewport cap. It is an approximation, not a claimed real DPI measurement. */
export function raioJoystick(tamanho:Tamanho, largura:number, altura:number) {
  const menor=Math.min(largura,altura);
  const ref=MM[tamanho]*96/25.4;
  return Math.max(16,Math.min(ref,Number.isFinite(menor)&&menor>0?menor*.18:ref));
}
/** Clamp the origin toward the finger when it goes beyond the limit; never jump directly to the finger. */
export function arrastarJoystick(origem:PontoJoystick, dedo:PontoJoystick, raio:number, dinamico:boolean, deadzone=.12) {
  if(![origem.x,origem.y,dedo.x,dedo.y,raio].every(Number.isFinite)||raio<=0)return null;
  let dx=dedo.x-origem.x,dy=dedo.y-origem.y;
  const dist=Math.hypot(dx,dy);
  let centro={...origem};
  if(dist>raio){
    dx*=raio/dist;dy*=raio/dist;
    if(dinamico)centro={x:dedo.x-dx,y:dedo.y-dy};
  }
  return {centro,dx,dy,...eixoAnalogicoToque(dx/raio,dy/raio,Math.max(.10,Math.min(.15,deadzone)))};
}
