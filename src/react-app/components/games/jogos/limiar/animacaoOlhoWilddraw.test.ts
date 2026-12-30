import assert from "node:assert/strict";
import test from "node:test";
import { Box3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Olho da Bruma: voo em ciclo, foco pela pupila, pulso, recuo e queda apoiada",()=>{
  const g=montarMobGeada("olho-bruma"),tocar=controlarAnimacaoMob(g,"geada"),dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName(g.name+":"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),pulso=p("pulso"),pupila=p("pupila"),lente=p("lente"),r0=p("raio:0"),r1=p("raio:1");
  const base=corpo.position.clone();
  tocar("Caminhada",.28);const f=corpo.position.clone();
  assert.ok(f.x>.08&&r0.rotation.y!==r1.rotation.y);
  tocar("Caminhada",.28+dur.Caminhada);assert.ok(corpo.position.distanceTo(f)<.001);
  tocar("Ataque",.64);assert.ok(lente.scale.x>1.17&&pupila.scale.x<.45&&!pulso.visible);
  tocar("Ataque",.79);const z=pulso.position.z;assert.ok(pulso.visible&&corpo.position.z<base.z-.13);
  tocar("Ataque",.93);assert.ok(pulso.position.z>z+.20);
  tocar("Ataque",dur.Ataque);assert.ok(!pulso.visible&&corpo.position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);assert.ok(corpo.rotation.z>1.32&&Math.abs(new Box3().setFromObject(corpo,true).min.y)<.002);
  const ar=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(ar)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&pupila.scale.x===1);
});
