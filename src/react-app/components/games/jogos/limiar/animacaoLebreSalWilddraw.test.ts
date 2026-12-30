import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Lebre de Giz salta com pés sincronizados, inclina orelhas e cai",()=>{
 const g=montarMobSal("lebre-de-giz"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("sal:lebre:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.235);assert.ok(b.setFromObject(g,true).min.y-piso>.20&&p("tras:1").rotation.x<-.5&&p("pe:1").rotation.x>.45);
 a("Ataque",.34);assert.ok(p("tras:-1").rotation.x>.4);a("Ataque",.62);assert.ok(p("frente:1").rotation.x<-.8);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.7&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("orelha:1").rotation.x,0);
});
