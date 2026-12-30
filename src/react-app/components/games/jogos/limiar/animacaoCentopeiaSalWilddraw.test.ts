import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Centopeia tem ondas defasadas nos dezoito pés, bote em cadeia e colapso de cada segmento",()=>{
 const g=montarMobSal("centopeia-do-salar"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:centopeia:"+n)!,b=new Box3(),base=Array.from({length:9},(_,i)=>b.setFromObject(p("seg:"+i),true).min.y);
 a("Caminhada",.28);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.06);assert.notEqual(p("seg:0").rotation.y,p("seg:4").rotation.y);
 a("Ataque",.36);assert.ok(p("antena:1").rotation.x>.35);a("Ataque",.66);assert.ok(p("antena:1").rotation.x<-.2);
 a("Morte",.65);assert.ok(p("seg:0").rotation.z>p("seg:8").rotation.z);a("Morte",d.Morte);for(let i=0;i<9;i++)assert.ok(Math.abs(b.setFromObject(p("seg:"+i),true).min.y-base[i])<.001);
 a(undefined);assert.equal(p("seg:8").rotation.z,0);
});
