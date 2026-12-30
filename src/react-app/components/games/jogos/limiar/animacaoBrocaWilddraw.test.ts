import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Broca ondula o corpo e os anéis juntos, gira a ponta e cai sem flutuar",()=>{
 const g=montarMobAmbar("broca-dos-veios"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:broca:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,pele=p("pele") as Mesh,orig=Array.from(pele.geometry.attributes.position.array),anel=p("anel:5").position.x;
 a("Caminhada",.27);assert.notDeepEqual(Array.from(pele.geometry.attributes.position.array),orig);assert.ok(Math.abs(p("anel:5").position.x-anel)>.02);
 const z=p("cabeca").position.z;a("Ataque",.36);assert.ok(p("cabeca").position.z<z-.15);a("Ataque",.7);assert.ok(p("cabeca").position.z>z+.12&&p("espiral").rotation.z>8);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.2&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.deepEqual(Array.from(pele.geometry.attributes.position.array),orig);
});
