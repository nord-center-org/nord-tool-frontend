import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Sarcófago alterna passos, escancara a tampa, golpeia e desaba sem brilho",()=>{
  const g=montarMobEclipse("sarcofago"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("sarcofago:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),esq=p("pe:-1"),dir=p("pe:1"),garra=p("garra:1"),tampa=p("tampa"),luz=p("nucleo");
  assert.ok(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial);
  const caixa=(o=corpo)=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true);};
  const chao=caixa().min.y,len=caixa().max.y,ye=caixa(esq).min.y,yd=caixa(dir).min.y;
  const base=corpo.position.clone(),z0=garra.getWorldPosition(new Vector3()).z;
  tocar("Caminhada",.47);assert.ok(caixa(esq).min.y>ye+.07&&Math.abs(caixa(dir).min.y-yd)<.002);
  const apoio=esq.getWorldPosition(new Vector3());tocar("Caminhada",dur.Caminhada+.47);
  assert.ok(apoio.distanceTo(esq.getWorldPosition(new Vector3()))<.001);
  tocar("Ataque",.75);assert.ok(tampa.rotation.y<-.74&&luz.material.emissiveIntensity>1);
  tocar("Ataque",1.04);assert.ok(tampa.rotation.y>-.55&&garra.getWorldPosition(new Vector3()).z>z0+.16);
  tocar("Ataque",dur.Ataque);assert.ok(corpo.position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);
  assert.ok(luz.material.emissiveIntensity===0&&caixa().max.y<len-.49&&Math.abs(caixa().min.y-chao)<.004);
  const repouso=corpo.position.clone();tocar("Morte",4);assert.ok(corpo.position.distanceTo(repouso)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&luz.material.emissiveIntensity>.20);
});
