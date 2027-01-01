import { criarRuido } from "../../../../utils/games/ruido.ts";
import type { Arena } from "../../../../utils/games/coroa.ts";

type RGB=readonly [number,number,number];
type Clima={nome:string;alto:RGB;horizonte:RGB;neblina:RGB;seed:number;sol:string;recorte:string;ambiente:string;terra:string;forca:number;preenchimento:number;exposicao:number;longe:string;perto:string;lua:string;posLua:readonly [number,number]};
export const CLIMAS_USURPER={
 castelo:{nome:"Vigília da fortaleza",alto:[15,22,47],horizonte:[103,78,108],neblina:[46,43,68],seed:1945,sol:"#ffdfbf",recorte:"#88b8fa",ambiente:"#c5d7f8",terra:"#39324e",forca:2.25,preenchimento:1.35,exposicao:1.08,longe:"#45435c",perto:"#282d45",lua:"#e1dff4",posLua:[.78,.82]},
 floresta:{nome:"Bosque ao luar",alto:[10,29,45],horizonte:[73,104,91],neblina:[30,65,61],seed:713,sol:"#e2eec0",recorte:"#77d6ba",ambiente:"#c0e4d5",terra:"#43503f",forca:2.05,preenchimento:1.35,exposicao:1.07,longe:"#365c57",perto:"#203e3f",lua:"#f1e4bd",posLua:[.24,.82]},
 nuvens:{nome:"Arquipélago da alvorada",alto:[40,72,128],horizonte:[225,151,130],neblina:[134,112,156],seed:2026,sol:"#ffdfb6",recorte:"#9bc9ff",ambiente:"#d5ddff",terra:"#6e526a",forca:2.35,preenchimento:1.18,exposicao:1.03,longe:"#a888ad",perto:"#665f90",lua:"#fff1c9",posLua:[.78,.82]},
} as const satisfies Record<Arena,Clima>;
export const TAM_CEU_USURPER=128;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** Céu independente do RNG de jogo; horizonte, névoa estratificada e halo distante original. */
export function pixelsCeuUsurper(arena:Arena){
 const c=CLIMAS_USURPER[arena],n=TAM_CEU_USURPER,ruido=criarRuido(c.seed,.045,4),px=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1),v=y/(n-1),h=clamp(Math.pow(v,.72)),f=clamp((1-v)*.50+Math.exp(-Math.pow((v-.30)*4.5,2))*.18+ruido(x,y)*.19);
  const halo=Math.exp(-((u-c.posLua[0])**2*45+(v-c.posLua[1])**2*32))*.145,i=(y*n+x)*4;
  for(let k=0;k<3;k++){const b=c.horizonte[k]*(1-h)+c.alto[k]*h;px[i+k]=Math.round(Math.min(255,Math.max(0,b*(1-f)+c.neblina[k]*f+halo*147)));}
  px[i+3]=255;
 }
 return px;
}
/** Halo leve e localizado; nunca é uma fonte de luz de campo ou altera a simulação. */
export function pixelsHaloUsurper(){
 const n=64,px=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1),i=(y*n+x)*4;px[i]=255;px[i+1]=204;px[i+2]=100;px[i+3]=Math.round(170*Math.pow(clamp(1-r),2.4));}
 return px;
}

