import type {VisualAprimoramentoWilddraw,VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {CORES_ENCANTOS_WILDDRAW,CORES_GEMAS_WILDDRAW} from "./ornamentosAprimoramentosWilddraw.ts";
/** Marcadores compactos ancorados no disco e no arco do fallback, sem auras extras. */
function selo(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,v?:VisualAprimoramentoWilddraw){
 if(!v||(!v.nivel&&!v.encanto&&!v.gemas.some(Boolean)))return;
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle="#332e28";ctx.strokeStyle=v?.encanto?CORES_ENCANTOS_WILDDRAW[v.encanto]:"#b39b71";ctx.lineWidth=Math.max(.45,r*.18);
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 const n=v.nivel,gemas=v.gemas.filter(Boolean);
 for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.55;ctx.fillStyle=n>=4?"#e9c98b":"#b7aa8b";ctx.beginPath();ctx.arc(r*.63*Math.sin(a),-r*.60*Math.cos(a),r*.10,0,Math.PI*2);ctx.fill();}
 for(const [i,id] of gemas.entries()){if(!id)continue;const dx=r*.38*(i-(gemas.length-1)/2),dy=r*.20,s=r*.30;ctx.fillStyle=CORES_GEMAS_WILDDRAW[id][1];ctx.beginPath();ctx.moveTo(dx,dy-s);ctx.lineTo(dx+s*.75,dy);ctx.lineTo(dx,dy+s);ctx.lineTo(dx-s*.75,dy);ctx.closePath();ctx.fill();}
 ctx.restore();
}
export function pintarAprimoramentosAvatar2dWilddraw(ctx:CanvasRenderingContext2D,u:number,up:VisualAprimoramentosWilddraw){
 const r=Math.max(.95,u*.075);
 selo(ctx,-.15*u,-.11*u,r,up.cabeca);selo(ctx,0,0,r*1.15,up.torso);selo(ctx,.12*u,-.10*u,r*.8,up.maos);selo(ctx,-.12*u,.1*u,r*.85,up.manto);selo(ctx,.12*u,.1*u,r*.8,up.pernas);selo(ctx,-.02*u,.18*u,r*.75,up.pes);
 selo(ctx,0,-.13*u,r*.65,up.amuleto);selo(ctx,.18*u,-.02*u,r*.60,up.anel1);selo(ctx,-.18*u,-.02*u,r*.60,up.anel2);
}
export function pintarAprimoramentoArco2dWilddraw(ctx:CanvasRenderingContext2D,x:number,y:number,raio:number,u:number,up?:VisualAprimoramentoWilddraw){
 selo(ctx,x+.045*u,y-.54*raio,Math.max(1,u*.065),up);
}
