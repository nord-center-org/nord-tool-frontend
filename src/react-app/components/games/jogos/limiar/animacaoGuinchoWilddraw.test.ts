import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Guincho marcha pesado, tambor gira, ergue dois punhos, bate e cai de joelhos",()=>{
 const g=montarMobAmbar("guardiao-do-guincho"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:guincho:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.355);assert.ok(p("canela:-1").rotation.x<-.31&&Math.abs(p("canela:1").rotation.x)<.001);
 a("Ataque",.66);assert.ok(p("braco:1").rotation.x<-1.9&&p("tambor").rotation.x>3);
 a("Ataque",.96);assert.ok(p("braco:1").rotation.x>.4&&p("punho:1").rotation.x>.3);
 a("Morte",.45);assert.ok(p("perna:1").rotation.x<-.4&&p("corpo").rotation.x===0);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.x>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("tambor").rotation.x,0);
});
