import assert from "node:assert/strict";
import test from "node:test";
import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Medusa pulsa o manto, ondula dez tentáculos, concede buff com aura luminosa e cai apagada",()=>{
 const g=montarMobCosta("medusa-das-boias"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:medusa:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,buf=(p("tentaculo:0") as Mesh).geometry.getAttribute("position"),arr=Float32Array.from(buf.array),mat=(p("luz") as Mesh).material as MeshStandardMaterial,em=mat.emissiveIntensity;
 a("Caminhada",d.Caminhada/4);assert.ok(p("corpo").scale.y<.91&&buf.array.some((v,i)=>Math.abs(v-arr[i])>.01));
 a("Ataque",.80);assert.ok(mat.emissiveIntensity>em*3&&p("corpo").scale.x>1.13);
 a("Morte",d.Morte);assert.ok(mat.emissiveIntensity===0&&((p("tentaculo:0") as Mesh).material as MeshStandardMaterial).emissiveIntensity===0&&Math.abs(b.setFromObject(g,true).min.y-.02)<.001);
 a(undefined);assert.equal(p("corpo").scale.x,1);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
});
