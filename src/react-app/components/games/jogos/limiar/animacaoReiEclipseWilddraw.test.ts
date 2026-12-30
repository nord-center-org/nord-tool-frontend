import test from "node:test";
import assert from "node:assert/strict";
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";
import { animacoesMob, controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { BESTIARIO_ECLIPSE } from "./bestiarioEclipse.ts";

test("Ruínas do Eclipse completas: Rei marcha no trono, conjura com quatro braços e desaba",()=>{
  assert.ok(BESTIARIO_ECLIPSE.every(m=>animacoesMob(m.id,"eclipse")&&controlarAnimacaoMob(montarMobEclipse(m.id),"eclipse")));
  const g=montarMobEclipse("rei-anel"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("rei-eclipse:"+n);assert.ok(o,n);return o;};
  const t=p("trono"),c=p("coroa"),a=p("mao:alto:1"),b=p("mao:baixo:1"),h=p("halo");assert.ok(h instanceof Mesh&&h.material instanceof MeshStandardMaterial);
  const box=()=>{g.updateWorldMatrix(true,true);return new Box3().setFromObject(g,true);};
  const piso=box().min.y,base=t.position.clone(),altura=box().max.y;
  tocar("Caminhada",.56);const ponto=a.getWorldPosition(new Vector3());assert.ok(t.rotation.z>.045);
  tocar("Caminhada",.56+dur.Caminhada);assert.ok(ponto.distanceTo(a.getWorldPosition(new Vector3()))<.001&&Math.abs(box().min.y-piso)<.002);
  tocar("Ataque",.93);const alto=a.getWorldPosition(new Vector3()),baixo=b.getWorldPosition(new Vector3());
  tocar("Ataque",1.48);assert.ok(a.getWorldPosition(new Vector3()).distanceTo(alto)>.25&&b.getWorldPosition(new Vector3()).distanceTo(baixo)>.22&&h.scale.x>1.25);
  tocar("Ataque",dur.Ataque);assert.ok(t.position.distanceTo(base)<.002&&h.scale.x===1);
  tocar("Morte",.6);assert.ok(c.rotation.z>.40);
  tocar("Morte",dur.Morte);assert.ok(box().max.y<altura*.84&&Math.abs(box().min.y-piso)<.002&&h.material.emissiveIntensity===0);
  tocar(undefined);assert.ok(t.position.distanceTo(base)<.002);
});
