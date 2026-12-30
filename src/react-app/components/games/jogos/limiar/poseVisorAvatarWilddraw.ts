import {poseQuedaAvatarWilddraw} from "./quedaAvatarWilddraw.ts";
import {amostrarMovimentoWilddraw,type ControleMovimentoAvatarWilddraw} from "./movimentoAvatarWilddraw.ts";
import {poseArcoWilddraw} from "./animacaoCombateWilddraw.ts";
import type {PoseArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
export type MovimentoVisorWilddraw="repouso"|"caminhar"|"correr"|"ataque"|"esquiva"|"queda";
export const MOVIMENTOS_VISOR_WILDDRAW=[
  {id:"repouso",nome:"Repouso"},{id:"caminhar",nome:"Caminhar"},{id:"correr",nome:"Correr"},
  {id:"ataque",nome:"Atirar"},{id:"esquiva",nome:"Esquivar"},{id:"queda",nome:"Queda"},
] as const;
const modulo=(x:number,p:number)=>((x%p)+p)%p;
/** Demonstra as mesmas âncoras e pose contínua do arco que são usadas na partida. */
export function poseVisorAvatarWilddraw(mov:MovimentoVisorWilddraw,t:number,controle?:ControleMovimentoAvatarWilddraw,dt=0){
 const idadeDisparo=modulo(t*60,49);
 const arcoBase={tensao:0,recuo:0,mao:-.16,nock:0,torso:0,corda:0,flash:0};
 const arco=mov==="ataque"?poseArcoWilddraw(idadeDisparo,49):arcoBase;
 const andando=mov==="caminhar"||mov==="correr"||mov==="esquiva";
 const corrida=mov==="correr"||mov==="esquiva";const movimento=controle?controle.atualizar({dt,andando,correndo:corrida,movX:1,movY:0,miraX:1,miraY:0}):amostrarMovimentoWilddraw(t*(corrida?1.75:.9),andando?1:0,corrida?1:0);const f=movimento.f;
 const dash=mov==="esquiva"?modulo(t,1.4)/1.4:0;
 const z=movimento.altura+(1-movimento.intensidade)*.006*Math.sin(t*2.5);
 const caido=mov==="queda"&&modulo(t,3.1)>1.1;
 const pose:PoseArqueiroWilddraw={f,z,andando:movimento.intensidade>.002,correndo:corrida,corridaCarregamento:mov==="correr",semArco:mov!=="ataque",arco,caido,movimento,queda:caido?poseQuedaAvatarWilddraw(modulo(t,3.1)-1.1):undefined};
 return {pose,arco,idadeDisparo,emMira:mov==="ataque",temFlecha:mov==="ataque"&&(idadeDisparo<8||(idadeDisparo>=13&&arco.nock>.3)),deslocamento:mov==="esquiva"?Math.sin(dash*Math.PI)*.20:0,caido};
}
export function limitarZoomVisorWilddraw(z:number){return Math.max(.78,Math.min(1.8,Number.isFinite(z)?z:1));}
