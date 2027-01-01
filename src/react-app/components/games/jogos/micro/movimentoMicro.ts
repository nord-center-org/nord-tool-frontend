import { diferencaAngularMicro } from "../../../../utils/games/microCorrida.ts";
export const RAIO_RODA_MICRO=.0092;
const limitar=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
export interface PoseMovMicro { x:number;y:number;angulo:number;impacto:number }
export interface MovimentoMicro extends PoseMovMicro { fase:number;esterco:number;rolagem:number;arfagem:number;velocidade:number }
export const movimentoInicialMicro=(p:PoseMovMicro):MovimentoMicro=>({...p,fase:0,esterco:0,rolagem:0,arfagem:0,velocidade:0});
/** A roda avança exclusivamente com deslocamento interpolado real. Nunca altera simulação. */
export function atualizarMovimentoMicro(anterior:MovimentoMicro|undefined,pose:PoseMovMicro,dt:number,ativo=true,reduzido=false):MovimentoMicro {
  if(!anterior||![pose.x,pose.y,pose.angulo,pose.impacto].every(Number.isFinite))return movimentoInicialMicro(pose);
  const dx=pose.x-anterior.x,dy=pose.y-anterior.y,d=Math.hypot(dx,dy);
  if(d>.055)return movimentoInicialMicro(pose); // slot, reconexão, teleporte ou nova rodada
  if(!ativo||!Number.isFinite(dt)||dt<=0)return {...anterior,...pose,...(reduzido?{rolagem:0,arfagem:0}:{})};
  dt=Math.min(dt,.1);
  const frente=dx*Math.cos(pose.angulo)+dy*Math.sin(pose.angulo), curva=diferencaAngularMicro(pose.angulo,anterior.angulo), k=1-Math.exp(-dt*14);
  const alvoEsterco=limitar(-curva/dt*.10,-.38,.38), velocidade=d/dt;
  const alvoRoll=reduzido?0:limitar(-curva/dt*.025,-.065,.065);
  const acel=limitar((velocidade-anterior.velocidade)*.10,-.05,.05);
  const alvoPitch=reduzido?0:limitar(acel-(pose.impacto>=10?.026:0),-.065,.065);
  return {...pose,fase:((anterior.fase-frente/RAIO_RODA_MICRO)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),
    esterco:anterior.esterco+(alvoEsterco-anterior.esterco)*k,rolagem:reduzido?0:anterior.rolagem+(alvoRoll-anterior.rolagem)*k,
    arfagem:reduzido?0:anterior.arfagem+(alvoPitch-anterior.arfagem)*k,velocidade};
}
