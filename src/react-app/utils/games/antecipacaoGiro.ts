import type {Direcao} from './bombas.ts';
/** Antecipação exclusivamente visual: até três ticks de giro. Nenhuma escrita na simulação, colisão ou placar. */
export class AntecipacaoGiro{
 private offset=0;
 atualizar(d:Direcao|null|undefined,dt:number,porTick:number,ativo:boolean){
  if(!ativo||d===undefined||!Number.isFinite(dt)||!Number.isFinite(porTick)||porTick<=0){this.offset=0;return 0;}
  const tempo=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0;
  const max=Number.isFinite(porTick)?Math.min(.2,Math.abs(porTick)*3):0;
  const alvo=(d==='direita'?1:d==='esquerda'?-1:0)*max;
  this.offset+=(alvo-this.offset)*(1-Math.exp(-tempo*35));
  return this.offset;
 }
 zerar(){this.offset=0;}
}

