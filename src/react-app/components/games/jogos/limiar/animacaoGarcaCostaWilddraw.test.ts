import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Garça dobra os tarsos alternados, recua o pescoço antes da bicada e desaba com asas abertas",()=>{
 const g=montarMobCosta("garca-dos-destrocos"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:garca:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",d.Caminhada/4);assert.ok(p("canela:-1").rotation.x<-.70&&Math.abs(p("canela:1").rotation.x)<.001);
 a("Caminhada",d.Caminhada*.75);assert.ok(p("canela:1").rotation.x<-.70&&Math.abs(p("canela:-1").rotation.x)<.001);
 a("Ataque",.38);assert.ok(p("pescoco").rotation.x<-.44);
 a("Ataque",.58);assert.ok(p("pescoco").rotation.x>.75);
 a("Ataque",d.Ataque);assert.equal(p("pescoco").rotation.x,0);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z<-1.4&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").rotation.z,0);
});
