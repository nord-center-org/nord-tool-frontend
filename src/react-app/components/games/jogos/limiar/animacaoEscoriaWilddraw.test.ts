import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Escorpião da Escória alterna oito patas, prende antes de picar e deita de costas",()=>{
 const g=montarMobAmbar("escorpiao-da-escoria"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:escoria:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,pele=p("pele") as Mesh,orig=Array.from(pele.geometry.attributes.position.array);
 a("Caminhada",.235);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.08);
 a("Ataque",.29);assert.ok(p("pinca:1:1").rotation.y>.39);a("Ataque",.83);assert.ok(p("pinca:1:1").rotation.y<-.39&&p("cauda").rotation.x>.39);assert.notDeepEqual(Array.from(pele.geometry.attributes.position.array),orig);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>2.9&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.deepEqual(Array.from(pele.geometry.attributes.position.array),orig);
});
