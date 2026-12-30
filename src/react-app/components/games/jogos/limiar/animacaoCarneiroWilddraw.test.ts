import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Carneiro flexiona os cascos em diagonal, abaixa os chifres e ajoelha antes da queda",()=>{
 const g=montarMobAmbar("carneiro-da-galeria"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:carneiro:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.26);assert.ok(p("canela:-1:0").rotation.x<-.46&&Math.abs(p("canela:1:0").rotation.x)<.001);
 a("Caminhada",.78);assert.ok(p("canela:1:0").rotation.x<-.46);
 a("Ataque",.42);assert.ok(p("cabeca").rotation.x>.38);a("Ataque",.72);assert.ok(p("perna:1:1").rotation.x>.3);
 a("Morte",.25);assert.ok(p("canela:-1:0").rotation.x<-.2&&p("corpo").rotation.z<.1);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("cabeca").rotation.x,0);
});
