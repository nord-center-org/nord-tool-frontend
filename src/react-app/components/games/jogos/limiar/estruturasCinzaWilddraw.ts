import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { vestigiosDoDeserto } from "./ornamentosCinzaWilddraw";

export function montarVestigiosCinza(faces:ReturnType<typeof vestigiosDoDeserto>["faces"]){
  const grupo=new T.Group(),cor=new T.Color();grupo.name="ruinas-do-rescaldo";
  for(const tipo of ["pedra","pano","solo","brasa"] as const){
    const p:number[]=[],c:number[]=[];
    for(const f of faces){
      if(f.tipo!==tipo)continue;
      cor.set(f.cor);
      for(const [x,y,h] of f.p){p.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);c.push(cor.r,cor.g,cor.b);}
    }
    if(!p.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
    const brasa=tipo==="brasa";
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:tipo==="pano"?.98:.84,
      emissive:brasa?"#f07632":"#000000",emissiveIntensity:brasa?.63:0});
    grupo.add(new T.Mesh(g,m));
  }
  return grupo;
}
