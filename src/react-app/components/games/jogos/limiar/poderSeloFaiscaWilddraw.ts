/** Selo de Faísca: dois traços de energia ligam as criaturas realmente atingidas. */
export const EFEITO_SELO_FAISCA=1;
export const CORES_SELO_FAISCA={arco:"#68c6ff",centro:"#f2f8ff",faísca:"#a5dbff"} as const;
export function poseSeloFaisca(x:number,y:number,tx:number,ty:number,t:number){const dx=tx-x,dy=ty-y,len=Math.max(.001,Math.hypot(dx,dy)),op=Math.max(0,1-t/.30);const pontos=Array.from({length:6},(_,i)=>{const f=i/5,des=i===0||i===5?0:(i%2?1:-1)*(.10+.045*Math.sin(t*46+i))*op;return{x:x+dx*f-dy/len*des,y:y+dy*f+dx/len*des};});return {op,segmentos:pontos.slice(1).map((p,i)=>{const q=pontos[i];return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,len:Math.hypot(p.x-q.x,p.y-q.y),a:Math.atan2(p.y-q.y,p.x-q.x),x2:p.x,y2:p.y};})};}
