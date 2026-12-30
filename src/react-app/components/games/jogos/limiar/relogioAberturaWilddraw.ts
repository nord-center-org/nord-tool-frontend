/** Relógio visual único da abertura; Suspense e Hub podem sobrepor por um commit.
 * Apenas a montagem mais recente avança, sem depender da velocidade do GLB. */
export const TEMPO_MONTAGEM_WILDDRAW=3000,TEMPO_TRAVESSIA_WILDDRAW=820;
const LIMITE_QUADRO=64,GRACA_REMONTAGEM=220;
export function deltaAberturaWilddraw(bruto:number,visivel:boolean){return visivel&&Number.isFinite(bruto)?Math.max(0,Math.min(LIMITE_QUADRO,bruto)):0;}
export function criarRelogioAberturaWilddraw(){
 let montagem=0,travessia=0,ultimaSaida=-Infinity,dono:symbol|undefined,finalizada=false;
 const ativos=new Set<symbol>();
 function montar(now:number){const token=Symbol("abertura");if(!ativos.size&&(finalizada||now-ultimaSaida>GRACA_REMONTAGEM)){montagem=0;travessia=0;finalizada=false;}ativos.add(token);dono=token;return token;}
 function desmontar(token:symbol,now:number){ativos.delete(token);if(dono===token)dono=[...ativos].at(-1);if(!ativos.size)ultimaSaida=now;}
 function avancar(token:symbol,bruto:number,visivel:boolean,etapa:"montagem"|"travessia"){
  if(dono!==token||finalizada)return;
  const delta=deltaAberturaWilddraw(bruto,visivel);
  if(etapa==="montagem")montagem=Math.min(TEMPO_MONTAGEM_WILDDRAW,montagem+delta);
  else if(montagem>=TEMPO_MONTAGEM_WILDDRAW)travessia=Math.min(TEMPO_TRAVESSIA_WILDDRAW,travessia+delta);
 }
 function finalizar(token:symbol){if(dono!==token||finalizada)return false;finalizada=true;return true;}
 function cancelar(token:symbol){if(dono===token){montagem=0;travessia=0;finalizada=true;}}
 return {montar,desmontar,avancar,finalizar,cancelar,possui:(token:symbol)=>dono===token,ler:()=>({montagem,travessia,finalizada})};
}
