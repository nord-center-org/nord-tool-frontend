import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshBasicMaterial } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Sino de Orvalho: voo ritmado, tres badaladas em cascata e colapso no solo",()=>{
  const g=montarMobGeada("sino-orvalho"),tocar=controlarAnimacaoMob(g,"geada"),dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName(g.name+":"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),base=corpo.position.clone(),a=p("sino:0"),b=p("sino:1"),n=p("nucleo");
  const onda=p("onda:0"),outra=p("onda:1"),ultima=p("onda:2");
  assert.ok(n instanceof Mesh && onda instanceof Mesh&&onda.material instanceof MeshBasicMaterial);
  const luz=n.material.emissive.getHex();
  tocar("Caminhada",.31);const voo=corpo.position.clone();
  assert.ok(voo.distanceTo(base)>.05&&a.rotation.z!==b.rotation.z);
  tocar("Caminhada",.31+dur.Caminhada);assert.ok(corpo.position.distanceTo(voo)<.001);
  tocar("Ataque",.49);assert.ok(n.scale.y>.245&&!onda.visible);
  tocar("Ataque",.68);assert.ok(onda.visible&&onda.material.opacity>0&&!outra.visible&&!ultima.visible);
  const anterior=onda.scale.x;
  tocar("Ataque",.86);assert.ok(onda.scale.x>anterior&&outra.visible&&!ultima.visible);
  tocar("Ataque",1.03);assert.ok(ultima.visible);
  tocar("Ataque",dur.Ataque);assert.ok(!onda.visible&&!outra.visible&&!ultima.visible&&corpo.position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);assert.ok(corpo.rotation.z>.7&&corpo.rotation.x>1.1&&Math.abs(new Box3().setFromObject(corpo,true).min.y)<.002&&n.material.emissive.getHex()!==luz);
  const chao=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(chao)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&n.material.emissive.getHex()===luz);
});
