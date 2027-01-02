import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Barqueiro: passos e capa defasados, remo preso durante golpe, queda dorsal",()=>{
 const g=montarMobBrejo("barqueiro-brejo"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("barqueiro-brejo:"+n);assert.ok(o,n);return o;};
 const a=p("perna:1"),b=p("perna:-1"),remo=p("remo"),corpo=p("corpo"),base=corpo.position.clone();
 g.updateWorldMatrix(true,true);const box=new Box3().setFromObject(g,true),piso=box.min.y,altura=box.max.y;
 tocar("Caminhada",.3);assert.ok(a.rotation.x*b.rotation.x<0);assert.notEqual(p("capa:1:0").rotation.x,p("capa:1:4").rotation.x);
 tocar("Ataque",.64);const r=remo.rotation.x,z=remo.getWorldPosition(new Vector3()).z;
 tocar("Ataque",.93);assert.ok(r<-.6&&remo.rotation.x>.8&&Math.abs(remo.getWorldPosition(new Vector3()).z-z)>.2);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);const fim=new Box3().setFromObject(g,true);assert.ok(Math.abs(fim.min.y-piso)<.003&&fim.max.y<altura*.92);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
