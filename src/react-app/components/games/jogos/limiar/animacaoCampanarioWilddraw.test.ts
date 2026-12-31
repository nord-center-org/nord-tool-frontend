import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {BESTIARIO_BREJO} from "./bestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Campanario: marcha pesada, sino com inercia, badalada e tombo; bioma completo",()=>{
 for(const ficha of BESTIARIO_BREJO){assert.ok(animacoesMob(ficha.id,"brejo-sinos"),ficha.id);assert.ok(controlarAnimacaoMob(montarMobBrejo(ficha.id),"brejo-sinos"),ficha.id);}
 const g=montarMobBrejo("campanario-andante"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("campanario-andante:"+n);assert.ok(o,n);return o;};
 const a=p("perna:1:0.34"),b=p("perna:1:-0.36"),sino=p("sino"),corpo=p("corpo"),base=corpo.position.clone();
 g.updateWorldMatrix(true,true);const box=new Box3().setFromObject(g,true),piso=box.min.y,altura=box.max.y;
 tocar("Caminhada",.45);assert.ok(a.rotation.x*b.rotation.x<0&&Math.abs(sino.rotation.x)>.05);
 tocar("Ataque",.75);const r=sino.rotation.x;tocar("Ataque",1.06);assert.ok(r>.5&&sino.rotation.x<-.4);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);const fim=new Box3().setFromObject(g,true);assert.ok(Math.abs(fim.min.y-piso)<.003&&fim.max.y<altura*.9);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
