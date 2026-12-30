import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { galeriasDosEspelhos } from "./ornamentosEspelhosWilddraw";

export function montarGaleriasEspelhos(faces:ReturnType<typeof galeriasDosEspelhos>["faces"]){
  const grupo=new T.Group(),cor=new T.Color();grupo.name="espelhos-procedurais";
  for(const luz of [false,true]){
    const p:number[]=[],c:number[]=[];
    for(const f of faces){
      if(f.luz!==luz)continue;
      cor.set(f.cor);
      f.p.forEach(([x,y,h])=>{p.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);c.push(cor.r,cor.g,cor.b);});
    }
    if(!p.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55,metalness:.16,
      emissive:luz?"#ccb4ee":"#000000",emissiveIntensity:luz?.41:0});
    grupo.add(new T.Mesh(g,m));
  }
  return grupo;
}
