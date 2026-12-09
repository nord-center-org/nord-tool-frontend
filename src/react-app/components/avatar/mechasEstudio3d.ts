import * as T from "three";

export interface Mecha3d {
  pontos:readonly T.Vector3[];
  raio:number;
  cor:T.Color;
  achatamento?:number;
  ponta?:number;
  torcao?:number;
}

export function malhaMechas(mechas:readonly Mecha3d[], segmentos=12, lados=6) {
  const pos:number[]=[], cor:number[]=[], idx:number[]=[];
  for(const m of mechas) {
    const curva=new T.CatmullRomCurve3([...m.pontos]);
    const trajetoria=curva.getSpacedPoints(segmentos);
    const {normals,binormals}=curva.computeFrenetFrames(segmentos,false);
    const base=pos.length/3;
    for(let i=0;i<=segmentos;i++){
      const t=i/segmentos, p=trajetoria[i], n=normals[i], b=binormals[i];
      const taper=T.MathUtils.lerp(1,m.ponta??.06,T.MathUtils.smoothstep(t,.60,1));
      for(let j=0;j<lados;j++){
        const a=j/lados*Math.PI*2;
        const lace=m.torcao?1+.13*Math.cos(a*3-t*m.torcao):1;
        const u=Math.cos(a)*m.raio*taper*lace;
        const v=Math.sin(a)*m.raio*taper*lace*(m.achatamento??1);
        pos.push(p.x+n.x*u+b.x*v,p.y+n.y*u+b.y*v,p.z+n.z*u+b.z*v);
        const shade=.86+.14*Math.cos(a)+.12*Math.sin(t*6+i*.38);
        cor.push(m.cor.r*shade,m.cor.g*shade,m.cor.b*shade);
        if(i<segmentos){
          const q=base+i*lados+j, r=base+i*lados+(j+1)%lados;
          idx.push(q,r,q+lados,r,r+lados,q+lados);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("color",new T.Float32BufferAttribute(cor,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

const ruido=(i:number)=>{const n=Math.sin(i*127.1+56.3)*43758.5453123;return n-Math.floor(n);};
export function criarComprimento(corte:string, base:T.Color, detalhe:boolean) {
  const dread=corte==="dreads", tranca=corte==="trancas", cacho=corte==="cachosLongos";
  const chanel=corte==="chanel", ondulado=corte==="ondasLongas", comprido=corte==="longo"||corte==="longoLiso"||ondulado;
  const dupla=corte==="mariaChiquinha", alto=corte==="coqueAlto", preso=corte==="rabo"||corte==="coque"||alto||dupla;
  const out:Mecha3d[]=[];
  if(!preso&&!dread&&!tranca&&!cacho&&!chanel&&!comprido)return out;
  const qtd=preso?24:tranca?30:dread?42:detalhe?70:40;
  for(let i=0;i<qtd;i++){
    const rand=ruido(i+17), rand2=ruido(i+37);
    const cor=base.clone().multiplyScalar(.73+rand*.5);
    const t=i/(qtd-1), arm=Math.PI*(.43+t*1.14), dx=Math.sin(arm), dz=Math.cos(arm);
    const ondas=(a:number)=>Math.sin(i*1.4+a);
    const pts:T.Vector3[]=[];
    if(alto){
      // Coque no alto da cabeça: cresce para cima, não para trás.
      for(let j=0;j<=12;j++){
        const u=j/12, az=i*2.39996+u*Math.PI*(.64+rand*.3);
        const perfil=.013+.021*Math.sin(u*Math.PI*.82);
        pts.push(new T.Vector3(.004+Math.sin(az)*perfil,.112+.052*u+.004*ondas(u*5),-.034+Math.cos(az)*perfil));
      }
    }else if(corte==="coque"){
      for(let j=0;j<=12;j++){
        const u=j/12, az=i*2.39996+u*Math.PI*(.64+rand*.3);
        const perfil=.012+.020*Math.sin(u*Math.PI*.82);
        pts.push(new T.Vector3(.008+Math.sin(az)*perfil,.088+Math.cos(az)*perfil,-.151+.078*(1-u)+.005*ondas(u*5)));
      }
    }else if(dupla){
      const lado=i%2===0?-1:1;
      for(let j=0;j<=8;j++){
        const u=j/8;
        pts.push(new T.Vector3(lado*(.066+.063*Math.sin(u*Math.PI*.66))+.010*ondas(u*5),
          .024-u*(.224+.039*rand),
          -.056+.097*u+.019*ondas(u*7)));
      }
    }else if(corte==="rabo"){
      for(let j=0;j<=9;j++){
        const u=j/9, f=Math.sin(i*2.39996), k=Math.cos(i*2.39996);
        pts.push(new T.Vector3(.009+f*(.009+.030*Math.sin(u*Math.PI))+.018*u*u,
          .043-u*(.208+rand*.067),
          -.097-(.068+.029*k)*Math.sin(u*Math.PI*.75)+.008*ondas(u*12)*u));
      }
    }else {
      for(let j=0;j<=10;j++){
        const u=j/10;
        const comp=chanel?.147+.047*Math.abs(dx):tranca?.227+.071*rand:dread?.177+.082*rand:.251+.072*rand;
        const estilo=ondulado?.017*Math.sin(10*u+i*.5)*u:cacho?.014*Math.sin(19*u+i*.83):dread?.008*ondas(u*9):tranca?.010*ondas(u*7):.007*ondas(7*u);
        const abertura=.071+.021*Math.sin(u*Math.PI*.76)+rand2*.018;
        const x=dx*abertura+estilo*u;
        const z=-.007+dz*(.088+.018*Math.sin(Math.PI*u)+rand2*.018)+.031*u*Math.abs(dx)+(cacho? .010*Math.cos(19*u+i*.83)*u:0);
        const y=.054+.020*rand-u*comp;
        pts.push(new T.Vector3(x,y,z));
      }
    }
    out.push({pontos:pts,cor,raio:preso?.008:dread?.008+.005*rand:tranca?.0068:cacho?.007+.005*rand:.006+.004*rand,
      achatamento:preso?1:comprido?.68:.88,ponta:dread?.34:tranca?.37:cacho?.17:.11,torcao:tranca?53:dread?14:0});
  }
  return out;
}
