import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3,Mesh} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Jacare: marcha diagonal, cauda continua, mordida e queda",()=>{
 const g=montarMobBrejo("jacare-tronco"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("jacare-tronco:"+n);assert.ok(o,n);return o;};
 const f=p("perna:1:0.32"),b=p("perna:1:-0.48"),jaw=p("mandibula"),tail=p("cauda");assert.ok(tail instanceof Mesh);
 const piso=new Box3().setFromObject(g,true).min.y,orig=Array.from(tail.geometry.getAttribute("position").array);
 tocar("Caminhada",.2);assert.ok(f.rotation.x*b.rotation.x<0);
 assert.notDeepEqual(Array.from(tail.geometry.getAttribute("position").array),orig);
 const a=f.rotation.x;tocar("Caminhada",.2+dur.Caminhada/2);assert.ok(a*f.rotation.x<0);
 tocar("Ataque",.59);assert.ok(jaw.rotation.x>.5);const mira=p("cranio").getWorldPosition(new Vector3());
 tocar("Ataque",.8);assert.ok(jaw.rotation.x<.15);assert.ok(p("cranio").getWorldPosition(new Vector3()).z>mira.z+.2);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);assert.ok(Math.abs(new Box3().setFromObject(g,true).min.y-piso)<.003);
 tocar(undefined);assert.ok(Math.abs(jaw.rotation.x)<.001);assert.deepEqual(Array.from(tail.geometry.getAttribute("position").array),orig);
});
