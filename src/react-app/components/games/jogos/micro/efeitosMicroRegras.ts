import { PRESETS, type Preset } from "../../../../utils/games/mundo/particulas.ts";
import { trechoMicro, type EstadoMicro, type CarroMicro } from "../../../../utils/games/microCorrida.ts";
export const MICRO_VFX={
 impacto:{...PRESETS.faisca,quantidade:12,vida:[.12,.32],velocidade:[.025,.085],tamanho:[.003,.008],gravidade:-.09,arrasto:1.5,descartavel:.65},
 poeira:{...PRESETS.poeira,quantidade:5,vida:[.2,.4],velocidade:[.004,.018],tamanho:[.006,.013],gravidade:-.004,arrasto:2,descartavel:.85},
 turbo:{...PRESETS.faisca,quantidade:6,vida:[.10,.20],velocidade:[.025,.07],tamanho:[.003,.008],gravidade:0,arrasto:1,cor:[.12,.65,1],abertura:.25,descartavel:.7},
} satisfies Record<string,Preset>;
export type TipoEfeitoMicro="impacto"|"turbo"|"poeira"|"drift"|"volta";
export interface EventoEfeitoMicro{tipo:TipoEfeitoMicro;id:number;carro:CarroMicro}
export const velocidadeMicro=(c:Pick<CarroMicro,"vx"|"vy">)=>Math.hypot(c.vx,c.vy);
export const lateralMicro=(c:Pick<CarroMicro,"vx"|"vy"|"angulo">)=>Math.abs(c.vx*-Math.sin(c.angulo)+c.vy*Math.cos(c.angulo));
export function efeitosDoPassoMicro(antes:EstadoMicro,depois:EstadoMicro):EventoEfeitoMicro[]{
 if(depois.passo<=antes.passo||depois.passo-antes.passo>60)return[];
 const cruzou=(n:number)=>Math.floor(depois.passo/n)>Math.floor(antes.passo/n), ev:EventoEfeitoMicro[]=[];
 for(const c of depois.carros){
  const p=antes.carros[c.id];if(!p)continue;const emitir=(tipo:TipoEfeitoMicro)=>ev.push({tipo,id:c.id,carro:c});
  if(c.impacto>=10&&p.impacto<10)emitir("impacto");
  if(c.impulsionando&&(!p.impulsionando||cruzou(6)))emitir("turbo");
  const areia=c.asfalto&&trechoMicro(depois.pista,Math.atan2(c.y-.5,c.x-.5))?.tipo==="areia";
  if((!c.asfalto||areia)&&c.acelerando&&velocidadeMicro(c)>.001&&cruzou(8))emitir("poeira");
  if(c.asfalto&&!areia&&velocidadeMicro(c)>.003&&lateralMicro(c)>.0013&&cruzou(5))emitir("drift");
  if(c.voltas>p.voltas)emitir("volta");
 }
 return ev;
}
export function traseiraMicro(c:Pick<CarroMicro,"x"|"y"|"angulo">,dist=.025,lado=0){return [c.x-.5-Math.cos(c.angulo)*dist-Math.sin(c.angulo)*lado,c.y-.5-Math.sin(c.angulo)*dist+Math.cos(c.angulo)*lado] as const;}
export class IntervalosSomMicro {
 private ultimo=new Map<TipoEfeitoMicro,number>();
 permitir(tipo:TipoEfeitoMicro,passo:number,min:number){if(!Number.isFinite(passo))return false;const antes=this.ultimo.get(tipo)??-Infinity;if(passo-antes<min)return false;this.ultimo.set(tipo,passo);return true;}
 limpar(){this.ultimo.clear();}
}
