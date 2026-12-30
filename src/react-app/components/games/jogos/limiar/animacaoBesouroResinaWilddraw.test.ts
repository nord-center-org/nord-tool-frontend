import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Besouro da Resina alterna seis patas, prepara investida, abre elitros e tomba",()=>{
 const g=montarMobAmbar("besouro-da-resina"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:besouro:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.205);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.06);
 a("Caminhada",.615);assert.ok(b.setFromObject(p("pata:1:0"),true).min.y-b.setFromObject(p("pata:-1:0"),true).min.y>.06);
 a("Ataque",.32);assert.ok(p("elitro:1").rotation.z>.12);a("Ataque",.53);assert.ok(p("cabeca").rotation.x>.30);
 a("Ataque",d.Ataque);assert.equal(p("cabeca").rotation.x,0);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>3&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
});
