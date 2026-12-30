/** Missoes opcionais do Cerco casual. Nao alteram RNG, tempo da partida, dano ou ranking oficial. */
export type TipoMissaoCercoWilddraw="ritmo"|"intacto"|"guardiao";
export type MissaoCercoWilddraw={
 onda:number;tipo:TipoMissaoCercoWilddraw;prazo:number;abatesBase:number;chefesBase:number;entrada:number;
 ondasVencidas:number;missoes:number;guardioes:number;ultimo?:{onda:number;sucesso:boolean};
};
type JogadorCerco={abates:number;hp:number;bot?:unknown};
type QuadroCerco={andar:number;stageTimer:number;chefes:number;golpesNoAndar:number;jogadores:readonly JogadorCerco[]};
const inte=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const abates=(j:readonly JogadorCerco[])=>j.reduce((n,p)=>n+p.abates,0);
export function criarMissaoCercoWilddraw(onda:number,seed:number,q:Pick<QuadroCerco,"chefes"|"jogadores">,anterior?:MissaoCercoWilddraw):MissaoCercoWilddraw{
 const tipo:TipoMissaoCercoWilddraw=onda%5===0?"guardiao":((seed>>>0)+onda)%2===0?"ritmo":"intacto";
 return {onda,tipo,prazo:tipo==="ritmo"?Math.min(120,28+onda*2)*60:0,abatesBase:abates(q.jogadores),chefesBase:q.chefes,entrada:0,
  ondasVencidas:anterior?.ondasVencidas??0,missoes:anterior?.missoes??0,guardioes:anterior?.guardioes??0,ultimo:anterior?.ultimo};
}
export function comecarMissaoCercoWilddraw(m:MissaoCercoWilddraw,entrada:number){if(m.entrada===0&&inte(entrada,1,64))m.entrada=entrada;}
export function concluirMissaoCercoWilddraw(m:MissaoCercoWilddraw,q:QuadroCerco){
 // Uma horda removida artificialmente ou abandonada nao vira recorde.
 if(m.onda!==q.andar||m.ultimo?.onda===m.onda||!m.entrada||abates(q.jogadores)-m.abatesBase<m.entrada||!q.jogadores.some(j=>j.hp>0)||m.tipo==="guardiao"&&q.chefes<=m.chefesBase)return false;
 const sucesso=m.tipo==="guardiao"?true:m.tipo==="intacto"?q.golpesNoAndar===0:q.stageTimer<=m.prazo;
 m.ondasVencidas++;if(sucesso)m.missoes++;if(m.tipo==="guardiao")m.guardioes++;
 m.ultimo={onda:m.onda,sucesso};return true;
}
export function textoMissaoCercoWilddraw(m:MissaoCercoWilddraw,q:Pick<QuadroCerco,"golpesNoAndar"|"stageTimer"|"chefes">){
 const texto=m.tipo==="guardiao"?"Derrote o guardião":m.tipo==="intacto"?(q.golpesNoAndar?"Desafio encerrado • siga lutando":"Vença sem sofrer dano"):q.stageTimer>m.prazo?"Desafio encerrado • siga lutando":"Vença em "+Math.max(0,Math.ceil((m.prazo-q.stageTimer)/60))+"s";
 return "Missão opcional: "+texto+" · "+m.missoes+" selos";
}
export function validarMissaoCercoWilddraw(v:unknown,onda:number):v is MissaoCercoWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object")return false;const m=v as MissaoCercoWilddraw;
 return m.onda===onda&&inte(onda,1)&&["ritmo","intacto","guardiao"].includes(m.tipo)&&
  (m.tipo==="guardiao")===(onda%5===0)&&m.prazo===(m.tipo==="ritmo"?Math.min(120,28+onda*2)*60:0)&&
  inte(m.abatesBase)&&inte(m.chefesBase)&&inte(m.entrada,0,64)&&inte(m.ondasVencidas,0,onda)&&inte(m.missoes,0,m.ondasVencidas)&&inte(m.guardioes,0,m.ondasVencidas)&&
  (m.ultimo===undefined||!!m.ultimo&&inte(m.ultimo.onda,1,onda)&&typeof m.ultimo.sucesso==="boolean");
}
