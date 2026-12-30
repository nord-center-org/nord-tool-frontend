import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Vagão ergue apoios diagonais, abre e fecha mandíbula de brita e tomba",()=>{
 const g=montarMobAmbar("vagao-mimico"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:vagao:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.30);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.10);
 a("Caminhada",.90);assert.ok(b.setFromObject(p("pata:1:0"),true).min.y-b.setFromObject(p("pata:-1:0"),true).min.y>.10);
 a("Ataque",.47);assert.ok(p("mandibula").rotation.x<-.8);a("Ataque",.71);assert.ok(p("mandibula").rotation.x>.1);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.6&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("mandibula").rotation.x,0);
});
