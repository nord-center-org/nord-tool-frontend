import assert from "node:assert/strict";
import test from "node:test";
import { Box3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { BESTIARIO_GEADA } from "./bestiarioGeada.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Draco: passada apoiada, vitrais articulados, sopro glacial e colapso",()=>{
  const g=montarMobGeada("draco-inverno"),tocar=controlarAnimacaoMob(g,"geada"),dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("draco:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),pata=p("pata:frente:-1"),outra=p("pata:frente:1"),asa=p("vitral:1"),boca=p("mandibula");
  const geada=p("geada:0"),base=corpo.position.clone();
  g.updateWorldMatrix(true,true);
  const y=new Box3().setFromObject(pata,true).min.y,yOutra=new Box3().setFromObject(outra,true).min.y;
  tocar("Caminhada",.49);g.updateWorldMatrix(true,true);assert.ok(new Box3().setFromObject(pata,true).min.y>y+.09);
  assert.ok(Math.abs(new Box3().setFromObject(outra,true).min.y-yOutra)<.002);
  const volta=asa.quaternion.clone();
  tocar("Caminhada",.49+dur.Caminhada);assert.ok(asa.quaternion.angleTo(volta)<.001);
  tocar("Ataque",.69);assert.ok(boca.rotation.x>.09&&!geada.visible);
  tocar("Ataque",1.07);assert.ok(geada.visible&&boca.rotation.x>.49);
  const z=geada.position.z;tocar("Ataque",1.19);assert.ok(geada.position.z>z+.11);
  tocar("Ataque",dur.Ataque);assert.ok(!geada.visible&&corpo.position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);assert.ok(corpo.rotation.z>.69&&Math.abs(new Box3().setFromObject(corpo,true).min.y-y)<.03);
  g.updateWorldMatrix(true,true);
  assert.ok(asa.quaternion.angleTo(volta)>.4&&new Box3().setFromObject(p("cabeca"),true).min.y<.30);
  const fim=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(fim)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&!geada.visible);
});

test("Estufas de Geada: os 11 mobs têm os três movimentos",()=>{
  for(const mob of BESTIARIO_GEADA){
    const t=animacoesMob(mob.id,"geada");
    assert.ok(t&&t.Caminhada>0&&t.Ataque>0&&t.Morte>0,mob.id);
    assert.ok(controlarAnimacaoMob(montarMobGeada(mob.id),"geada"),mob.id);
  }
});
