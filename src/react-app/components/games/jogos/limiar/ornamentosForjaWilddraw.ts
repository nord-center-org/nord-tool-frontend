import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

const formas=["caldeira-tripla","estacao-dos-foles","comporta-basculante"] as const;
const xs=[6,9.8,13.8,17.8,22];
export function estruturasDaForja(campo:CampoPartidaWilddraw){
  const a=campo.acaso;
  return [-1,1].flatMap((lado,i)=>{
    const n=57113+i*333, tipo=formas[(Math.floor(a(57112)*3)+i)%3];
    const rx=tipo==="estacao-dos-foles"?2.63:3.35, ry=1.53;
    const j=Math.floor(a(n)*xs.length),delta=(a(n+3)-.5)*.88;
    for(const dist of [1.57,2.62]){
      const y=(i===0?0:18)+lado*dist;
      for(const x0 of xs.slice(j).concat(xs.slice(0,j))){
        const x=x0+delta;
        const amostras=Array.from({length:25},(_,k)=>{
          const xx=x+rx*(k%5/2-1),yy=y+ry*(Math.floor(k/5)/2-1);
          return {x:xx,y:yy,h:baseSolidaJardim(campo,xx,yy)};
        });
        if(amostras.some(p=>(p.y>=0&&p.y<=18)||limiteVisualJardim(campo,p.x,p.y)<.25))continue;
        return [{tipo,x,y,rx,ry,frente:-lado,amostras,
          fundo:Math.min(...amostras.map(p=>p.h))-.19, piso:Math.max(...amostras.map(p=>p.h))+.10,
          escala:.86+.23*a(n+29), variante:a(n+30)}];
      }
    }
    return [];
  });
}

export function placasDaForja(campo:CampoPartidaWilddraw){
  const placas:{x:number;y:number;base:number;giro:number;tipo:"grelha"|"valvula"}[]=[];
  for(let i=0;i<175&&placas.length<16;i++){
    const n=57631+i*11,x=2+24*campo.acaso(n),y=1.2+15.6*campo.acaso(n+1),r=.58;
    const h=campo.solo(x,y,r);
    if(h===undefined||campo.classe(x,y)!=="trilha"||
      limiteVisualJardim(campo,x,y)<r+.22||placas.some(p=>Math.hypot(p.x-x,p.y-y)<2.05))continue;
    const cotas=[h,campo.altura(x-r,y-r),campo.altura(x+r,y+r),campo.altura(x-r,y+r),campo.altura(x+r,y-r)];
    if(Math.max(...cotas)-Math.min(...cotas)>.08)continue;
    placas.push({x,y,base:Math.min(...cotas),giro:Math.floor(campo.acaso(n+2)*4)*Math.PI/2,tipo:i%3===0?"valvula":"grelha"});
  }
  return placas;
}

export function passarelasDaForja(campo:CampoPartidaWilddraw){
  if(campo.aberto)return [];
  const pecas:{x:number;y:number;h:number;w:number;d:number;tipo:number}[]=[];
  for(const t of campo.pontes){
    const ponto=(u:number,v:number)=>{
      const s=t+u,k=campo.horizontal?-campo.secao(s,0).banda:-campo.secao(0,s).banda;
      return campo.horizontal?{x:s,y:k+v}:{x:k+v,y:s};
    };
    const n=Math.ceil((campo.margem+.22)/.29);
    for(let j=-n;j<=n;j++)for(let k=-2;k<=2;k++){
      const p=ponto(k*.70,j*.29),bordas=[-.352,0,.352].flatMap(du=>[-.147,.147].map(dv=>ponto(k*.70+du,j*.29+dv)));
      const h=Math.min(campo.altura(p.x,p.y),...bordas.map(b=>campo.altura(b.x,b.y)));
      pecas.push({...p,h,w:campo.horizontal?.71:.302,d:campo.horizontal?.302:.71,tipo:k===-2||k===2?2:Math.abs(j+k)%2});
    }
  }
  return pecas;
}
