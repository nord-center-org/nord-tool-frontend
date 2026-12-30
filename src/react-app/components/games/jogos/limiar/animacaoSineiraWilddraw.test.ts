import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Sineira: tres gemas com badaladas sucessivas, voo e queda sem flutuar",()=>{
 const g=montarMobBrejo("sineira-boia"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("sineira-boia:"+n);assert.ok(o,n);return o;};
 const sino=p("sino"),a=p("gema:0"),b=p("gema:1"),corpo=p("corpo"),base=corpo.getWorldPosition(new Vector3());
 tocar("Caminhada",.35);assert.notEqual(a.rotation.x,b.rotation.x);
 tocar("Ataque",.72);assert.ok(a.scale.x>b.scale.x+.1&&Math.abs(sino.rotation.x)>.3);
 tocar("Ataque",1.32);assert.ok(b.scale.x>a.scale.x+.1);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);assert.ok(Math.abs(new Box3().setFromObject(g,true).min.y-.02)<.003);
 tocar(undefined);g.updateWorldMatrix(true,true);assert.ok(corpo.getWorldPosition(new Vector3()).distanceTo(base)<.001);
});
