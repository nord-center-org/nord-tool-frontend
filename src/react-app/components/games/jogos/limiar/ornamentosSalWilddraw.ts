import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

type E=[number,number,number];
const tons=["#9d8392","#b99687","#baa4a1","#d4b6a1","#ddd0bf","#e8dcca","#baa4a1"];
const familias=["arco-de-erosao","torres-do-assobio","anfiteatro-fendido"] as const;
const TAU=Math.PI*2;

export function formarEscarpasSal(campo:CampoPartidaWilddraw){
  const a=campo.acaso,faces:{p:[E,E,E];cor:string}[]=[],pecas:ObjetoCampo[]=[];
  const bases:{tipo:typeof familias[number];x:number;y:number;rx:number;ry:number}[]=[];
  const offset=Math.floor(a(44606)*familias.length);
  function tanque(x:number,y:number,rx:number,ry:number,inicio:number){
    for(let k=0;k<8;k++){
      const phi=k*TAU/8,xx=x+Math.cos(phi)*rx*.8,yy=y+Math.sin(phi)*ry*.76;
      if(limiteVisualJardim(campo,xx,yy)<.25)continue;
      const h=baseSolidaJardim(campo,xx,yy)-.045;
      pecas.push({forma:k%2?"cristal":"copa",x:xx,y:yy,base:h,w:.16+a(inicio+k)*.19,d:.22,
        h:.13+a(inicio+15+k)*.18,cor:tons[(k+3)%tons.length],inclinar:(k%3-1)*.40,giro:phi});
    }
  }
  for(const [i,y0] of [-1.83,19.83].entries()){
    const tipo=familias[(offset+i)%3],rx=tipo==="torres-do-assobio"?2.65:3.25,ry=1.44;
    const n=44727+i*293, lado=i===0?1:-1;
    let y=y0+(a(n)-.5)*.16;
    const xs=[6.1,9.65,13.6,17.8,22.1],j=Math.floor(a(n+2)*xs.length);
    const ordem=xs.slice(j).concat(xs.slice(0,j)).map(x=>x+(a(n+3)-.5)*.64);
    const cabe=(x:number)=>[-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
      (lado===1?y+v*ry<0:y+v*ry>18)&&limiteVisualJardim(campo,x+u*rx,y+v*ry)>.24));
    let x=ordem.find(cabe);
    if(x===undefined){y-=lado*.83;x=ordem.find(cabe);}
    if(x===undefined)continue;
    const cx=x,cy=y;
    bases.push({tipo,x:cx,y:cy,rx,ry});
    const h=(u:number,v:number)=>baseSolidaJardim(campo,cx+u,cy+v);
    const ref=h(0,0);
    const tri=(p:E,q:E,r:E,cor:string)=>faces.push({p:[p,q,r],cor});
    function fiadas(aneis:E[][],semente:number){
      for(let j=0;j<aneis.length-1;j++){
        const fundo=aneis[j],cima=aneis[j+1];
        for(let k=0;k<fundo.length;k++){
          const m=(k+1)%fundo.length;
          const cor=aneis.length===23
            ?tons[(k+3+(j%7===0?1:0))%tons.length]
            :tons[(j+Math.floor(a(semente+j*19+k)*2))%tons.length];
          tri(fundo[k],cima[k],fundo[m],cor);tri(cima[k],cima[m],fundo[m],cor);
        }
      }
      const topo=aneis.at(-1)!;
      for(let k=1;k<topo.length-1;k++)tri(topo[0],topo[k],topo[k+1],"#dfd4c6");
    }
    function pilha(u:number,v:number,w:number,d:number,H:number,inclinacao:number,m:number){
      const aneis:E[][]=[];
      for(let j=0;j<8;j++){
        const f=j/7;
        const altura=H*f, escala=1-.43*f+a(m+j*17)*.16;
        const anel:E[]=[];
        for(let k=0;k<9;k++){
          const angulo=k*TAU/9,r=.86+a(m+103+k*13)*.25;
          const xx=u+Math.cos(angulo)*w*r*escala+inclinacao*f,yy=v+Math.sin(angulo)*d*r*escala;
          const z=j===0?h(xx,yy)-.112:ref+altura+(a(m+32+k)-.5)*(.14+.16*f);
          anel.push([cx+xx,cy+yy,z]);
        }
        aneis.push(anel);
      }
      fiadas(aneis,m);
      tanque(cx+u,cy+v,w*.93,d*.94,m+500);
    }
    if(tipo==="arco-de-erosao"){
      const vao=1.76+a(n+50)*.30, altura=1.18+a(n+52)*.31,d=.54+a(n+51)*.11;
      for(const s of [-1,1])pilha(s*vao,.08,.68,d+.13,.96,-s*.13,n+211+s*53);
      const aneis:E[][]=[];
      for(let j=0;j<=22;j++){
        const t=j*Math.PI/22,u=Math.cos(t)*vao,z=ref+.60+Math.sin(t)*altura;
        const raio=.68-.17*Math.sin(t)+.22*Math.cos(t)+.20*(a(n+81+j)-.4);
        const anel:E[]=[];
        for(let k=0;k<8;k++){
          const ang=k*TAU/8,rr=raio*(.91+.18*a(n+130+k));
          anel.push([cx+u+Math.cos(t)*Math.cos(ang)*rr,cy+Math.sin(ang)*d+.12*Math.sin(2*t),z+Math.sin(t)*Math.cos(ang)*rr+.065*Math.cos(t*4+k*.7)]);
        }
        aneis.push(anel);
      }
      // Longarinas minerais alongam o raio: o centro continua realmente vazado.
      fiadas(aneis,n+788);
    }else if(tipo==="torres-do-assobio"){
      for(let j=0;j<4;j++){
        const u=(j-1.5)*1.25,v=(a(n+37+j)-.5)*.58;
        const H=(j%3===0?1.47:.75)+a(n+45+j)*.66;
        pilha(u,v,.38+a(n+76+j)*.15,.39,H,(a(n+71+j)-.5)*.59,n+83+j*31);
      }
    }else{
      const giro=.46+(a(n+52)-.5)*.47;
      for(let j=0;j<9;j++){
        if((j===2||j===6)&&a(n+j)<.72)continue;
        const t=j*Math.PI/8, u=Math.cos(t)*2.36,v=lado*(.28-Math.sin(t)*.98);
        const altura=.25+Math.sin(t)*1.14+a(n+55+j)*.33;
        pilha(u,v,.42+.14*a(n+72+j),.40,altura,giro*Math.cos(t),n+j*31);
      }
    }
  }
  return {bases,faces,pecas};
}

export function crostasSal(campo:CampoPartidaWilddraw){
  const a=campo.acaso, saida:{p:E;raio:number;giro:number;cor:string}[]=[];
  // Patches guiados pelo leito, não uma grade salpicada regular.
  for(let i=0;i<360;i++){
    const j=Math.floor(i/36),n=52061+i*13,k=52198+j*39;
    const px=2.2+23.8*a(k),py=2.1+13.5*a(k+1),rota=a(n)*TAU,r=Math.sqrt(a(n+1))*(1.67+1.84*a(k+2));
    const x=px+Math.cos(rota)*r,y=py+Math.sin(rota)*r*.53;
    const area=.19+a(n+6)*.43,cl=campo.classe(x,y),piso=campo.solo(x,y,area+.20);
    if(piso===undefined||cl==="ponte"||limiteVisualJardim(campo,x,y)<area+.13||
      saida.some(s=>Math.hypot(x-s.p[0],y-s.p[1])<(area+s.raio)*.77))continue;
    saida.push({p:[x,y,piso],raio:area,giro:a(n+2)*TAU,cor:tons[3+Math.floor(a(n+8)*3)]});
  }
  return saida;
}
