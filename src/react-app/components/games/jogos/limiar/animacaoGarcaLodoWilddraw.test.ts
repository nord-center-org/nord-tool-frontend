import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Garça do Lodo: alterna pernas finas, arma o pescoço e bica rapidamente",()=>{
 const g=montarMobBrejo("garca-lodo"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("garca-lodo:"+n);assert.ok(o,n);return o;};
 const a=p("pe:1"),b=p("pe:-1"),h=p("cabeca"),corpo=p("corpo");
 const box=()=>{g.updateWorldMatrix(true,true);return new Box3().setFromObject(g,true);};
 const piso=box().min.y,altura=box().max.y,base=corpo.position.clone();
 tocar("Caminhada",.14);const x=a.getWorldPosition(new Vector3());const dy=x.y-b.getWorldPosition(new Vector3()).y;
 tocar("Caminhada",.14+dur.Caminhada/2);assert.ok(dy*(a.getWorldPosition(new Vector3()).y-b.getWorldPosition(new Vector3()).y)<0);
 tocar("Caminhada",.14+dur.Caminhada);assert.ok(x.distanceTo(a.getWorldPosition(new Vector3()))<.001);
 tocar("Ataque",.55);const mira=h.getWorldPosition(new Vector3());
 tocar("Ataque",.77);assert.ok(h.getWorldPosition(new Vector3()).z-mira.z>.4&&p("pescoco").rotation.x>.7);
 tocar("Morte",dur.Morte);assert.ok(box().max.y<altura*.75&&Math.abs(box().min.y-piso)<.003);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
