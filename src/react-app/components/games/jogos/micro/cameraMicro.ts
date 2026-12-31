import { MICRO_MEIA_PISTA, pontoPistaMicro, alturaVisualMicro, type PistaMicro } from "../../../../utils/games/microCorrida.ts";
export const INCLINACAO_MICRO=.35;
export interface PontoMicro { x:number; y:number; z:number }
export interface PosicaoMicro { x:number; y:number }
/** Limites da superfície jogável e guardas/ponte, independente da iluminação e da física. */
export function pontosCircuitoMicro(pista:PistaMicro):PontoMicro[]{
  return Array.from({length:192},(_,i)=>{
    const a=i*Math.PI/96,p=pontoPistaMicro(pista,a,MICRO_MEIA_PISTA+.029);
    return {x:p.x-.5,z:p.y-.5,y:alturaVisualMicro(pista,a)+.035};
  });
}
/** Base ortográfica do ângulo escolhido pelo formato da tela, sem modificar o volante. */
export function projetarMicro(p:PontoMicro,yaw:number){
  const c=Math.cos(yaw),s=Math.sin(yaw),h=Math.cos(INCLINACAO_MICRO),v=Math.sin(INCLINACAO_MICRO);
  return {x:p.x*c-p.z*s,y:-(p.x*s+p.z*c)*h+p.y*v};
}
function dimensoes(w:number,h:number){w=Math.max(1,Number.isFinite(w)?w:1);h=Math.max(1,Number.isFinite(h)?h:1);return {aspect:w/h,fx:.91,fy:h<500?.74:.82};}
export function enquadramentoMicro(pontos:readonly PontoMicro[],carros:readonly PosicaoMicro[],w:number,h:number,yaw:number){
  const {aspect,fx,fy}=dimensoes(w,h);let maxX=0,maxY=0;
  const acumular=(p:PontoMicro,folga=0)=>{const q=projetarMicro(p,yaw);maxX=Math.max(maxX,Math.abs(q.x)+folga);maxY=Math.max(maxY,Math.abs(q.y)+folga);};
  for(const p of pontos)acumular(p,.006);
  // Carro e seu rótulo, inclusive na areia, borda do campo e sobre a ponte.
  for(const c of carros)if(Number.isFinite(c.x)&&Number.isFinite(c.y))acumular({x:c.x-.5,z:c.y-.5,y:.06},.048);
  return Math.max(.20,maxX/(aspect*fx),maxY/fy);
}
export function orientacaoMicro(pontos:readonly PontoMicro[],w:number,h:number){
  return enquadramentoMicro(pontos,[],w,h,Math.PI/2)+.008<enquadramentoMicro(pontos,[],w,h,0)?Math.PI/2:0;
}
/** Abre a lente imediatamente para não cortar o campo; aproxima com inércia. */
export function suavizarEnquadramentoMicro(atual:number,alvo:number,dt:number,reduzido=false){
  if(!Number.isFinite(atual)||atual<=0||reduzido||alvo>=atual)return alvo;
  if(!Number.isFinite(dt)||dt<=0)return atual;
  return Math.max(alvo,atual+(alvo-atual)*(1-Math.exp(-Math.min(dt,.1)*3.2)));
}
