import type {EstadoLimiar,Ponto} from "../../../../utils/games/limiar.ts";
import {reforcoAtivoWilddraw,TATICAS_FAMILIAS_WILDDRAW,type ReforcoInimigoWilddraw} from "../../../../utils/games/taticaInimigoWilddraw.ts";
const CORES:Record<ReforcoInimigoWilddraw,string>={velocidade:"#92e5e8",resistencia:"#f4d081",forca:"#f28b78"};
export type SinalTaticoWilddraw={x:number;y:number;r:number;cor:string;op:number;tipo:"pulso"|"reforco"|"guarda";reforco?:ReforcoInimigoWilddraw;destino?:Ponto};
export function sinaisTaticosWilddraw(e:EstadoLimiar,passo:number):SinalTaticoWilddraw[]{
 const lista:SinalTaticoWilddraw[]=[],ids=new Map(e.monstros.map(m=>[m.id,m])),familia=TATICAS_FAMILIAS_WILDDRAW[e.bioma];
 if(!familia||!e.combateV3||e.tituloEvento||e.modo==="arena")return lista;
 for(const m of e.monstros){if(m.vida<=0||!m.taticaV1||lista.length>=72)continue;
  const ref=reforcoAtivoWilddraw(m,passo);
  if(ref)lista.push({x:m.x,y:m.y,r:m.classe==="forte"?.49:.33,cor:CORES[ref],op:.65+.25*Math.sin(passo*.12+m.id),tipo:"reforco",reforco:ref});
  if(m.taticaV1.pulso!==undefined){const f=(passo-m.taticaV1.pulso)/30;if(f>=0&&f<1)lista.push({x:m.x,y:m.y,r:.30+familia.alcance*f,cor:CORES[familia.reforco],op:(1-f)*.75,tipo:"pulso"});}
  const alvo=m.taticaV1.guarda===undefined?undefined:ids.get(m.taticaV1.guarda);
  if(alvo&&alvo.vida>0&&Math.hypot(m.x-alvo.x,m.y-alvo.y)<=1.75)lista.push({x:m.x,y:m.y,r:.48,cor:"#e9c397",op:.61,tipo:"guarda",destino:alvo});
 }
 return lista;
}
/** Pequenos sinais no chão, nunca uma cortina sobre o mapa. */
export function pintarTaticaWilddraw2d(ctx:CanvasRenderingContext2D,sinais:readonly SinalTaticoWilddraw[],u:number){
 ctx.save();ctx.lineCap="round";for(const s of sinais){ctx.globalAlpha=s.op;ctx.strokeStyle=s.cor;ctx.lineWidth=Math.max(1,.036*u);
  ctx.beginPath();ctx.ellipse(s.x*u,s.y*u,s.r*u,s.r*u*.72,0,0,Math.PI*2);ctx.stroke();
  if(s.destino){ctx.setLineDash([.08*u,.09*u]);ctx.beginPath();ctx.moveTo(s.x*u,s.y*u);ctx.lineTo(s.destino.x*u,s.destino.y*u);ctx.stroke();ctx.setLineDash([]);}
  if(s.reforco){ctx.save();ctx.translate(s.x*u,(s.y-s.r*.6)*u);ctx.fillStyle=s.cor;for(let i=-1;i<=1;i++){const x=i*.11*u;if(s.reforco==="velocidade"){ctx.beginPath();ctx.moveTo(x-.04*u,0);ctx.lineTo(x+.03*u,-.07*u);ctx.lineTo(x+.09*u,0);ctx.closePath();ctx.fill();}else if(s.reforco==="resistencia"){ctx.fillRect(x-.035*u,-.06*u,.07*u,.10*u);}else{ctx.beginPath();ctx.moveTo(x,-.08*u);ctx.lineTo(x+.05*u,0);ctx.lineTo(x,.04*u);ctx.lineTo(x-.05*u,0);ctx.closePath();ctx.fill();}}ctx.restore();}
 }ctx.restore();
}
