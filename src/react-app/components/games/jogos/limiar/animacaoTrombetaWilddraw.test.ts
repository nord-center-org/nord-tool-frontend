import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Trombeta alterna patas, enche o funil, expele poeira e cai",()=>{
 const g=montarMobSal("trombeta-salina"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:trombeta:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.315);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.08);a("Ataque",.48);assert.ok(p("funil").scale.x>1.09&&!p("poeira").visible);a("Ataque",.70);assert.ok(p("poeira").visible&&p("funil").rotation.x>0);
 a("Ataque",d.Ataque);assert.ok(!p("poeira").visible);a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("funil").scale.x,1);
});
