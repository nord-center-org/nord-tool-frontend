import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Búfalo de Obsidiana: marcha com peso, raspa o chão, chifra e tomba de flanco",()=>{
  const g=montarMobEclipse("bufalo-eclipse"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("bufalo:"+n);assert.ok(o,n);return o;};
  const tronco=p("tronco"),esq=p("casco:-1:f"),dir=p("casco:1:f"),ponta=p("focinho"),lua=p("crescente");
  assert.ok(lua instanceof Mesh&&lua.material instanceof MeshStandardMaterial);
  const caixa=(o=tronco)=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true);};
  const chao=caixa().min.y,ye=caixa(esq).min.y,yd=caixa(dir).min.y,base=tronco.position.clone();
  tocar("Caminhada",.45);assert.ok(caixa(esq).min.y>ye+.065&&Math.abs(caixa(dir).min.y-yd)<.002);
  const apoio=esq.getWorldPosition(new Vector3());tocar("Caminhada",.45+dur.Caminhada);
  assert.ok(apoio.distanceTo(esq.getWorldPosition(new Vector3()))<.001);
  tocar("Ataque",.4);assert.ok(caixa(esq).min.y>ye+.10);
  const baixar=ponta.getWorldPosition(new Vector3());
  tocar("Ataque",1.08);const subir=ponta.getWorldPosition(new Vector3());
  assert.ok(subir.y>baixar.y+.27&&subir.z>baixar.z+.16);
  tocar("Ataque",dur.Ataque);assert.ok(tronco.position.distanceTo(base)<.003);
  tocar("Morte",dur.Morte);
  assert.ok(Math.abs(caixa().min.y-chao)<.004&&tronco.rotation.z<-1.3&&lua.material.emissiveIntensity===0);
  const repouso=tronco.position.clone();tocar("Morte",3);assert.ok(tronco.position.distanceTo(repouso)<.001);
  tocar(undefined);assert.ok(tronco.position.distanceTo(base)<.001&&lua.material.emissiveIntensity>.1);
});
