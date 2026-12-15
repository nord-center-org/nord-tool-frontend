import type { JogadaDomino, PecaDomino } from "@/react-app/utils/games/domino";

export interface Retangulo { x:number; y:number; w:number; h:number }
export interface PecaVisual extends Retangulo { id:string; a:number; b:number; sel?:boolean; salto?:number }

export const PONTOS_DOMINO: ReadonlyArray<ReadonlyArray<readonly [number,number]>> = [
  [], [[0,0]], [[-1,-1],[1,1]], [[-1,-1],[0,0],[1,1]],
  [[-1,-1],[1,-1],[-1,1],[1,1]], [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
  [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],
];

/** O motor guarda o histórico em ordem cronológica; a mesa mostra a cadeia real ponta a ponta. */
export function cadeiaDomino(jogadas:readonly JogadaDomino[], mesa:readonly PecaDomino[]): PecaDomino[] {
  if(jogadas.length!==mesa.length) return [...mesa];
  const trilha:PecaDomino[]=[];
  jogadas.forEach((j,i)=>{
    const p=j.peca;
    const v=i===0||j.invertida?p:{...p,a:p.b,b:p.a};
    if(i>0&&j.ponta==="esquerda")trilha.unshift(v);else trilha.push(v);
  });
  return trilha;
}

/** Ajusta largura e número de filas à área existente. Só a cadeia serpenteia. */
export function arranjarDomino(pecas:readonly PecaDomino[],r:Retangulo,limite:number,serpente:boolean):PecaVisual[] {
  if(!pecas.length||r.w<1||r.h<1)return [];
  const gap=serpente?4:6;
  let col=1,escala=0;
  for(let c=1;c<=pecas.length;c++){
    const l=Math.ceil(pecas.length/c);
    const ww=Math.min(limite,(r.w-(c-1)*gap)/c,2*(r.h-(l-1)*gap)/l);
    if(ww>0&&ww>=escala){escala=ww;col=c;}
  }
  const h=escala/2,linhas=Math.ceil(pecas.length/col),yh=(h*linhas+(linhas-1)*gap);
  return pecas.map((p,i)=>{
    const fila=Math.floor(i/col),quantas=Math.min(col,pecas.length-fila*col);
    const reverso=serpente&&fila%2===1;
    // Mantém o eixo da curva alinhado mesmo quando a última fileira não enche.
    const boxL=serpente?col:quantas,usar=reverso?boxL-1-i%col:i%col;
    return {id:p.id,a:reverso?p.b:p.a,b:reverso?p.a:p.b,x:r.x+(r.w-boxL*escala-(boxL-1)*gap)/2+usar*(escala+gap),
      y:r.y+(r.h-yh)/2+fila*(h+gap),w:escala,h};
  });
}

export function desenharPontosDomino(ctx:CanvasRenderingContext2D,p:PecaVisual){
  for(let lado=0;lado<2;lado++){
    const valor=lado===0?p.a:p.b,cx=p.x+p.w*(lado===0?.25:.75),cy=p.y+p.h/2;
    for(const [x,y] of PONTOS_DOMINO[valor]??[]){
      ctx.beginPath();ctx.arc(cx+x*p.h*.21,cy+y*p.h*.21,Math.max(.63,p.h*.066),0,Math.PI*2);ctx.fill();
    }
  }
}
