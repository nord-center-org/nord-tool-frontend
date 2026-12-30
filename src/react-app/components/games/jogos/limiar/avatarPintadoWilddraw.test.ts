import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {criarAvatarPintadoWilddraw,type PoseAvatarPintado} from "./avatarPintadoWilddraw.ts";
const base:PoseAvatarPintado={tempo:0,andando:false,estalo:0,esquivando:false,caido:false};
test("malha original pintada, articulada e orçamento de uma chamada",()=>{
 const a=criarAvatarPintadoWilddraw(),g=a.malha.geometry,p=g.getAttribute("position"),col=g.getAttribute("color"),pesos=g.getAttribute("skinWeight"),indices=g.getAttribute("skinIndex");
 assert.ok(a.triangulos>1000&&a.triangulos<16000);assert.equal(a.grupo.children.length,1);assert.equal(a.malha.skeleton.bones.length,18);
 assert.equal(col.count,p.count);assert.equal(pesos.count,p.count);assert.equal(indices.count,p.count);
 for(let i=0;i<p.count;i++){assert.ok([p.getX(i),p.getY(i),p.getZ(i),col.getX(i),col.getY(i),col.getZ(i)].every(Number.isFinite));assert.ok(indices.getX(i)>=0&&indices.getX(i)<18);assert.equal(pesos.getX(i),1);}
 a.destruir();
});
test("pose caminhada, arco e queda usam rig sem vértices soltos",()=>{
 const a=criarAvatarPintadoWilddraw(),v=new T.Vector3(),g=a.malha.geometry,p=g.getAttribute("position");
 const repouso=a.ossos.peA.position.clone();a.posar({...base,tempo:.14,andando:true});assert.ok(a.ossos.peA.position.distanceTo(repouso)>.03);
 const arco=a.ossos.arco.position.clone();a.posar({...base,estalo:1});assert.ok(a.ossos.arco.position.x>arco.x);assert.notEqual(a.ossos.cordaA.scale.z,a.ossos.cordaB.scale.z);
 for(const pose of [base,{...base,tempo:.45,andando:true},{...base,esquivando:true},{...base,caido:true}]){
  a.posar(pose);let minimo=Infinity,maximo=-Infinity;for(let i=0;i<p.count;i+=7){a.malha.getVertexPosition(i,v);v.applyQuaternion(a.malha.quaternion).add(a.malha.position);assert.ok(v.toArray().every(Number.isFinite));minimo=Math.min(minimo,v.z);maximo=Math.max(maximo,v.z);}
  assert.ok(minimo>-.22&&maximo<1.4,JSON.stringify({pose,minimo,maximo}));
 }
 a.destruir();
});
