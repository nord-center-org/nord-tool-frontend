import {criarMovimentoAvatarWilddraw,type AmostraMovimentoAvatarWilddraw} from "./movimentoAvatarWilddraw.ts";
export type AtorLocomocaoWilddraw={x:number;y:number;estáAndando?:boolean;movX?:number;movY?:number};
type QuadroLocomocao={dt:number;passo:number;ator:AtorLocomocaoWilddraw;miraX:number;miraY:number;correndo:boolean;fixo?:boolean};
/** O movimento efetivo do ator tem precedência sobre flags incompletos dos espelhos.
 * Mantém a fase contínua entre os pacotes; salto de posição/nova partida não vira uma passada.
 * Não altera posição, mira, colisão, velocidade ou RNG do motor. */
export function criarLocomocaoPartidaWilddraw(){
 let controle=criarMovimentoAvatarWilddraw(1.32),anterior:AtorLocomocaoWilddraw|undefined,passoAnterior=-1,desdeDeslocamento=1,movX=1,movY=0,magnitude=1;
 function atualizar(q:QuadroLocomocao):AmostraMovimentoAvatarWilddraw{
  const {ator,passo,fixo}=q,dt=Math.max(0,Math.min(.1,Number.isFinite(q.dt)?q.dt:0));
  const dx=anterior?ator.x-anterior.x:0,dy=anterior?ator.y-anterior.y:0,dist=Math.hypot(dx,dy);
  if(passo<passoAnterior||dist>1.6){controle=criarMovimentoAvatarWilddraw(1.32);desdeDeslocamento=1;magnitude=1;}
  else if(dist>.0007){movX=dx/dist;movY=dy/dist;desdeDeslocamento=0;
   // Velocidade visual por passo autoritativo, inclusive pacotes agrupados. Analogico parcial e terreno lento encurtam a passada.
   const decorrido=passo-passoAnterior;
   if(decorrido>0)magnitude=Math.min(1,dist/(.089*decorrido));
  }
  else desdeDeslocamento+=dt;
  if(!anterior&&ator.estáAndando){movX=ator.movX??q.miraX;movY=ator.movY??q.miraY;desdeDeslocamento=0;}
  // A informação de input mantém continuidade durante lacunas curtas de rede;
  // se ficou preso/sem deslocamento, retorna ao apoio natural.
  const andando=!fixo&&(desdeDeslocamento<.16||(ator.estáAndando===true&&desdeDeslocamento<.26));
  anterior={x:ator.x,y:ator.y};passoAnterior=passo;
  const v=controle.atualizar({dt,andando,correndo:q.correndo,magnitude,movX,movY,miraX:q.miraX,miraY:q.miraY});
  // Ritmo um pouco mais legível na câmera aérea, sem afetar a corrida aprovada no carregamento.
  return {...v,pes:v.pes.map(p=>({...p,dx:p.dx*1.25,dy:p.dy*1.25,elevacao:p.elevacao*1.22})) as unknown as AmostraMovimentoAvatarWilddraw["pes"]};
 }
 return {atualizar};
}
export type ControleLocomocaoPartidaWilddraw=ReturnType<typeof criarLocomocaoPartidaWilddraw>;