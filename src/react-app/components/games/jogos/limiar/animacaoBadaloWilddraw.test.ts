import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Badalo: passos alternados, contrapeso oscila e atinge, queda apoiada",()=>{
 const g=montarMobBrejo("badalo-quebrado"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("badalo-quebrado:"+n);assert.ok(o,n);return o;};
 const a=p("perna:1"),b=p("perna:-1"),arma=p("badalo"),corpo=p("corpo"),base=corpo.position.clone();
 g.updateWorldMatrix(true,true);const box=new Box3().setFromObject(g,true),piso=box.min.y,altura=box.max.y;
 tocar("Caminhada",.27);assert.ok(a.rotation.x*b.rotation.x<0&&Math.abs(arma.rotation.x)>.07);
 tocar("Ataque",.69);const r=arma.rotation.x;const z=arma.getWorldPosition(new Vector3()).z;
 tocar("Ataque",.96);assert.ok(r>.7&&arma.rotation.x<-.9&&Math.abs(arma.getWorldPosition(new Vector3()).z-z)>.2);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);const fim=new Box3().setFromObject(g,true);assert.ok(Math.abs(fim.min.y-piso)<.003&&fim.max.y<altura*.9);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
