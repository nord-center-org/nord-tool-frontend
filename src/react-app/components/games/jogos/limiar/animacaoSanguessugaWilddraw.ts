import {Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_SANGUESSUGA={Caminhada:1.16,Ataque:1.54,Morte:1.99} as const;
export function controlarSanguessuga(g:Group){
  const corpo=g.getObjectByName("sanguessuga:corpo"),cabeca=g.getObjectByName("sanguessuga:cabeca"),boca=g.getObjectByName("sanguessuga:boca");
  const aneis=Array.from({length:8},(_,i)=>g.getObjectByName("sanguessuga:anel:"+i)!);
  if(!(corpo instanceof Mesh)||!cabeca||!boca||aneis.some(a=>!a))return undefined;
  const partes=[corpo,...aneis].map(o=>{
    if(!(o instanceof Mesh))throw new Error("Anel sem malha");
    o.updateMatrix();o.geometry.applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);
    const pos=o.geometry.getAttribute("position");return {o,pos,orig:Float32Array.from(pos.array)};
  });
  const bases=[cabeca].map(o=>({o,p:o.position.clone(),r:o.rotation.clone()}));
  const luz=new Map<MeshStandardMaterial,number>();cabeca.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)luz.set(o.material,o.material.emissiveIntensity);});
  const bb=new Box3(),zero=new Vector3(),altura=()=>{g.updateWorldMatrix(true,true);return bb.setFromObject(g,true).min.y-g.getWorldPosition(zero).y;};
  const piso=altura(),y0=corpo.position.y;
  return(mov:MovimentoMob|undefined,t=0)=>{
    t=Math.max(0,t);const rasteja=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const fase=rasteja?t*TAU/TEMPOS_SANGUESSUGA.Caminhada:0;
    const recolhe=ataque?s(t,.04,.45)*(1-s(t,.48,.67)):0;
    const bote=ataque?s(t,.45,.68)*(1-s(t,.79,1.45)):0;
    const sugar=ataque?s(t,.63,.83)*(1-s(t,.94,1.22)):0;
    const murcha=morte?s(t,.32,1.91):0;
    const espasmo=morte?Math.sin(23*t)*s(t,.03,.19)*(1-s(t,.4,1.02)):0;
    const deformar=(x:number,y:number,z:number,out:Vector3)=>{
      const q=MathUtils.clamp((z+.53)/1.12,0,1);
      const onda=rasteja?Math.sin(fase-TAU*q):0;
      const contracao=rasteja?.053*Math.sin(fase-q*TAU)*Math.sin(q*Math.PI):0;
      out.set(x+.031*onda*Math.sin(q*Math.PI)+.18*murcha*q*q+.019*espasmo*q,
        y*(1-.73*murcha)+.054*onda*(.25+.75*q)+.17*recolhe*q*q-.13*bote*q*q+.026*espasmo*q,
        z+contracao-.18*recolhe*q+.34*bote*q*q-.08*murcha*q);
      return out;
    };
    const v=new Vector3();
    for(const {o,pos,orig} of partes){
      o.position.y=y0;
      for(let i=0;i<pos.count;i++){deformar(orig[i*3],orig[i*3+1],orig[i*3+2],v);pos.setXYZ(i,v.x,v.y,v.z);}
      pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
    }
    for(const {o,p,r} of bases){
      deformar(p.x,p.y,p.z,o.position);
      const q=MathUtils.clamp((p.z+.53)/1.12,0,1);
      const onda=rasteja?Math.cos(fase-q*TAU):0;
      o.rotation.set(r.x+.15*onda+.22*recolhe-.34*bote+.91*murcha,r.y+.18*murcha*q+.15*espasmo,r.z+.15*murcha*q);
      o.scale.set(1,1-.38*murcha,1+.15*recolhe-.12*sugar);
    }
    boca.scale.set(1+.37*sugar,1+.37*sugar,1);
    for(const [m,b] of luz)m.emissiveIntensity=b*(1+.85*sugar)*(1-murcha);
    // A compensação pertence ao corpo inteiro, sem alterar a posição externa do inimigo.
    const falta=piso-altura();for(const o of g.children)o.position.y+=falta;
    // O tubo tem vértices absolutos; não acumular compensação entre quadros.
    corpo.position.y=y0+falta;
  };
}
