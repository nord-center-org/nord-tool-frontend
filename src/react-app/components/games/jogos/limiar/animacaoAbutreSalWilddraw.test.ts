import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Abutre bate asas com penas defasadas, mergulha com garras e recolhe asas ao cair",()=>{
 const g=montarMobSal("abutre-dos-paredoes"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d&&d.Voo);const p=(n:string)=>g.getObjectByName("sal:abutre:"+n)!,b=new Box3();
 a("Voo",.24);assert.ok(p("asa:1").rotation.z>.56&&p("asa:-1").rotation.z<-.56);assert.notEqual(p("pena:1:0").rotation.x,p("pena:1:8").rotation.x);
 a("Ataque",.71);assert.ok(p("pata:1").rotation.x<-.66&&p("corpo").rotation.x>.37);a("Morte",d.Morte);assert.ok(p("asa:1").rotation.y>1.2&&Math.abs(b.setFromObject(g,true).min.y-.02)<.001);a(undefined);assert.equal(p("asa:1").rotation.y,0);
});
