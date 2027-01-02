import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import { type estruturasDasFalesias, pisoDasFalesias } from "./ornamentosCobreWilddraw";

export function montarCobreDasFalesias(c:CampoPartidaWilddraw,barras:ReturnType<typeof estruturasDasFalesias>["barras"]){
  const grupo=new T.Group();grupo.name="maquinas-das-falesias";
  const pos=(x:number,y:number,h:number)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
  const obj=new T.Object3D(),q=new T.Vector3(),up=new T.Vector3(0,1,0),cor=new T.Color();
  for(const tipo of ["viga","cabo","tambor","chapa"] as const){
    const peças=barras.filter(b=>b.tipo===tipo);
    if(!peças.length)continue;
    const geom=tipo==="tambor"?new T.CylinderGeometry(.48,.48,1,12):
      tipo==="cabo"?new T.CylinderGeometry(.5,.5,1,6):new T.BoxGeometry(1,1,1,1,3,1);
    const pontos=geom.getAttribute("position"),ton=new Float32Array(pontos.count*3);
    for(let i=0;i<pontos.count;i++){
      const h=pontos.getY(i),x=pontos.getX(i),z=pontos.getZ(i),f=.92+.074*Math.sin(h*23+x*9+z*5);
      if(tipo==="viga")pontos.setXYZ(i,x*(.93+.07*Math.cos(h*6+z*2)),h,z*(.96+.04*Math.sin(h*8+x)));
      ton.set([f,f*.98,f*.94],i*3);
    }
    geom.setAttribute("color",new T.BufferAttribute(ton,3));geom.computeVertexNormals();
    const lote=new T.InstancedMesh(geom,new T.MeshStandardMaterial({vertexColors:true,
      roughness:tipo==="viga"?.92:.71,metalness:tipo==="tambor"?.48:.08}),peças.length);
    peças.forEach(({a,b,w,d,cor:tom},i)=>{
      const p=pos(...a),fim=pos(...b),l=q.subVectors(fim,p).length();
      obj.position.copy(p).addScaledVector(q,.5);
      obj.quaternion.setFromUnitVectors(up,q.normalize());
      obj.scale.set(w/X.escala,l,d/X.escala);
      obj.updateMatrix();lote.setMatrixAt(i,obj.matrix);lote.setColorAt(i,cor.set(tom));
    });
    lote.computeBoundingSphere();grupo.add(lote);
  }
  const piso=pisoDasFalesias(c),p:number[]=[],cores:number[]=[];
  const vert=(v:T.Vector3)=>{p.push(v.x,v.y,v.z);cores.push(cor.r,cor.g,cor.b);};
  for(const {x,y,w,d,cor:tom} of piso.itens){
    const cantos=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>{
      const a=x+u*w*.477,b=y+v*d*.477;
      return pos(a,b,c.altura(a,b)+.082);
    });
    cor.set(tom);
    const [a,b,f,e]=cantos;
    vert(a);vert(b);vert(f);vert(a);vert(f);vert(e);
    cor.multiplyScalar(.66);
    for(let i=0;i<4;i++){
      const u=cantos[i],v=cantos[(i+1)%4],uf=u.clone(),vf=v.clone();
      uf.y-=.15;vf.y-=.15;
      vert(u);vert(v);vert(vf);vert(u);vert(vf);vert(uf);
    }
  }
  if(p.length){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();
    grupo.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9})));
  }
  if(piso.pedacos.length){
    const geo=new T.CylinderGeometry(.43,.5,1,6);
    const lote=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.68,metalness:.37}),piso.pedacos.length);
    piso.pedacos.forEach(({x,y,h,w,d,cor:tom,giro},j)=>{
      obj.position.copy(pos(x,y,h));obj.rotation.set(0,giro,0);obj.scale.set(w/X.escala,.053,d/X.escala);
      obj.updateMatrix();lote.setMatrixAt(j,obj.matrix);lote.setColorAt(j,cor.set(tom));
    });
    lote.computeBoundingSphere();grupo.add(lote);
  }

  return grupo;
}
