import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Corvo: batida articulada, foco do astrolábio com recuo, estol e queda no piso",()=>{
  const g=montarMobEclipse("corvo-astrolabio"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("corvo:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),asa=p("asa:1"),punho=p("punho:1"),aro=p("aro"),luz=p("lente");
  assert.ok(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial);
  const base=corpo.position.clone();
  tocar("Caminhada",.27);assert.ok(asa.rotation.z>.31&&punho.rotation.z>.16);
  const pena=p("pena:1:5"),v=pena.getWorldPosition(new Vector3());
  tocar("Caminhada",.27+dur.Caminhada);assert.ok(v.distanceTo(pena.getWorldPosition(new Vector3()))<.001);
  tocar("Ataque",.68);assert.ok(aro.rotation.z>1&&luz.material.emissiveIntensity>1.1);
  tocar("Ataque",.97);assert.ok(aro.scale.x>1.16&&corpo.position.z<base.z-.045);
  tocar("Ataque",dur.Ataque);assert.ok(corpo.position.distanceTo(base)<.001);
  tocar("Morte",.42);assert.ok(Math.abs(p("asa:1").rotation.z+p("asa:-1").rotation.z)>.50);
  tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);
  const caixa=new Box3().setFromObject(g,true);
  assert.ok(Math.abs(caixa.min.y-.024)<.004&&caixa.max.y<.70&&luz.material.emissiveIntensity===0);
  const fim=corpo.position.clone();tocar("Morte",3.2);assert.ok(corpo.position.distanceTo(fim)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&aro.scale.x===1);
});
