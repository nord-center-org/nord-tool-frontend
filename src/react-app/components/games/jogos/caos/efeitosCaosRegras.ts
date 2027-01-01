import { PRESETS, type Preset } from "../../../../utils/games/mundo/particulas.ts";
import type { Carro } from "../../../../utils/games/caos.ts";

export const CAOS_VFX={
  impacto:{...PRESETS.faisca,quantidade:12,vida:[.12,.32],velocidade:[1.7,4],tamanho:[.025,.075],descartavel:.65},
  poeira:{...PRESETS.poeira,quantidade:5,vida:[.22,.48],velocidade:[.2,.6],tamanho:[.10,.22],cor:[.48,.52,.57],descartavel:.85},
  nitro:{...PRESETS.faisca,quantidade:8,vida:[.12,.27],velocidade:[1.4,3.2],tamanho:[.035,.09],gravidade:.1,arrasto:1,cor:[.06,.63,1],abertura:.32,descartavel:.7},
  explosao:{...PRESETS.explosao,quantidade:32,vida:[.20,.55],velocidade:[1.5,5],tamanho:[.06,.20],descartavel:.6},
} satisfies Record<string,Preset>;

export function traseiraCaos(c:Pick<Carro,"x"|"z"|"ang">,distancia=1.28,lateral=0):[number,number,number]{
  return [c.x-Math.cos(c.ang)*distancia-Math.sin(c.ang)*lateral,.045,c.z-Math.sin(c.ang)*distancia+Math.cos(c.ang)*lateral];
}
/** Evita que impactos simultâneos de oito carros produzam picos de volume. */
export class IntervalosSomCaos{
  private anterior=new Map<string,number>();
  permitir(tipo:string,passo:number,intervalo:number){
    if(!Number.isFinite(passo))return false;
    const anterior=this.anterior.get(tipo)??-Infinity;
    if(passo-anterior<intervalo)return false;
    this.anterior.set(tipo,passo);return true;
  }
  limpar(){this.anterior.clear();}
}
/** Espelhos recebem ticks coalescidos: atravessar o intervalo, não depender de múltiplo exato. */
export class PortaoTickCaos{
  private ultimo=-1;
  avancar(passo:number,periodoPoeira:number){
    if(!Number.isFinite(passo)||passo<=this.ultimo)return null;
    const anterior=this.ultimo;this.ultimo=passo;
    return {marca:Math.floor(passo/4)>Math.floor(anterior/4),poeira:Math.floor(passo/periodoPoeira)>Math.floor(anterior/periodoPoeira)};
  }
  limpar(){this.ultimo=-1;}
}