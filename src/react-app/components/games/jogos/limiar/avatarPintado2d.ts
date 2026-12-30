import type {PoseAvatarPintado} from "./avatarPintadoWilddraw";
export function pintarAvatarPintado2d(ctx:CanvasRenderingContext2D,x:number,y:number,u:number,frente:number,p:PoseAvatarPintado,pele="#d3ad85",equipe="#87ad72",desenharArco=true,escala=1){
 ctx.save();ctx.translate(x*u,y*u);ctx.scale(u*escala*(frente<0?-1:1),u*escala);const f=p.andando?Math.sin(p.tempo*11):0,z=p.andando?Math.abs(f)*.026:0;
 ctx.fillStyle="#14231e88";ctx.beginPath();ctx.ellipse(0,.035,.28,.105,0,0,Math.PI*2);ctx.fill();
 if(p.caido){ctx.translate(-.23,-.08);ctx.rotate(-Math.PI/2);ctx.scale(.7,.7);}
 if(p.esquivando){ctx.translate(.10,.08);ctx.rotate(.16);}
 ctx.translate(0,-z);
 const desenho=(cor:string|CanvasGradient,linha:string,pts:(c:CanvasRenderingContext2D)=>void)=>{ctx.fillStyle=cor;ctx.strokeStyle=linha;ctx.lineWidth=.012;ctx.beginPath();pts(ctx);ctx.closePath();ctx.fill();ctx.stroke();};
 const grad=(x1:number,y1:number,x2:number,y2:number,a:string,b:string)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
 const couro=grad(-.1,-.65,.17,-.32,"#9d7951","#46352c"),verde=grad(-.16,-1.0,.18,-.48,"#87915b","#374d34");
 for(const lado of [-1,1]){
  ctx.save();ctx.translate(lado*.095*f,0);
  desenho("#514c37","#2e3427",c=>{c.moveTo(-.06,-.47);c.lineTo(.09,-.46);c.quadraticCurveTo(.065,-.23,.03,-.08);c.lineTo(-.09,-.075);c.quadraticCurveTo(-.05,-.27,-.06,-.47);});
  desenho(couro,"#32271d",c=>{c.moveTo(-.07,-.25);c.lineTo(.055,-.25);c.lineTo(.04,-.075);c.quadraticCurveTo(.15,-.08,.14,-.015);c.lineTo(-.09,-.015);});ctx.restore();
 }
 desenho(verde,"#26372a",c=>{c.moveTo(-.07,-.84);c.bezierCurveTo(-.25,-.83,-.22,-.46,-.39-f*.04,-.16);c.quadraticCurveTo(-.13,-.22,.03,-.43);c.lineTo(.07,-.80);});
 ctx.strokeStyle="#82905c";ctx.lineWidth=.014;ctx.beginPath();ctx.moveTo(-.10,-.78);ctx.bezierCurveTo(-.15,-.55,-.19,-.36,-.32,-.21);ctx.stroke();
 desenho(couro,"#45372b",c=>{c.moveTo(-.09,-.82);c.quadraticCurveTo(.17,-.80,.13,-.57);c.lineTo(.10,-.43);c.lineTo(-.08,-.44);c.lineTo(-.13,-.58);});
 ctx.fillStyle="#372e24";ctx.fillRect(-.085,-.49,.19,.048);ctx.fillStyle="#c6a36b";ctx.fillRect(.04,-.485,.055,.034);
 desenho(verde,"#2f4230",c=>{c.moveTo(-.16,-.88);c.quadraticCurveTo(-.22,-1.10,-.07,-1.15);c.quadraticCurveTo(.11,-1.19,.155,-1.04);c.lineTo(.10,-.91);c.lineTo(.17,-.84);c.quadraticCurveTo(-.015,-.80,-.16,-.88);});
 desenho(pele,"#6c5340",c=>{c.moveTo(.053,-1.04);c.quadraticCurveTo(.126,-1.06,.126,-.997);c.lineTo(.158,-.972);c.lineTo(.127,-.957);c.quadraticCurveTo(.14,-.91,.068,-.91);c.lineTo(.055,-.96);});
 ctx.fillStyle="#43382c";ctx.beginPath();ctx.ellipse(.107,-1.006,.009,.005,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#acba77";ctx.lineWidth=.012;ctx.beginPath();ctx.moveTo(.059,-1.05);ctx.quadraticCurveTo(.035,-.96,.09,-.902);ctx.stroke();
 const mao=.36+p.estalo*.04;
 ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#5b6a45";ctx.lineWidth=.074;ctx.beginPath();ctx.moveTo(.06,-.77);ctx.lineTo(.18,-.68);ctx.lineTo(mao,-.73);ctx.stroke();ctx.strokeStyle="#946c42";ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(.21,-.69);ctx.lineTo(mao,-.73);ctx.stroke();
 ctx.fillStyle=pele;ctx.beginPath();ctx.arc(mao,-.73,.037,0,Math.PI*2);ctx.fill();
 if(desenharArco){ctx.strokeStyle="#b18a55";ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(mao-.12,-1.10);ctx.quadraticCurveTo(mao+.10,-.73,mao-.12,-.38);ctx.stroke();
 ctx.strokeStyle="#e5ce9d";ctx.lineWidth=.009;ctx.beginPath();ctx.moveTo(mao-.12,-1.10);ctx.lineTo(.065-p.estalo*.075,-.74);ctx.lineTo(mao-.12,-.38);ctx.stroke();}
 ctx.fillStyle=equipe;ctx.beginPath();ctx.arc(-.04,-.79,.017,0,Math.PI*2);ctx.fill();ctx.restore();
}
