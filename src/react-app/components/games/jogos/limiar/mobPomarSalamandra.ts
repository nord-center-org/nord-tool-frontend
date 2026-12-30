import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function tritaoDaAcequia(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:tritao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.23,.08]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.293,.619]),mh=bancadaMob(h);

  type V=[number,number,number];
  type No=[number,number,number,number,number];
  const pontos:No[]=[[0,.29,.64,.189,.126],[0,.27,.38,.186,.116],[-.045,.23,.08,.205,.127],[-.094,.188,-.28,.171,.10],[-.208,.145,-.58,.1,.066],[-.455,.167,-.73,.062,.042],[-.672,.205,-.66,.035,.027],[-.815,.267,-.56,.004,.012]];
  const g=new T.BufferGeometry(),p:number[]=[],rgb:number[]=[],tris:number[]=[];
  const curva=new T.CatmullRomCurve3(pontos.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const l=38,n=18,petroleo=new T.Color("#2f6262"),musgo=new T.Color("#607b58"),areia=new T.Color("#c3a383");
  function pontosDaPele(t:number,a:number):V {
    const f=t*(pontos.length-1), k=Math.floor(f),prox=pontos[Math.min(k+1,pontos.length-1)];
    const c=curva.getPoint(t), d=curva.getTangent(t), normal=new T.Vector3(d.z,0,-d.x).normalize();
    c.addScaledVector(normal,Math.cos(a)*T.MathUtils.lerp(pontos[k][3],prox[3],f-k));c.y+=Math.sin(a)*T.MathUtils.lerp(pontos[k][4],prox[4],f-k);
    return [c.x,c.y,c.z];
  }
  for(let i=0;i<=l;i++)for(let j=0;j<=n;j++){
    const t=i/l,a=j/n*Math.PI*2,alto=Math.sin(a);
    const ond=1-6*Math.abs(alto-(.48+.22*Math.sin(45*t+2*a)));
    const c=petroleo.clone().lerp(musgo,Math.max(0,ond)*.76).lerp(areia,T.MathUtils.smoothstep(-alto,.20,1)*.79);
    p.push(...pontosDaPele(t,a));rgb.push(c.r,c.g,c.b);
    if(i<l&&j<n){const k=i*(n+1)+j;tris.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
  g.setIndex(tris);g.computeVertexNormals();
  const pele=m.malha(g,"#fff");pele.name="pomar:tritao:pele";pele.material.vertexColors=true;pele.material.side=T.DoubleSide;pele.material.roughness=.43;
  mh.ovo("#3d6b62",[0,.293,.619],[.218,.145,.184]);
  mh.ovo("#71937b",[0,.258,.729],[.162,.062,.105]);
  mh.galho("#45584b",[[-.14,.271,.732,.012],[-.089,.251,.786,.010],[0,.245,.813,.010],[.089,.251,.786,.010],[.14,.271,.732,.012]],8);
  for(const s of [-1,1]){
    mh.olho(s*.139,.379,.697,.042,"#eab66b");
    for(let i=0;i<3;i++){
      const y=.30+i*.032;
      bancadaMob(artic(h,"branquia:"+s+":"+i,[s*.183,y,.524])).galho(i%2?"#b57c70":"#996c72",[[s*.183,y,.524,.024],[s*(.256+i*.032),y+.021,.426,.019],[s*(.289+i*.04),y+.048,.382-.037*i,.011]],7);
    }
    for(let i=0;i<2;i++){
      const z=.32-i*.54,x=s*(.365+i*.022)-i*.096;
      const mp=bancadaMob(artic(c,"pata:"+s+":"+i,[s*.12-i*.07,.23,z]));mp.galho("#638e72",[[s*.12-i*.07,.23,z,.061],[x,.142,z-.099,.054],[x+s*.049,.044,z+.023,.034]],9);
      for(let j=-1;j<=1;j++)mp.galho("#779d83",[[x+s*.038,.048,z+.02,.021],[x+s*(.071+j*.028),.026,z+.112+.028*j,.014],[x+s*(.09+j*.041),.012,z+.147+.04*j,.010]],6);
    }
  }
  const ponto=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<15;i++){
    const a=(i%2===0?.66:2.31)+.25*Math.cos(i*2.41),t=.098+i*.036;
    const v=pontosDaPele(t,a);v[1]+=.002;
    const pinga=m.malha(ponto,i%3?"#cbb475":"#82b3a2",v);pinga.name="pomar:tritao:pinta:"+i;pinga.scale.set(.018,.013,.020-(i*.00061));
  }
}
