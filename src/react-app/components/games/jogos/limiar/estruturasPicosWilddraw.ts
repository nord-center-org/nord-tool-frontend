import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { esculpirPicosVidro } from "./ornamentosPicosWilddraw";

export function montarEspigoesVidro(faces:ReturnType<typeof esculpirPicosVidro>["faces"]){
  const grupo=new T.Group(),cor=new T.Color();
  grupo.name="cordilheira-do-vidro";
  for(const vidro of [false,true]){
    const p:number[]=[],c:number[]=[];
    for(const f of faces){
      if(Boolean(f.vidro)!==vidro)continue;
      cor.set(f.cor);
      f.p.forEach(([x,y,h])=>{p.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);c.push(cor.r,cor.g,cor.b);});
    }
    if(!p.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setAttribute("color",new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();
    const m=vidro?new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.29,
      metalness:.15,clearcoat:.48,clearcoatRoughness:.26,emissive:"#293948",emissiveIntensity:.18}):
      new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93});
    grupo.add(new T.Mesh(g,m));
  }
  return grupo;
}
