/** Arquivo da Tormenta: cada salto elétrico desenha um caminho
 * serrilhado entre as duas posições realmente atingidas pelo motor. */
export const VISUAL_TORMENTA=16384;
export const CORES_TORMENTA={raio:"#e8c84f",nucleo:"#fff9c5",faísca:"#f6e6a0"} as const;
export function poseTormenta(x:number,y:number,tx:number,ty:number,t:number){
 const dx=tx-x,dy=ty-y,len=Math.max(.001,Math.hypot(dx,dy)),op=Math.max(0,1-t/.34);
 const ps=Array.from({length:7},(_,i)=>{const f=i/6,d=i===0||i===6?0:Math.sin(i*8+t*47)*.15*op;return {x:x+dx*f-dy/len*d,y:y+dy*f+dx/len*d};});
 return {op,segmentos:ps.slice(1).map((p,i)=>{const q=ps[i];return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,len:Math.hypot(p.x-q.x,p.y-q.y),a:Math.atan2(p.y-q.y,p.x-q.x),x1:q.x,y1:q.y,x2:p.x,y2:p.y};})};
}
