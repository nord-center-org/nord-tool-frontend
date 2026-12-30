import assert from "node:assert/strict";
import test from "node:test";
import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Rainha alterna tentáculos, arma e desfere três ondas, cai com a coroa apagada",()=>{
 const g=montarMobCosta("rainha-do-naufragio"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:rainha:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,mat=(p("gema") as Mesh).material as MeshStandardMaterial,em=mat.emissiveIntensity;
 a("Caminhada",d.Caminhada/4);assert.ok(p("tentaculo:0").quaternion.w<.997&&p("tentaculo:1").quaternion.w>.999);assert.notEqual(p("vela:1:0").rotation.x,p("vela:1:3").rotation.x);
 a("Ataque",.67);assert.ok(p("cabeca").rotation.x<-.19);
 a("Ataque",.90);assert.ok(p("tentaculo:0").quaternion.angleTo(p("tentaculo:2").quaternion)>.06&&mat.emissiveIntensity>em);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z<-.17&&mat.emissiveIntensity===0&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(mat.emissiveIntensity,em);assert.ok(Math.abs(p("corpo").rotation.z)<.00001);
});
