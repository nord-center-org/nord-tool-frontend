import type { IdRotaObjetivoWilddraw, RotaObjetivosWilddraw } from "./rotaObjetivosWilddraw.ts";
export const OBJETIVOS_LIMIAR=[
  {id:"ecos",titulo:"Ecos Perdidos",tarefa:"Junte os ecos derrotando criaturas."},
  {id:"limpar",titulo:"Limpe a Passagem",tarefa:"Derrote todos os inimigos."},
  {id:"resistir",titulo:"Resista à Horda",tarefa:"Sobreviva por 24 segundos."},
  {id:"guardiao",titulo:"O Último Guardião",tarefa:"Derrote o guardião do bioma."},
] as const;
export const objetivoLimiar=(etapa:number,id?:IdRotaObjetivoWilddraw)=>OBJETIVOS_LIMIAR.find(o=>o.id===id)??OBJETIVOS_LIMIAR[Math.min(OBJETIVOS_LIMIAR.length-1,Math.max(0,etapa-1))];
export const TEMPO_OBJETIVO_LIMIAR=24*60;

type Progresso={andar:number;rotaObjetivos?:RotaObjetivosWilddraw;favor:number;relógio:number;jogadores:unknown[];monstros:{tipo:string;vida?:number}[]};
export function resumoObjetivoLimiar(e:Progresso){
  const meta=objetivoLimiar(e.andar,e.rotaObjetivos?.atual),alvo=2+e.jogadores.length*2;
  const guardião=e.monstros.find(m=>m.tipo==="colosso");
  const contador=meta.id==="ecos"?`Ecos ${Math.min(alvo,e.favor)}/${alvo}`
    :meta.id==="limpar"?`${e.monstros.length} restantes`
    :meta.id==="resistir"?`${Math.ceil(e.relógio/60)} s`:"Derrote o guardião";
  const concluido=meta.id==="ecos"?e.favor>=alvo:meta.id==="resistir"?e.relógio<=0:meta.id==="limpar"?e.monstros.length===0:!guardião;
  return {...meta,contador,concluido};
}
