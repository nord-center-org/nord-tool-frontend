import * as T from "three";
type V=[number,number,number];
type Estria=[number,number,number,number];
const vec=(p:V)=>new T.Vector3(...p);
export function bancadaMob(g:T.Group){
  const mats=new Map<string,T.MeshStandardMaterial>();
  function mat(c:string,luz=false){
    const k=c+String(luz);let m=mats.get(k);
    if(!m){m=new T.MeshStandardMaterial({color:c,roughness:luz?.35:.78,emissive:luz?c:"#000000",emissiveIntensity:luz?.8:0,side:T.DoubleSide,vertexColors:!luz});mats.set(k,m);}
    return m;
  }
  function relevo(geo:T.BufferGeometry){
    if(geo.getAttribute("color"))return;
    const p=geo.getAttribute("position"),cores:number[]=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=.89+.065*Math.sin(x*8+y*13+z*9)+.044*Math.cos(x*27+y*18-z*23);
      cores.push(a,a,a*.988);
    }
    geo.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  }
  function malha(geo:T.BufferGeometry,c:string,p:V=[0,0,0],luz=false){
    if(!luz)relevo(geo);
    const o=new T.Mesh(geo,mat(c,luz));o.position.set(...p);g.add(o);return o;
  }
  const organico=new T.SphereGeometry(1,16,12), pedra=new T.DodecahedronGeometry(1,0), cristal=new T.IcosahedronGeometry(1,0);
  function ovo(c:string,p:V,s:V,rx=0,luz=false){
    const m=malha(organico,c,p,luz);m.scale.set(...s);m.rotation.x=rx;return m;
  }
  function rocha(c:string,p:V,s:V,r=0){
    const m=malha(pedra,c,p);m.scale.set(...s);m.rotation.set(r,.2+r,-.11+r*.5);return m;
  }
  function gema(c:string,p:V,s:V){
    const m=malha(cristal,c,p,true);m.scale.set(...s);return m;
  }
  function galho(c:string,p:Estria[],faces=8,luz=false){
    const curva=new T.CatmullRomCurve3(p.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const n=(p.length-1)*4,frames=curva.computeFrenetFrames(n,false),vertices:number[]=[],idx:number[]=[];
    for(let i=0;i<=n;i++){
      const centro=curva.getPointAt(i/n),q=i/n*(p.length-1),k=Math.floor(q),a=p[k][3],b=p[Math.min(k+1,p.length-1)][3];
      const r=T.MathUtils.lerp(a,b,q-k);
      for(let j=0;j<faces;j++){
        const ang=j/faces*Math.PI*2,f=r*(1+Math.sin(j*2.6+i*.23)*.10);
        const v=centro.clone().addScaledVector(frames.normals[i],Math.cos(ang)*f).addScaledVector(frames.binormals[i],Math.sin(ang)*f);
        vertices.push(v.x,v.y,v.z);
        if(i>0){const u=(i-1)*faces+j,w=(i-1)*faces+(j+1)%faces;idx.push(u,w,u+faces,w,w+faces,u+faces);}
      }
    }
    for(let j=1;j<faces-1;j++)idx.push(0,j+1,j,n*faces,n*faces+j,n*faces+j+1);
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(idx);geo.computeVertexNormals();
    return malha(geo,c,[0,0,0],luz);
  }
  function folha(c:string,base:V,meio:V,ponta:V,largura:number,veia:string){
    const a=vec(base),b=vec(meio),d=vec(ponta);
    const plano=d.clone().sub(a).cross(b.clone().sub(a));
    if(plano.lengthSq()<.0001)plano.set(0,0,1);
    plano.normalize();
    const lado=d.clone().sub(a).normalize().cross(plano);
    const p:number[]=[],ix:number[]=[];
    for(let i=0;i<=8;i++){
      const t=i/8,k=Math.sin(Math.PI*t),centro=a.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(d,t*t);
      for(const j of [-1,0,1]){
        const v=centro.clone().addScaledVector(lado,j*largura*k).addScaledVector(plano,j===0?.12*largura*k:0);
        p.push(v.x,v.y,v.z);
      }
      if(i){const o=i*3;ix.push(o-3,o,o+1,o-3,o+1,o-2,o-2,o+1,o+2,o-2,o+2,o-1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();malha(geo,c);
    const m=a.clone().addScaledVector(b,2).add(d).multiplyScalar(.25).addScaledVector(plano,.125*largura);
    galho(veia,[[...base,.009],[m.x,m.y,m.z,.006],[...ponta,.001]],5);
  }
  function olho(x:number,y:number,z:number,r=.045,c="#ffca62"){ovo("#252311",[x,y,z-.025],[r*1.35,r*1.35,r*.7]);ovo(c,[x,y,z],[r,r*.73,r*.39],0,true);ovo("#251d14",[x+r*.09,y,z+r*.34],[r*.24,r*.67,r*.26]);}
  function bolor(x:number,y:number,z:number,r:number){
    galho("#ae8a58",[[x,y,z,r*.23],[x+r*.22,y+r*.8,z,r*.17]],6);
    ovo("#b1693b",[x+r*.22,y+r*.82,z],[r,r*.39,r*.81]);
    ovo("#e6ba68",[x+r*.22,y+r*.78,z],[r*.87,r*.15,r*.73]);
  }
  return {mat,malha,ovo,rocha,gema,galho,folha,olho,bolor};
}
export type BancadaMob=ReturnType<typeof bancadaMob>;
