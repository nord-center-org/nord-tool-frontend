/** O fio aparece quando o motor realmente redireciona um projétil para outra criatura. */
export const VISUAL_FIOS=134217728;
export const CORES_FIOS={fio:"#d4c19b",nucleo:"#8ed6aa",no:"#fff0bb"} as const;
export function poseFios(x:number,y:number,tx:number,ty:number,t:number){const dx=tx-x,dy=ty-y,len=Math.max(.001,Math.hypot(dx,dy)),op=Math.max(0,1-t/.38);const pontos=Array.from({length:9},(_,i)=>{const f=i/8,onda=Math.sin(f*Math.PI*2)*.16*Math.sin(f*Math.PI)*op;return {x:x+dx*f-dy/len*onda,y:y+dy*f+dx/len*onda};});return {op,segmentos:pontos.slice(1).map((p,i)=>{const q=pontos[i];return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,len:Math.hypot(p.x-q.x,p.y-q.y),a:Math.atan2(p.y-q.y,p.x-q.x),x2:p.x,y2:p.y};}),nos:[.25,.5,.75].map(f=>({x:x+dx*f,y:y+dy*f,tam:.065*op}))};}
