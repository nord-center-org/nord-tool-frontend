import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Hidra: quatro apoios, tres botes sucessivos e pescocos recolhidos",()=>{
 const g=montarMobBrejo("hidra-juncos"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("hidra-juncos:"+n);assert.ok(o,n);return o;};
 const a=p("perna:1:0.216"),b=p("perna:1:-0.45"),corpo=p("corpo"),base=corpo.position.clone();
 g.updateWorldMatrix(true,true);const box=new Box3().setFromObject(g,true),piso=box.min.y,altura=box.max.y;
 tocar("Caminhada",.3);assert.ok(a.rotation.x*b.rotation.x<0);
 for(let i=0;i<3;i++){tocar("Ataque",.75+i*.43);assert.ok(p("pescoco:"+i).rotation.x>.65);if(i<2)assert.ok(p("pescoco:"+(i+1)).rotation.x<.2);}
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);const fim=new Box3().setFromObject(g,true);assert.ok(Math.abs(fim.min.y-piso)<.003&&fim.max.y<altura*.85);
 tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.003);
});
