import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Morcego articula membranas no voo, mergulha de garras e cai com asas recolhidas",()=>{
 const g=montarMobAmbar("morcego-do-andaime"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d&&d.Voo);
 const p=(n:string)=>g.getObjectByName("ambar:morcego:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 const ms:Mesh[]=[];p("asa:1").traverse(o=>{if(o instanceof Mesh)ms.push(o);});const orig=Array.from(ms[0].geometry.attributes.position.array);
 a("Voo",.18);assert.ok(p("asa:1").rotation.z>.60&&p("asa:-1").rotation.z<-.60);assert.notDeepEqual(Array.from(ms[0].geometry.attributes.position.array),orig);
 a("Voo",.54);assert.ok(p("asa:1").rotation.z<-.60);
 a("Ataque",.62);assert.ok(p("pata:1").rotation.x>.60&&p("corpo").rotation.x>.30);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-.02)<.001);
 a(undefined);assert.equal(p("corpo").rotation.z,0);assert.deepEqual(Array.from(ms[0].geometry.attributes.position.array),orig);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
});
