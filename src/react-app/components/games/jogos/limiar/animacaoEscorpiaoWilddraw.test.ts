import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Escorpião do Meridiano: oito apoios em onda, pinças seguidas de picada e cauda recolhida",()=>{
  const g=montarMobEclipse("escorpiao-meridiano"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("escorpiao:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),esq=p("pe:-1:0"),dir=p("pe:1:0"),cauda=p("cauda"),garra=p("garra:1"),agulha=p("contato");
  g.updateWorldMatrix(true,true);
  const y=new Box3().setFromObject(esq,true).min.y,z=agulha.getWorldPosition(new Vector3()).z;
  const base=corpo.position.clone();
  tocar("Caminhada",.35);g.updateWorldMatrix(true,true);
  assert.ok(new Box3().setFromObject(esq,true).min.y>y+.06);
  assert.ok(Math.abs(new Box3().setFromObject(dir,true).min.y-y)<.002);
  const fase=esq.getWorldPosition(new Vector3());
  tocar("Caminhada",.35+dur.Caminhada);
  assert.ok(esq.getWorldPosition(new Vector3()).distanceTo(fase)<.001);
  tocar("Ataque",.46);assert.ok(garra.rotation.y<-.13&&cauda.rotation.x<-.40);
  tocar("Ataque",.74);assert.ok(agulha.getWorldPosition(new Vector3()).z>z+.40&&cauda.rotation.x>.83);
  tocar("Ataque",dur.Ataque);assert.ok(corpo.position.distanceTo(base)<.001&&garra.rotation.y===0);
  tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);
  const bax=new Box3().setFromObject(corpo,true);
  assert.ok(cauda.rotation.z<-1.80&&Math.abs(bax.min.y-y)<.009&&bax.max.y<.74);
  const final=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(final)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001);
});
