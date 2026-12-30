import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

export interface LajeDoJardim {
  x: number; y: number; h: number; a: number; b: number; c: number; g: number; cor: string;
}

const pedra = ["#a69779", "#927f67", "#b6a68a", "#827861", "#a3947c", "#938973", "#777454"];
const musgo = ["#70724c", "#777c51", "#858459", "#88805c"];

export function desgasteDeTrilhaJardim(campo: CampoPartidaWilddraw, x: number, y: number) {
  if (x < .2 || x > 27.8 || y < .2 || y > 17.8) return 0;
  let desgaste = 0;
  for (const [dx, dy, peso] of [[0,0,.38],[.36,0,.155],[-.36,0,.155],[0,.36,.155],[0,-.36,.155]]) {
    if (campo.classe(x+dx,y+dy) === "trilha") desgaste += peso;
  }
  return desgaste;
}

function assento(campo: CampoPartidaWilddraw, x: number, y: number, a: number, b: number, g: number) {
  const cos=Math.cos(g), sin=Math.sin(g);
  const pontos = [[0,0],[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]];
  const alturas=pontos.map(([dx,dy])=>campo.solo(x+dx*cos+dy*sin,y-dx*sin+dy*cos));
  if (alturas.some(h=>h===undefined)) return undefined;
  return Math.min(...alturas as number[]);
}

export function lajesGastasJardim(campo: CampoPartidaWilddraw) {
  const lajes: LajeDoJardim[] = [];
  const r = campo.acaso;
  let i=0;
  // A trama alternada só define candidatos. O desgaste, a direção e a quebra
  // deixam trechos de pedra e de terra seguindo o caminho de cada semente.
  for(let y=1.08;y<17;y+=.52)for(let x=1;x<27;x+=.63){
    const n=51100+i++*21, cy=y+(r(n)-.5)*.3, cx=x+(r(n+1)-.5)*.39+.22*(Math.floor(y/.52)%2);
    if(campo.classe(cx,cy)!=="trilha")continue;
    const desgaste=desgasteDeTrilhaJardim(campo,cx,cy);
    const remendo=.5+.32*Math.sin(cx*1.01+cy*.49)*Math.cos(cy*.88+cx*.62)+.18*Math.cos(cy*1.54+cx*.85);
    if(r(n+2)>(.38+.58*remendo)*desgaste)continue;
    const a=.22+.43*r(n+3), b=.20+.31*r(n+4), g=(r(n+5)-.5)*.93;
    const base=assento(campo,cx,cy,a,b,g);
    if(base===undefined)continue;
    const c=.037+.043*r(n+6), pinta=r(n+7)<.14?musgo:pedra;
    lajes.push({x:cx,y:cy,h:base+c*.26,a,b,c,g,cor:pinta[Math.floor(r(n+8)*pinta.length)]});
  }
  return lajes;
}

export function calcadaDasPontesJardim(campo: CampoPartidaWilddraw) {
  if (campo.aberto) return [];
  const blocos: LajeDoJardim[]=[];
  for (const [ponte, t] of campo.pontes.entries()) {
    const meio=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
    const raio=campo.margem+.38;
    const colunas=Math.ceil(raio*2/.62), passo=raio*2/colunas;
    for(let linha=0;linha<6;linha++)for(let j=0;j<colunas;j++){
      const n=57011+ponte*811+linha*103+j*13, r=campo.acaso;
      const longitudinal=t-1.51+linha*.604;
      const transversal=meio-raio+(j+.5)*passo+(linha%2===0?.06:-.06);
      const [x,y]=campo.horizontal?[longitudinal,transversal]:[transversal,longitudinal];
      const g=campo.horizontal?Math.PI/2:0, a=passo*(.94+.045*r(n)), b=.57+.021*r(n+1);
      const apoio=assento(campo,x,y,a,b,g);
      if(apoio===undefined)continue;
      const c=.103+.016*r(n+2);
      blocos.push({x,y,h:apoio+c*.31,a,b,c,g,cor:pedra[Math.floor(r(n+3)*pedra.length)]});
    }
  }
  return blocos;
}
