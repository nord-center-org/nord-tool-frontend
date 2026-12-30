import {estiloTorreSentinelaWilddraw} from "./estilosTorreSentinelaWilddraw";
import type {BiomaLimiar} from "./catalogoBiomasWilddraw";
/** Torre em projeção simples para o fallback sem WebGL; geometria puramente visual. */
export function pintarTorreSentinela2d(ctx:CanvasRenderingContext2D,x:number,y:number,u:number,altura:number,raioDeck:number,luz:string,bioma:BiomaLimiar="jardim") { const estilo=estiloTorreSentinelaWilddraw(bioma);
  const base=.7*u,deck=raioDeck*u,h=altura*.78*u,top=y-h,ry=deck*.35;
  ctx.save();ctx.lineWidth=Math.max(.7,u*.025);ctx.strokeStyle="#342f2b";
  ctx.fillStyle="#292a285c";ctx.beginPath();ctx.ellipse(x,y,base*1.3,base*.46,0,0,Math.PI*2);ctx.fill();
  const pedra=ctx.createLinearGradient(x-base,0,x+base,0);pedra.addColorStop(0,estilo.metal);pedra.addColorStop(.45,estilo.aresta);pedra.addColorStop(1,estilo.pedra);
  ctx.fillStyle=pedra;ctx.beginPath();ctx.moveTo(x-base,y);ctx.lineTo(x-base*.83,top+ry*.6);ctx.lineTo(x+base*.83,top+ry*.6);ctx.lineTo(x+base,y);ctx.ellipse(x,y,base,base*.34,0,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.clip(); const filas=7;
  for(let i=0;i<filas;i++){const ay=top+(i+1)*(h/filas);ctx.beginPath();ctx.moveTo(x-base,ay);ctx.lineTo(x+base,ay);ctx.stroke();for(const k of [-.52,.22]){const px=x+(k+(i%2?.23:0))*base;ctx.beginPath();ctx.moveTo(px,ay-h/filas);ctx.lineTo(px,ay);ctx.stroke();}}ctx.restore();
  // Sapata em cantaria pousada no próprio chão, sob a parede.
  ctx.fillStyle=estilo.pedra;ctx.beginPath();ctx.ellipse(x,y,base,base*.34,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=estilo.aresta;ctx.beginPath();ctx.ellipse(x,y-base*.10,base*.95,base*.30,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=estilo.marca;
  for(const lado of [-1,1])for(let i=0;i<3;i++){
    const px=x+lado*base*.54,py=y-h*.30-i*h*.16,r=base*.10;
    ctx.beginPath();
    if(estilo.familia==="metal"||estilo.familia==="fungo"||estilo.familia==="maritima")ctx.ellipse(px,py,r,r*.62,0,0,Math.PI*2);
    else if(estilo.familia==="gelo"||estilo.familia==="mineral"||estilo.familia==="lava"){ctx.moveTo(px,py-r*1.8);ctx.lineTo(px+r,py);ctx.lineTo(px,py+r);ctx.lineTo(px-r,py);ctx.closePath();}
    else ctx.rect(px-r*.55,py-r,r*1.1,r*2);ctx.fill();
  }
  const portaH=Math.min(h*.35,u*.6),portaW=base*.56;
  ctx.fillStyle=estilo.madeira;ctx.beginPath();ctx.moveTo(x-portaW,y);ctx.lineTo(x-portaW,y-portaH*.65);ctx.quadraticCurveTo(x,y-portaH*1.35,x+portaW,y-portaH*.65);ctx.lineTo(x+portaW,y);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=estilo.madeira;ctx.beginPath();ctx.moveTo(x-base*.86,top+ry*.4);ctx.lineTo(x-deck*.92,top+ry*.25);ctx.lineTo(x-deck*.92,top+ry);ctx.lineTo(x-base*.72,top+ry*1.3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+base*.86,top+ry*.4);ctx.lineTo(x+deck*.92,top+ry*.25);ctx.lineTo(x+deck*.92,top+ry);ctx.lineTo(x+base*.72,top+ry*1.3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=estilo.pedra;ctx.beginPath();ctx.ellipse(x,top+ry*.18,deck,ry*1.02,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=estilo.aresta;ctx.beginPath();ctx.ellipse(x,top,deck,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle="#786d5c";for(let i=-2;i<=2;i++){const yy=top+i*ry*.27,s=Math.sqrt(Math.max(0,1-((yy-top)/ry)**2));ctx.beginPath();ctx.moveTo(x-deck*s*.95,yy);ctx.lineTo(x+deck*s*.95,yy);ctx.stroke();}
  for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8,px=x+Math.cos(a)*deck*.88,py=top+Math.sin(a)*ry*.82,ww=deck*.21,hh=u*.22;ctx.fillStyle=estilo.pedra;ctx.fillRect(px-ww/2,py-hh,ww,hh);ctx.strokeRect(px-ww/2,py-hh,ww,hh);ctx.fillStyle=estilo.aresta;ctx.fillRect(px-ww/2,py-hh,ww,hh*.24);}
  ctx.strokeStyle=luz;ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(x,top,deck*.76,ry*.76,0,0,Math.PI*2);ctx.stroke();
  ctx.restore();
}

export function pintarRuinaSentinela2d(ctx:CanvasRenderingContext2D,x:number,y:number,u:number,bioma:BiomaLimiar){
 const estilo=estiloTorreSentinelaWilddraw(bioma),r=.70*u;
 ctx.save();ctx.fillStyle=estilo.pedra;ctx.strokeStyle=estilo.metal;ctx.lineWidth=Math.max(.7,u*.02);
 ctx.beginPath();ctx.ellipse(x,y,r,r*.34,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7,px=x+Math.cos(a)*r*.53,py=y+Math.sin(a)*r*.24;ctx.fillStyle=i%2?estilo.aresta:estilo.pedra;ctx.beginPath();ctx.moveTo(px-r*.15,py);ctx.lineTo(px,py-r*.15);ctx.lineTo(px+r*.19,py-r*.025);ctx.lineTo(px+r*.13,py+r*.14);ctx.closePath();ctx.fill();ctx.stroke();}
 ctx.restore();
}
