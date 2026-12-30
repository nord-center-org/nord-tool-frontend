import type {FamiliarIdWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import type {PecaEfeitoFamiliarPermanente} from "./efeitosFamiliaresPermanentesWilddraw.ts";
/** Silhuetas legíveis e animadas no renderizador Canvas sem WebGL. */
export function pintarFamiliarPermanente2dWilddraw(ctx:CanvasRenderingContext2D,id:FamiliarIdWilddraw,x:number,y:number,u:number,giro:number,t:number,gear:boolean){
 ctx.save();ctx.translate(x,y);ctx.rotate(giro);ctx.scale(Math.max(8,u*.36),Math.max(8,u*.36));ctx.lineWidth=.065;ctx.strokeStyle="#29302b";
 const oval=(x:number,y:number,rx:number,ry:number,cor:string)=>{ctx.fillStyle=cor;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();};
 const poly=(p:number[][],cor:string)=>{ctx.fillStyle=cor;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();};
 const bal=Math.sin(t*8),asa=.35+.18*bal;
 switch(id){
 case "familiar-raposa-musgo":oval(-.15,0,.53,.38,"#986d45");oval(-.68,.05+bal*.08,.43,.24,"#bd9966");oval(-.92,.05+bal*.08,.16,.15,"#e0c7a0");oval(.29,0,.36,.34,"#c1945a");poly([[.08,-.22],[.05,-.59],[.32,-.29]],"#865738");poly([[.08,.22],[.05,.59],[.32,.29]],"#865738");poly([[.38,-.24],[.72,0],[.38,.24]],"#dec39b");oval(.73,0,.08,.075,"#322b24");oval(-.16,0,.37,.22,"#6d8f53");break;
 case "familiar-coruja-geada":oval(-.14,0,.43,.40,"#7c9cac");poly([[.1,-.18],[-.38,-.9*asa- .24],[-.67,-.24]],"#b6d5df");poly([[.1,.18],[-.38,.9*asa+.24],[-.67,.24]],"#b6d5df");oval(.21,0,.36,.38,"#dce7df");oval(.38,-.17,.13,.13,"#64a6c2");oval(.38,.17,.13,.13,"#64a6c2");oval(.41,-.17,.065,.065,"#293b49");oval(.41,.17,.065,.065,"#293b49");poly([[.53,-.065],[.72,0],[.53,.065]],"#cea45e");break;
 case "familiar-gato-penumbra":oval(-.12,0,.49,.30,"#59475e");ctx.strokeStyle="#7b6984";ctx.lineWidth=.14;ctx.beginPath();ctx.moveTo(-.51,0);ctx.bezierCurveTo(-1.05,-.25,-.91,-.76,-.59,-.42+bal*.09);ctx.stroke();ctx.strokeStyle="#29302b";ctx.lineWidth=.065;oval(.28,0,.33,.30,"#76617c");poly([[.10,-.21],[.08,-.47],[.35,-.25]],"#4e405f");poly([[.10,.21],[.08,.47],[.35,.25]],"#4e405f");oval(.46,-.13,.07,.09,"#c0e6aa");oval(.46,.13,.07,.09,"#c0e6aa");break;
 case "familiar-sapo-sinos":oval(-.29,0,.34,.37,"#6b8d4f");oval(-.27,-.32,.25,.21,"#8b9e5a");oval(-.27,.32,.25,.21,"#8b9e5a");oval(.19,0,.44,.39,"#9cba6c");oval(.31,-.26,.19,.17,"#c5c174");oval(.31,.26,.19,.17,"#c5c174");oval(.36,-.27,.07,.09,"#29352d");oval(.36,.27,.07,.09,"#29352d");break;
 case "familiar-raia-mare":poly([[.54,0],[.05,-.23],[-.04,-.93*asa-.32],[-.43,-.38],[-.62,0],[-.43,.38],[-.04,.93*asa+.32],[.05,.23]],"#6faeaf");oval(.20,0,.24,.27,"#a9c9c0");oval(.31,-.14,.07,.06,"#dace8d");oval(.31,.14,.07,.06,"#dace8d");ctx.strokeStyle="#50808d";ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(-.58,0);ctx.quadraticCurveTo(-.96,bal*.2,-1.20,.16+bal*.07);ctx.stroke();break;
 case "familiar-besouro-ambar":for(let i=0;i<3;i++)for(const l of [-1,1]){ctx.strokeStyle="#6b4d2c";ctx.lineWidth=.085;ctx.beginPath();ctx.moveTo(.22-i*.29,l*.25);ctx.lineTo(.15-i*.29,l*.51+bal*.035);ctx.lineTo(.28-i*.29,l*.57);ctx.stroke();}ctx.strokeStyle="#29302b";oval(-.12,0,.50,.37,"#d19b55");oval(.36,0,.24,.26,"#96734c");ctx.beginPath();ctx.moveTo(-.58,0);ctx.lineTo(.32,0);ctx.stroke();oval(.48,-.15,.07,.07,"#2a2a25");oval(.48,.15,.07,.07,"#2a2a25");break;
 }
 if(gear){ctx.strokeStyle="#efd293";ctx.lineWidth=.1;ctx.beginPath();ctx.moveTo(.06,-.29);ctx.lineTo(.06,.29);ctx.stroke();oval(.06,0,.10,.10,"#d9c082");}ctx.restore();
}
export function pintarEfeitoFamiliarPermanente2dWilddraw(ctx:CanvasRenderingContext2D,p:PecaEfeitoFamiliarPermanente,u:number,altura=0){
 if(p.op<=.05)return;ctx.save();ctx.translate(p.x*u,(p.y-p.z*.35-altura)*u);ctx.rotate(p.giro);ctx.globalAlpha=p.op;ctx.fillStyle=p.cor;ctx.strokeStyle=p.cor;ctx.lineWidth=Math.max(1,p.sz*u);
 const sx=Math.max(.7,p.sx*u),sy=Math.max(.7,p.sy*u);ctx.beginPath();if(p.forma==="aro"){ctx.ellipse(0,0,sx,sy*.8,0,0,Math.PI*2);ctx.stroke();}else if(p.forma==="gota"){ctx.ellipse(0,0,sx,sy,0,0,Math.PI*2);ctx.fill();}else{ctx.moveTo(sx,0);ctx.lineTo(0,-sy);ctx.lineTo(-sx,0);ctx.lineTo(0,sy);ctx.closePath();ctx.fill();}ctx.restore();
}