/** Fundo distante desenhado uma vez. Formas atmosféricas, sem colisão, luz emissiva ou draw calls por torre. */
export function pintarCeuUsurper(arena:Arena):HTMLCanvasElement{
 const c=CLIMAS_USURPER[arena],n=TAM_CEU_USURPER,mini=document.createElement("canvas");mini.width=mini.height=n;
 const ctxMini=mini.getContext("2d")!,px=pixelsCeuUsurper(arena),rev=new Uint8ClampedArray(px.length);
 for(let y=0;y<n;y++)rev.set(px.subarray(y*n*4,(y+1)*n*4),(n-1-y)*n*4);
 ctxMini.putImageData(new ImageData(rev,n,n),0,0);
 const tela=document.createElement("canvas"),w=1024,h=600;tela.width=w;tela.height=h;
 const ctx=tela.getContext("2d")!;ctx.drawImage(mini,0,0,w,h);
 const noise=criarRuido(c.seed+137,.08,3),varia=(i:number,j:number)=>(noise(i*13.3,j*17.8)+1)/2;
 const lx=w*c.posLua[0],ly=h*(1-c.posLua[1]);
 const lua=ctx.createRadialGradient(lx,ly,2,lx,ly,55);lua.addColorStop(0,c.lua+"38");lua.addColorStop(1,c.lua+"00");ctx.fillStyle=lua;ctx.fillRect(lx-56,ly-56,112,112);
 ctx.fillStyle=c.lua;ctx.beginPath();ctx.arc(lx,ly,25,0,Math.PI*2);ctx.fill();
 if(arena!=="nuvens"){
  for(let i=0;i<54;i++){const a=varia(i,9),b=varia(i,4);ctx.globalAlpha=.16+a*.37;ctx.fillStyle=c.lua;ctx.fillRect(a*w,b*h*.54,1+(i%5===0?1:0),1);}
  ctx.globalAlpha=1;
  for(let camada=0;camada<2;camada++){
   const base=h+15-camada*4,passo=arena==="castelo"?112:64;
   ctx.fillStyle=camada?c.perto:c.longe;
   for(let i=-1;i<=Math.ceil(w/passo);i++){
    const x=i*passo+varia(i,camada)*passo*.5,altura=(camada?85:155)+varia(i+15,camada)*125,topo=base-altura;
    if(arena==="castelo"){
     const larg=42+varia(i+8,camada)*31;
     ctx.fillRect(x,topo,x+larg<=w?larg:Math.max(0,w-x),altura);
     ctx.beginPath();ctx.moveTo(x-7,topo+4);ctx.lineTo(x+larg*.5,topo-34-varia(i+20,camada)*45);ctx.lineTo(x+larg+7,topo+4);ctx.closePath();ctx.fill();
     ctx.fillRect(x-4,topo+12,larg+8,6);
     if(camada===0){
      ctx.fillRect(x+larg,topo+46,passo,altura);
      for(let j=0;j<4;j++)ctx.fillRect(x+larg+8+j*23,topo+37,12,15);
      ctx.save();ctx.fillStyle="#d6a16a";ctx.globalAlpha=.55;
      for(let j=0;j<3;j++){const wx=x+larg*.4,wy=topo+27+j*22;ctx.beginPath();ctx.moveTo(wx,wy);ctx.quadraticCurveTo(wx+5,wy-9,wx+10,wy);ctx.rect(wx,wy,10,13);ctx.fill();}
      ctx.restore();
     }
    }else{
     const tronco=7+camada*3;ctx.fillRect(x-tronco/2,topo,tronco,altura);
     for(let j=0;j<5;j++){
      const y=topo+j*altura*.15,raio=(16+j*7)*(camada?1:1.12);
      ctx.beginPath();ctx.moveTo(x,y-35);ctx.lineTo(x+raio,y+47);ctx.lineTo(x+raio*.35,y+40);ctx.lineTo(x,y+56);ctx.lineTo(x-raio*.55,y+42);ctx.lineTo(x-raio,y+48);ctx.closePath();ctx.fill();
     }
    }
   }
   const neblina=ctx.createLinearGradient(0,h*.60,0,h);neblina.addColorStop(0,c.longe+"00");neblina.addColorStop(1,c.longe+(camada?"42":"70"));ctx.fillStyle=neblina;ctx.fillRect(0,h*.60,w,h*.4);
  }
 }else{
  for(let camada=0;camada<3;camada++){
   for(let i=0;i<11;i++){
    const x=(i*113+varia(i,camada)*72)%w,y=230+camada*90+varia(i+9,camada)*68,rx=85+varia(i,camada+6)*80,ry=18+camada*9;
    const g=ctx.createRadialGradient(x,y-ry*.28,0,x,y,rx);g.addColorStop(0,camada===2?"#ba9fb7da":"#f7cbb6a8");g.addColorStop(.55,camada===2?"#827da4b0":"#b29ab6a0");g.addColorStop(1,"#8f80aa00");
    ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rx,0,Math.PI*2);ctx.fill();ctx.restore();
   }
  }
 }
 return tela;
}
