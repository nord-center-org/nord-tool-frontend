import * as T from "three";
import { type formarEscarpasSal, crostasSal } from "./ornamentosSalWilddraw";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";

export function montarEscarpasSal(campo:CampoPartidaWilddraw,faces:ReturnType<typeof formarEscarpasSal>["faces"]){
  const pos:number[]=[],cores:number[]=[],c=new T.Color();
  const vert=([x,y,h]:[number,number,number],cor:T.Color)=>{
    pos.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);cores.push(cor.r,cor.g,cor.b);
  };
  for(const f of faces){c.set(f.cor);f.p.forEach(p=>vert(p,c));}
  for(const {p:[x,y,h],raio,giro,cor} of crostasSal(campo)){
    const pontos=Array.from({length:6},(_,i)=>{
      const t=(i/6)*Math.PI*2+giro, r=raio*(.82+.18*Math.sin(i*4-giro)),xx=x+Math.cos(t)*r,yy=y+Math.sin(t)*r;
      return [xx,yy,campo.altura(xx,yy)+.009] as [number,number,number];
    });
    for(let j=0;j<pontos.length;j++){
      c.set(cor).multiplyScalar(.88+.095*Math.sin(j*2+giro));
      const p=pontos[j],q=pontos[(j+1)%pontos.length];
      vert([x,y,h+.023],c);vert(q,c);vert(p,c);
      c.multiplyScalar(.72);
      const sob=(u:typeof p):typeof p=>[u[0],u[1],u[2]-.034];
      vert(p,c);vert(q,c);vert(sob(q),c);vert(p,c);vert(sob(q),c);vert(sob(p),c);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.94,vertexColors:true,side:T.DoubleSide}));
  m.name="arcos-e-crostas-de-sal";return m;
}
