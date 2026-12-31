import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Faroleiro mantém lampião nas mãos, dobra joelhos, emite pulso e apaga na morte",()=>{
 const g=montarMobAmbar("faroleiro-do-poco"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:faroleiro:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,mat=(p("luz") as Mesh).material as MeshStandardMaterial,orig=mat.emissiveIntensity;
 a("Caminhada",.295);assert.ok(p("canela:-1").rotation.x<-.45&&Math.abs(p("canela:1").rotation.x)<.001);
 a("Ataque",.67);assert.ok(p("bracos").rotation.x<-.60&&mat.emissiveIntensity>4);
 a("Morte",d.Morte);assert.equal(mat.emissiveIntensity,0);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(mat.emissiveIntensity,orig);
});
