import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import type { acervoDaBiblioteca } from "./ornamentosBibliotecaWilddraw";

export function montarAcervo(c:CampoPartidaWilddraw,acervo:ReturnType<typeof acervoDaBiblioteca>){
  const grupo=new T.Group(),cor=new T.Color(),obj=new T.Object3D();grupo.name="biblioteca-procedural";
  const ponto=(x:number,y:number,h:number)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
  for(const tipo of ["madeira","papel","ferro","luz"] as const){
    const lista=acervo.caixas.filter(x=>x.tipo===tipo);
    if(!lista.length)continue;
    const g=new T.BoxGeometry(1,1,1,1,1,2),b=g.getAttribute("position"),tons=new Float32Array(b.count*3);
    for(let i=0;i<b.count;i++){
      const esc=.91+.078*Math.sin(b.getY(i)*8.4+b.getX(i)*2.1+b.getZ(i));
      tons.set([esc,esc*.99,esc*.97],i*3);
    }
    g.setAttribute("color",new T.BufferAttribute(tons,3));
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:tipo==="papel"?.98:.83,metalness:tipo==="ferro"?.37:0,
      emissive:tipo==="luz"?"#f3a73f":"#000000",emissiveIntensity:tipo==="luz"?.56:0});
    const lote=new T.InstancedMesh(g,m,lista.length);
    lista.forEach(({x,y,h,w,d,t,cor:tom,giro},i)=>{
      obj.position.copy(ponto(x,y,h));obj.rotation.set(0,giro,0);obj.scale.set(w/X.escala,t,d/X.escala);
      obj.updateMatrix();lote.setMatrixAt(i,obj.matrix);lote.setColorAt(i,cor.set(tom));
    });
    lote.computeBoundingSphere();grupo.add(lote);
  }
  const rp:number[]=[],rc:number[]=[];
  for(const r of acervo.raizes){
    const curva=new T.CatmullRomCurve3(r.trajeto.map(t=>ponto(...t)));
    const g=new T.TubeGeometry(curva,11,r.raio,7,false),b=g.getAttribute("position"),indices=g.index!;
    cor.set(r.cor);
    for(let j=0;j<indices.count;j++){const i=indices.getX(j);rp.push(b.getX(i),b.getY(i),b.getZ(i));rc.push(cor.r,cor.g,cor.b);}
    g.dispose();
  }
  const p:number[]=[],cores:number[]=[];
  for(const {x,y,giro,estado} of acervo.folhas){
    const cos=Math.cos(giro),sin=Math.sin(giro);
    const folha=(u:number,v:number,b:number)=>{
      const X=x+cos*u-sin*v,Y=y+sin*u+cos*v;
      return ponto(X,Y,c.altura(X,Y)+b);
    };
    const tri=(a:T.Vector3,b:T.Vector3,c:T.Vector3,tom:string)=>{
      cor.set(tom);for(const f of [a,b,c]){p.push(f.x,f.y,f.z);cores.push(cor.r,cor.g,cor.b);}
    };
    const w=.25+estado*.13,l=.15+estado*.09;
    const a=folha(-w,-l,-.013),b=folha(w*.88,-l*.81,.011),e=folha(w,l*.68,.014),d=folha(-w*.72,l,-.017),miolo=folha(0,0,.031);
    tri(a,b,miolo,"#a78e69");tri(b,e,miolo,"#c8ab78");tri(e,d,miolo,"#d6bf91");tri(d,a,miolo,"#ad936d");
    // Fibra e escrita já desgastada, não uma imagem colada sobre a malha.
    for(let j=0;j<4;j++){
      const y0=(j-1.5)*l*.33,dir=w*(j===3?.39:.68);
      const A=folha(-w*.49,y0,.033),B=folha(dir,y0+.008,.028),C=folha(dir,y0+.020,.028);
      tri(A,B,C,j%2?"#8a7254":"#947756");
    }
  }
  for(const [v,co] of [[rp,rc],[p,cores]]){
    if(!v.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("color",new T.Float32BufferAttribute(co,3));g.computeVertexNormals();
    grupo.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide})));
  }
  return grupo;
}
