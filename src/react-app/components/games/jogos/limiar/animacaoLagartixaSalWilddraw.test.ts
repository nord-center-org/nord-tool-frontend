import test from "node:test";import assert from "node:assert/strict";import {Box3,Mesh} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Lagartixa alterna pés em diagonal, curva a cauda, investe e cai de costas",()=>{
 const g=montarMobSal("lagartixa-da-crosta"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("sal:lagartixa:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,cauda=p("cauda") as Mesh,v=Array.from(cauda.geometry.attributes.position.array);
 a("Caminhada",.1975);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.038);assert.notDeepEqual(Array.from(cauda.geometry.attributes.position.array),v);
 a("Ataque",.30);assert.ok(p("cabeca").rotation.x>.13);a("Ataque",.54);assert.ok(p("cabeca").rotation.x<-.20);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>2.9&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.deepEqual(Array.from(cauda.geometry.attributes.position.array),v);
});
