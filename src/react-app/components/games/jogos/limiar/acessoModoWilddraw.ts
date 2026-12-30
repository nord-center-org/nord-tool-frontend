import type {ModoLimiar} from "../../../../utils/games/limiar.ts";

/** Progressao casual do hub; eventos oficiais, salas existentes e saves nao sao bloqueados.
 * O capitulo atual representa o proximo capitulo liberado, nao o selecionado no carrossel. */
export function acessoModoWilddraw(modo:ModoLimiar,capituloAtual:number){
  const atual=Number.isSafeInteger(capituloAtual)&&capituloAtual>=1?capituloAtual:1;
  const requer=modo==="objetivos"?1:modo==="arena"?2:0;
  const concluidos=atual-1;
  if(concluidos<requer)return {liberado:false,progresso:true,concluidos,requer,motivo:requer===1?"Conclua o cap\u00edtulo 1 para liberar.":"Conclua os cap\u00edtulos 1 e 2 para liberar."};
  return {liberado:true,progresso:false,concluidos,requer,motivo:""};
}
