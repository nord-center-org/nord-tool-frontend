import test from "node:test";import assert from "node:assert/strict";import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Tecelã mantém os doze véus ondulando, abre as asas e pulsa antes de cair",()=>{
 const g=montarMobSal("tecelan-dos-ventos"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d&&d.Voo);const p=(n:string)=>g.getObjectByName("sal:tecela:"+n)!,b=new Box3();
 a("Voo",.325);assert.ok(p("asa:1").rotation.z>.21);assert.notEqual(p("veu:1:0").rotation.x,p("veu:1:5").rotation.x);a("Ataque",.75);assert.ok(p("asa:1").rotation.z>.4);let n=0;g.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissive.getHex()){n++;assert.ok(o.material.emissiveIntensity>3);}});assert.ok(n);
 a("Morte",d.Morte);assert.ok(Math.abs(b.setFromObject(g,true).min.y-.02)<.001);a(undefined);assert.equal(p("veu:1:5").rotation.x,0);
});
