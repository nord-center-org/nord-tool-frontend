import {locaisFloraEcossistemaWilddraw} from "./floraEcossistemasWilddraw";
import {ecossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw";
import {criarAmostradorTexturaFamiliaWilddraw} from "./texturasFamiliasWilddraw";
import {TRANSFORMACAO_WILDDRAW} from "./mapaPartidaWilddraw";
import {horarioCapituloWilddraw} from "./iluminacaoCapituloWilddraw";
import { acabamentoCampoWilddraw } from "./acabamentosCampoWilddraw";
import { calcadaDasPontesJardim, lajesGastasJardim } from "./ornamentosJardimWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";

const tons={
  jardim:{terra:["#596540","#69764b","#758452"],pedra:"#ad9b7c",agua:"#174f50"},
  geada:{terra:["#607783","#78909a","#91a6aa"],pedra:"#b7c4cc",agua:"#1e5375"},
  eclipse:{terra:["#544658","#65516b","#77657d"],pedra:"#aea0b3",agua:"#40325f"},
} as const;
export function pintarCampoWilddraw2d(ctx:CanvasRenderingContext2D,w:number,h:number,campo:CampoPartidaWilddraw,bioma:string){
  const p=tons[bioma as keyof typeof tons]??{
    terra:[campo.perfil.terra,campo.perfil.musgo,campo.perfil.terra],
    pedra:campo.perfil.pedra,agua:campo.perfil.agua,
  };
  // A base Canvas e pintada uma vez e reutilizada pelo motor. Raster de
  // alta resolucao com mistura continua: evita blocos de cor quadrados.
  const continuo=bioma==="jardim"||!!acabamentoCampoWilddraw(bioma),sx=w/28,sy=h/18,jardim=bioma==="jardim";
  const largura=Math.min(840,Math.max(280,Math.round(w))),altura=Math.max(180,Math.round(largura*18/28));
  const base=ctx.canvas.ownerDocument.createElement("canvas");base.width=largura;base.height=altura;
  const bc=base.getContext("2d");if(!bc)return;
  const dados=bc.createImageData(largura,altura),amostrar=criarAmostradorTexturaFamiliaWilddraw(bioma,campo.semente);
  const cor=(hex:string)=>{const v=Number.parseInt(hex.slice(1),16);return [v>>16&255,v>>8&255,v&255] as const;};
  const terra=p.terra.map(cor),pedra=cor(p.pedra),trilhaJardim=cor("#8b805d"),agua=cor(p.agua);
  function ruido(x:number,y:number,k:number){const a=x*k,b=y*k,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,t=f*f*(3-2*f),u=g*g*(3-2*g),valor=(x:number,y:number)=>campo.acaso(Math.imul(x,101)+Math.imul(y,719)+Math.round(k*117));return (valor(i,j)*(1-t)+valor(i+1,j)*t)*(1-u)+(valor(i,j+1)*(1-t)+valor(i+1,j+1)*t)*u;}
  const clamp=(v:number)=>Math.max(0,Math.min(1,v)),canalCor=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
  for(let iy=0;iy<altura;iy++)for(let ix=0;ix<largura;ix++){
    const x=(ix+.5)/largura*28,y=(iy+.5)/altura*18,classe=campo.classe(x,y),canal=!campo.aberto?campo.secao(x,y):null;
    const t=continuo&&classe==="borda"&&(!canal||Math.abs(canal.banda)>=campo.margem||canal.ponte<1.90)?"terra":classe;
    const n=ruido(x,y,.81),f=clamp(.12+.76*n+.13*(ruido(x,y,2.1)-.5))*2,faixa=Math.min(1,Math.floor(f)),g=f-faixa;
    let rgb:readonly [number,number,number],sombra=1;
    if(t==="terra")rgb=[terra[faixa][0]*(1-g)+terra[faixa+1][0]*g,terra[faixa][1]*(1-g)+terra[faixa+1][1]*g,terra[faixa][2]*(1-g)+terra[faixa+1][2]*g];
    else if(t==="agua"||t==="borda"){rgb=agua;const fluxo=Math.sin((canal?.banda??x)*8+y*1.8+2.2*n);sombra=.91+.12*fluxo+.13*n;if(canal)sombra*=.74+.26*clamp((campo.margem-Math.abs(canal.banda))*2);}
    else rgb=jardim&&(t==="trilha"||t==="ponte")?trilhaJardim:pedra;
    if(t!=="agua"&&t!=="borda"){sombra*=amostrar((x-TRANSFORMACAO_WILDDRAW.x)/TRANSFORMACAO_WILDDRAW.escala,(y-TRANSFORMACAO_WILDDRAW.y)/TRANSFORMACAO_WILDDRAW.escala)*(.94+.12*n);if(canal&&canal.ponte>=1.9)sombra*=.75+.25*clamp((Math.abs(canal.banda)-campo.margem)*3);}
    const k=(iy*largura+ix)*4;dados.data[k]=canalCor(rgb[0]*sombra);dados.data[k+1]=canalCor(rgb[1]*sombra);dados.data[k+2]=canalCor(rgb[2]*sombra);dados.data[k+3]=255;
  }
  bc.putImageData(dados,0,0);ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(base,0,0,w,h);ctx.restore();
  if(jardim)for(const p of [...lajesGastasJardim(campo),...calcadaDasPontesJardim(campo)]){
    ctx.save();ctx.translate(p.x*sx,p.y*sy);ctx.scale(sx,sy);ctx.rotate(-p.g);
    ctx.fillStyle=p.cor;ctx.strokeStyle="#554d3f88";ctx.lineWidth=.029;
    ctx.beginPath();ctx.moveTo(-p.a*.4,-p.b*.5);ctx.lineTo(p.a*.37,-p.b*.42);
    ctx.lineTo(p.a*.49,p.b*.24);ctx.lineTo(p.a*.34,p.b*.49);ctx.lineTo(-p.a*.48,p.b*.31);
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  for(const o of campo.obstaculos){
    ctx.fillStyle="#3b3335";ctx.strokeStyle=p.pedra;
    ctx.beginPath();ctx.ellipse(o.x*sx,o.y*sy,o.r*sx,o.r*sy,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
  ctx.strokeStyle="#b3e4da28";
  for(let j=0;j<110;j++){
    const x=.3+27.4*campo.acaso(j+4900),y=.3+17.4*campo.acaso(j+4901);
    if(campo.classe(x,y)!=="agua")continue;
    ctx.beginPath();ctx.moveTo((x-.16)*sx,y*sy);ctx.lineTo((x+.16)*sx,(y+.03)*sy);ctx.stroke();
  }
  const eco=ecossistemaSubBiomaWilddraw(campo,bioma);if(eco){
    for(const l of locaisFloraEcossistemaWilddraw(campo,eco)){ctx.save();ctx.translate(l.x*sx,l.y*sy);ctx.scale(sx*l.escala,sy*l.escala);ctx.rotate(l.giro);ctx.fillStyle=l.tom;ctx.strokeStyle=l.tom;ctx.lineWidth=.045;
      const n=4+l.forma*2;for(let j=0;j<n;j++){const a=j*Math.PI*2/n,dx=Math.cos(a),dy=Math.sin(a),r=.14+l.forma*.035;ctx.beginPath();if(l.estilo==="micelio"||l.estilo==="liquen"){ctx.arc(dx*r*.8,dy*r*.8,.055+l.forma*.009,0,Math.PI*2);ctx.fill();}else if(l.estilo==="cristal"){ctx.moveTo(dx*.02-dy*.04,dy*.02+dx*.04);ctx.lineTo(dx*r,dy*r);ctx.lineTo(dx*.02+dy*.04,dy*.02-dx*.04);ctx.closePath();ctx.fill();}else{ctx.moveTo(0,0);ctx.quadraticCurveTo(dx*r*.52-dy*.07,dy*r*.52+dx*.07,dx*r,dy*r);ctx.stroke();}}
      ctx.restore();}
    ctx.save();ctx.fillStyle=eco.clima.cor;ctx.globalAlpha=.32;for(let i=0;i<40;i++){const x=campo.acaso(96000+i*3)*w,y=campo.acaso(96002+i*3)*h;ctx.beginPath();ctx.arc(x,y,eco.clima.tipo==="bruma"?1.7:1,0,Math.PI*2);ctx.fill();}ctx.restore();}
  ctx.save();ctx.fillStyle=horarioCapituloWilddraw(campo.semente).filtro;ctx.fillRect(0,0,w,h);ctx.restore();
}
