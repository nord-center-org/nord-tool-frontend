import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Pavio Errante: passos de bronze, cera comprime, chama crepita e se apaga",()=>{
  const g=montarMobEclipse("pavio"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("pavio:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),cera=p("cera"),fa=p("fagulha:0"),fogo=p("fogo"),chama=p("chama"),pe=p("pe:-1");
  assert.ok(chama instanceof Mesh);
  g.updateWorldMatrix(true,true);
  const y=new Box3().setFromObject(pe,true).min.y,base=corpo.position.clone(),v=chama.geometry.getAttribute("position");
  tocar("Caminhada",.32);g.updateWorldMatrix(true,true);
  assert.ok(new Box3().setFromObject(pe,true).min.y>y+.06);const b=corpo.position.clone();
  tocar("Caminhada",.32+dur.Caminhada);assert.ok(corpo.position.distanceTo(b)<.001);
  tocar("Ataque",.42);assert.ok(cera.scale.y<.84&&fogo.scale.y<.74&&!fa.visible);
  tocar("Ataque",.63);assert.ok(cera.scale.y>1.09&&fogo.scale.y>1.55&&fa.visible);
  assert.ok(Number.isFinite(v.getX(v.count-1)));
  tocar("Ataque",dur.Ataque);assert.ok(!fa.visible&&corpo.position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);
  assert.ok(!fogo.visible&&corpo.rotation.z>1.30&&Math.abs(new Box3().setFromObject(corpo,true).min.y-y)<.018);
  const fim=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(fim)<.001);
  tocar(undefined);assert.ok(fogo.visible&&corpo.position.distanceTo(base)<.001);
});
