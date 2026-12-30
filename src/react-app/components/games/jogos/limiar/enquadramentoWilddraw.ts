/** A projeção cobre a tela sem distorcer; o eixo recortado acompanha o jogador. */
export interface LimitesVista { x1:number; x2:number; y1:number; y2:number }
export function vistaWilddraw(l:LimitesVista,aspect:number,alvo?:{x:number;y:number},zoom=1){
  const hx=Math.max(.1,(l.x2-l.x1)/2),hy=Math.max(.1,(l.y2-l.y1)/2);
  const proporcao=Math.max(.1,aspect);
  const mx=Math.min(hx,hy*proporcao)/Math.max(1,Math.min(1.3,zoom)),my=mx/proporcao;
  const limitar=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
  const x=limitar(alvo?.x??(l.x1+l.x2)/2,l.x1+mx,l.x2-mx);
  const y=limitar(alvo?.y??(l.y1+l.y2)/2,l.y1+my,l.y2-my);
  return {left:x-mx,right:x+mx,bottom:y-my,top:y+my};
}
