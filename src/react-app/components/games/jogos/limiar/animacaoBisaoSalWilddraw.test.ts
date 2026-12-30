import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Bisão alterna cascos, raspa o solo, abaixa a juba para atacar e cai",()=>{
 const g=montarMobSal("bisao-das-camadas"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:bisao:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.325);assert.ok(p("canela:-1:0").rotation.x<-.36&&Math.abs(p("canela:1:0").rotation.x)<.001);a("Ataque",.46);assert.ok(p("cabeca").rotation.x>.37);a("Ataque",.8);assert.ok(p("perna:1:0").rotation.x<-.27);
 a("Morte",.35);assert.ok(p("canela:1:0").rotation.x<-.30);a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("cabeca").rotation.x,0);
});
