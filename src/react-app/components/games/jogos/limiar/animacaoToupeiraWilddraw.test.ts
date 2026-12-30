import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Toupeira alterna apoios dianteiros e traseiros, escava com duas garras e cai de lado",()=>{
 const g=montarMobAmbar("toupeira-do-tunel"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:toupeira:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",0);assert.ok(p("frente:-1").rotation.x>.28&&p("tras:-1").rotation.x<-.19&&p("frente:1").rotation.x<-.28);
 a("Ataque",.43);assert.ok(p("frente:-1").rotation.x<-.60&&Math.abs(p("frente:1").rotation.x)<.01);
 a("Ataque",.86);assert.ok(p("frente:1").rotation.x<-.60&&Math.abs(p("frente:-1").rotation.x)<.01);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
});
