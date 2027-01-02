import * as T from "three";

/** Geometria original, em unidades de carta. Sem símbolos/aparência de baralho externo. */
export function formaCartaTruco() {
  const s=new T.Shape(),a=.48,b=.48,r=.078;
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
  s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);s.closePath();
  return s;
}

function uvPlano(g:T.BufferGeometry,raio=.5) {
  const p=g.getAttribute("position"),uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/(2*raio)+.5;uv[2*i+1]=p.getY(i)/(2*raio)+.5;}
  g.setAttribute("uv",new T.BufferAttribute(uv,2));g.computeBoundingBox();return g;
}

/** Corpo único laminado; a frente é uma superfície fina, não um segundo bloco. */
export function geometriasCartaTruco() {
  const forma=formaCartaTruco();
  return {
    corpo: new T.ExtrudeGeometry(forma,{depth:.30,bevelThickness:.045,bevelSize:.018,bevelEnabled:true,bevelSegments:3,curveSegments:6,steps:1}),
    face: uvPlano(new T.ShapeGeometry(forma,6)),
  };
}

/** Madeira em perfil torneado contínuo; o feltro repousa sobre a borda, sem disco flutuante. */
export function geometriaMesaTruco() {
  const perfil=[new T.Vector2(0,-3),new T.Vector2(.91,-3),new T.Vector2(.975,-2.5),
    new T.Vector2(1,-1.2),new T.Vector2(1,.6),new T.Vector2(.99,1.6),
    new T.Vector2(.959,2.4),new T.Vector2(.91,2.5),new T.Vector2(0,2.5)];
  return uvPlano(new T.LatheGeometry(perfil,84).rotateX(Math.PI/2),1);
}

export const LADO_PAPEL_TRUCO=64;
/** Fibra de celulose discreta, gerada do zero: densidade igual para frente e verso. */
export function graoPapelTruco() {
  const lado=LADO_PAPEL_TRUCO,dados=new Uint8Array(lado*lado*4);
  for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){
    const h=(Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>0;
    const n=(Math.imul(h^(h>>>13),1274126177)>>>0)%19;
    const fibra=(((x+2*y)%11===0)||((3*x+y)%17===0))?6:0;
    const v=234+n-fibra,k=4*(y*lado+x);
    dados[k]=dados[k+1]=dados[k+2]=v;dados[k+3]=255;
  }
  return dados;
}

export function texturaPapelTruco() {
  const t=new T.DataTexture(graoPapelTruco(),LADO_PAPEL_TRUCO,LADO_PAPEL_TRUCO,T.RGBAFormat);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}

/** Composição gráfica impressa, independente das regras e da posição de jogo. */
export function pontosCartaTruco(valor:string): readonly (readonly [number,number])[] {
  const col=(ys:readonly number[])=>ys.flatMap(y=>[[-.19,y],[.19,y]] as const);
  switch(valor){
    case "2":return [[0,-.19],[0,.19]];
    case "3":return [[0,-.23],[0,0],[0,.23]];
    case "4":return col([-.20,.20]);
    case "5":return [...col([-.20,.20]),[0,0]];
    case "6":return col([-.23,0,.23]);
    case "7":return [...col([-.23,0,.23]),[0,-.115]];
    default:return [[0,0]];
  }
}
