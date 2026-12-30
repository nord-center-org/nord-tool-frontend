import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Obelisco alterna pilares e dobra juntas, prepara arco e desaba",()=>{
 const g=montarMobSal("obelisco-peregrino"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:obelisco:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.405);assert.ok(p("inferior:-1:0").rotation.x<-.21&&Math.abs(p("inferior:1:0").rotation.x)<.001);a("Ataque",.79);assert.ok(p("arco").rotation.x<-.10);a("Ataque",1.08);assert.ok(p("arco").rotation.x>.11);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.x>1.4&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("arco").rotation.x,0);
});
