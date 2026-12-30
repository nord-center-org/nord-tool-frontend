import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Cagado: marcha pesada, recolhe cabeca antes da investida e repousa na carapaca",()=>{
 const g=montarMobBrejo("cagado-balsa"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("cagado-balsa:"+n);assert.ok(o,n);return o;};
 const a=p("perna:1:0.23"),b=p("perna:1:-0.3"),h=p("cabeca"),corpo=p("corpo"),base=corpo.position.clone();
 g.updateWorldMatrix(true,true);const piso=new Box3().setFromObject(g,true).min.y;
 tocar("Caminhada",.31);assert.ok(a.rotation.x*b.rotation.x<0);
 const passo=a.rotation.x;tocar("Caminhada",.31+dur.Caminhada/2);assert.ok(a.rotation.x*passo<0);
 tocar("Ataque",.59);const z=h.getWorldPosition(new Vector3()).z;tocar("Ataque",.91);assert.ok(h.getWorldPosition(new Vector3()).z-z>.45);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);assert.ok(Math.abs(new Box3().setFromObject(g,true).min.y-piso)<.003);
 assert.ok(new Box3().setFromObject(p("ventre"),true).min.y<piso+.12);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
