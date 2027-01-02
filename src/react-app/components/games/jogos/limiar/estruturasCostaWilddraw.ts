import * as T from "three";
import { type ornamentosCosta, type PontoCosta } from "./ornamentosCostaWilddraw";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";

export function montarEstruturasCosta(vigas:ReturnType<typeof ornamentosCosta>["vigas"]){
  const geom=new T.BoxGeometry(1,1,1,1,1,4);
  const pos=geom.getAttribute("position");
  // Bordas ligeiramente gastas e faces mais claras no topo. Um lote para toda a madeira.
  const tons=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const curva=Math.sin(pos.getZ(i)*7+pos.getX(i)*3);
    pos.setX(i,pos.getX(i)*(.91+.09*curva));
    const topo=pos.getY(i)>0?.98:.77;
    tons.set([topo,topo*.97,topo*.93],i*3);
  }
  geom.setAttribute("color",new T.BufferAttribute(tons,3));geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({roughness:.93,vertexColors:true});
  const m=new T.InstancedMesh(geom,mat,vigas.length),obj=new T.Object3D(),cor=new T.Color();
  const dir=new T.Vector3(),z=new T.Vector3(0,0,1);
  const ponto=([x,y,h]:PontoCosta)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
  vigas.forEach(({de,ate,largura,espessura,cor:madeira},i)=>{
    const a=ponto(de),b=ponto(ate);
    dir.subVectors(b,a);
    const comprimento=dir.length();
    obj.position.copy(a).add(b).multiplyScalar(.5);
    obj.quaternion.setFromUnitVectors(z,dir.normalize());
    obj.scale.set(largura,espessura,comprimento+.028);
    obj.updateMatrix();
    m.setMatrixAt(i,obj.matrix);m.setColorAt(i,cor.set(madeira));
  });
  m.name="madeiramento-procedural-da-costa";m.computeBoundingSphere();return m;
}
