import {cosmeticoConquistaWilddraw,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
/** Silhuetas discreta no disco 2D, sem aura, estado ou colisão. */
export function pintarCristalinos2dWilddraw(ctx:CanvasRenderingContext2D,u:number,cos?:CosmeticoCristalinoId,eq?:EquipamentoVisualWilddraw){
 if(!cos&&!eq)return;
 ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
 const r=Math.max(1,u*.07),p=(x:number,y:number)=>[x*u,y*u] as const;
 const shape=(pts:readonly (readonly [number,number])[],cor:string,contorno:string)=>{ctx.fillStyle=cor;ctx.strokeStyle=contorno;ctx.lineWidth=Math.max(.5,u*.014);ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fill();ctx.stroke();};
 if(cos==="cosmetico-manto-aurora")for(const lado of [-1,1]){shape([p(-.18,lado*.08),p(-.36,lado*.15),p(-.19,lado*.18),p(-.09,lado*.14)],"#83c3bb","#bba6ca");ctx.strokeStyle="#e1d9bb";ctx.lineWidth=Math.max(.6,u*.015);ctx.beginPath();ctx.moveTo(...p(-.13,lado*.12));ctx.lineTo(...p(-.30,lado*.15));ctx.stroke();}
 if(cos==="cosmetico-aureola-lunar"){ctx.strokeStyle="#d4e5e9";ctx.lineWidth=Math.max(.7,u*.028);ctx.beginPath();ctx.arc(.13*u,-.13*u,r,Math.PI*.6,Math.PI*1.85);ctx.stroke();}
 if(cos==="cosmetico-selo-festival"){ctx.fillStyle="#bb9a62";ctx.beginPath();ctx.arc(.08*u,.13*u,r,0,Math.PI*2);ctx.fill();shape([p(.08,.13-r/u*.75),p(.08+r/u*.6,.13),p(.08,.13+r/u*.75),p(.08-r/u*.6,.13)],"#b5e0e6","#587f89");}
 if(cos==="cosmetico-insignia-mensal"){const pts:[number,number][]=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2,rr=r*(i%2?.4:1);pts.push([.08*u+rr*Math.cos(a),.12*u+rr*Math.sin(a)]);}shape(pts,"#a9d6e9","#cad6d5");}
 if(cos==="cosmetico-lacre-sazonal"){shape([p(-.12,.13),p(-.06,.13),p(-.035,.21),p(-.05,.27),p(-.13,.27),p(-.15,.20)],"#c99b5b","#925c3b");shape([p(-.09,.16),p(-.055,.21),p(-.09,.24),p(-.12,.21)],"#f4c480","#bd7b51");}
 if(cosmeticoConquistaWilddraw(cos)){const guard=cos==="cosmetico-brasao-guardiao",arsenal=cos==="cosmetico-broche-arsenal",pts:[number,number][]=[];for(let i=0;i<(guard?16:4);i++){const a=i/(guard?16:4)*Math.PI*2,rr=r*(guard&&i%2?.56:1);pts.push([.08*u+rr*Math.cos(a),.12*u+rr*Math.sin(a)]);}shape(pts,guard?"#d3ad59":arsenal?"#324e68":"#a87849","#f1d594");if(arsenal){ctx.strokeStyle="#cfdde3";ctx.lineWidth=Math.max(1,u*.023);for(const l of [-1,1]){ctx.beginPath();ctx.moveTo(.08*u-l*r*.55,.12*u-r*.55);ctx.lineTo(.08*u+l*r*.55,.12*u+r*.55);ctx.stroke();}}else shape([p(.08,.12-r/u*.55),p(.08+r/u*.5,.12),p(.08,.12+r/u*.55),p(.08-r/u*.5,.12)],guard?"#79bd99":"#eea949","#e3bf80");}
 if(eq?.amuleto==="amuleto-orvalho-cristalino")shape([p(.085,-.043),p(.13,.05),p(.085,.10),p(.04,.05)],"#a9d0d9","#bac2c5");
 for(const [slot,l] of [["anel1",-1],["anel2",1]] as const)if(eq?.[slot]==="anel-estrela-cinzenta"){const pts:[number,number][]=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,rr=r*(i%2?.24:.52);pts.push([.02*u+rr*Math.cos(a),l*.20*u+rr*Math.sin(a)]);}shape(pts,"#555461","#b5bdc3");}
 ctx.restore();
}
