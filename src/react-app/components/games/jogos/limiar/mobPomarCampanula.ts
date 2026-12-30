import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function campanulaDaBruma(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:campanula:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[-.161,1.107,-.18]),m=bancadaMob(c),h=artic(c,"flor",[-.112,1.263,-.087]),mh=bancadaMob(h),mn=bancadaMob(artic(h,"nucleo",[-.106,1.358,.548]));

  const ramo="#48745a", veia="#9a9860", cinza="#788c65";
  m.galho(ramo,[[.123,.398,-.20,.035],[-.052,.568,-.321,.055],[-.218,.78,-.209,.085],[-.161,1.107,-.18,.134],[-.112,1.263,-.087,.118]],11);
  const mesh=new T.BufferGeometry(),v:number[]=[],rgb:number[]=[],ix:number[]=[];
  const n=60,len=20, int=new T.Color("#665c88"), borda=new T.Color("#c4b7d7"), miolo=new T.Color("#806aa2");
  const r=(t:number)=>.145+.445*Math.sin(t*Math.PI/2)**2.05;
  function sobre(a:number,t:number){
    const f=r(t)*(1+.116*Math.cos(5*a+.15)*t*t+.031*Math.cos(10*a)*t**3);
    return [-.106+Math.cos(a)*f,1.26+.22*t+Math.sin(a)*f,.003+t*.86+.102*Math.cos(5*a+.15)*t**4+.031*Math.sin(a)*t] as [number,number,number];
  }
  for(let i=0;i<=len;i++)for(let j=0;j<=n;j++){
    const a=j/n*Math.PI*2,t=i/len; v.push(...sobre(a,t));
    const c=int.clone().lerp(miolo,Math.max(0,Math.cos(a*10))*.46+t*.18).lerp(borda,.82*T.MathUtils.smoothstep(t,.55,1));
    rgb.push(c.r,c.g,c.b);
    if(i<len&&j<n){const k=i*(n+1)+j;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}
  }
  mesh.setAttribute("position",new T.Float32BufferAttribute(v,3));mesh.setAttribute("color",new T.Float32BufferAttribute(rgb,3));mesh.setIndex(ix);mesh.computeVertexNormals();
  const corola=mh.malha(mesh,"#fff");corola.name="pomar:campanula:corola";corola.material.vertexColors=true;corola.material.side=T.DoubleSide;corola.material.roughness=.65;
  mh.ovo("#a685b9",[-.109,1.287,.170],[.167,.174,.125]);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    mh.galho("#d2b9da",[.43,.63,.82,.98].map((t,j)=>{
      const [x,y,z]=sobre(a,t);return [x,y,z+.007,.015-j*.0028];
    }),7).name="pomar:campanula:veia:"+i;
    const sep=[Math.cos(a),Math.sin(a)];
    bancadaMob(artic(h,"sepala:"+i,[-.105,1.269,-.137])).folha(ramo,[-.105,1.269,-.137],[-.105+sep[0]*.214,1.27+sep[1]*.219,.094],[-.105+sep[0]*.329,1.34+sep[1]*.331,.364],.072,veia);
  }
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7, x=Math.cos(a),y=Math.sin(a);
    const ma=bancadaMob(artic(h,"antera:"+i,[-.106+x*.065,1.285+y*.06,.187]));ma.galho("#b598aa",[[-.106+x*.065,1.285+y*.06,.187,.014],[-.106+x*.158,1.39+y*.142,.423,.017],[-.106+x*.225,1.438+y*.195,.607,.013]],7);
    ma.ovo(i%2?"#d8b271":"#f0d092",[-.106+x*.225,1.438+y*.195,.61],[.040,.052,.036],-.31,true);
  }
  mn.gema("#a6cbb6",[-.106,1.358,.548],[.076,.094,.070]);
  bancadaMob(artic(c,"folha:0",[-.155,.79,-.218])).folha(cinza,[-.155,.79,-.218],[-.58,.79,-.31],[-.82,1.008,.002],.145,veia);
  bancadaMob(artic(c,"folha:1",[-.065,.568,-.321])).folha(ramo,[-.065,.568,-.321],[.325,.663,-.453],[.611,.98,-.377],.117,veia);
  bancadaMob(artic(c,"folha:2",[.081,.474,-.235])).folha("#88a477",[.081,.474,-.235],[.262,.468,.01],[.318,.616,.247],.080,veia);
}
