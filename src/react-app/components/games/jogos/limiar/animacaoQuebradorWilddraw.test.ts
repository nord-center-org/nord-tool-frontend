import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Quebrador alterna braços de apoio, levanta as colunas e golpeia o chão antes de tombar",()=>{
 const g=montarMobSal("quebrador-de-costra"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:quebrador:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.36);assert.ok(p("ante:-1").rotation.x<-.25&&Math.abs(p("ante:1").rotation.x)<.001);a("Ataque",.67);assert.ok(p("braco:1").rotation.x<-1.6);a("Ataque",.98);assert.ok(p("ante:1").rotation.x>.3);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.x>1.4&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("braco:1").rotation.x,0);
});
