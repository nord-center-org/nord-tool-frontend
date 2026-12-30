import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Urso: troca de apoio, rugido, patada assimetrica e queda com peso",()=>{
  const g=montarMobGeada("urso-bruma"),tocar=controlarAnimacaoMob(g,"geada");
  const dur=animacoesMob(g.name,"geada");assert.ok(tocar&&dur);
  const parte=(id:string)=>{const p=g.getObjectByName("urso-bruma:"+id);assert.ok(p);return p;};
  const direita=parte("pata:frente:1"),esquerda=parte("pata:frente:-1"),boca=parte("boca"),corpo=parte("corpo");
  const volume=new T.Box3(),piso=volume.setFromObject(g,true).min.y,pe=(s:number)=>{g.updateMatrixWorld(true);return volume.setFromObject(parte("mao:frente:"+s),true).min.y;};
  const pos=()=>{g.updateMatrixWorld(true);return parte("mao:frente:1").getWorldPosition(new T.Vector3());};
  const inicial=pos();
  tocar("Caminhada",dur.Caminhada/4);
  assert.ok(pe(-1)>pe(1)+.10 && Math.abs(pe(1)-piso)<.002);
  tocar("Caminhada",dur.Caminhada*.75);
  assert.ok(pe(1)>pe(-1)+.10 && Math.abs(pe(-1)-piso)<.002);
  tocar("Ataque",.48);assert.ok(direita.rotation.x>esquerda.rotation.x+.75 && corpo.rotation.x<-.3);
  tocar("Ataque",.81);assert.ok(direita.rotation.x<esquerda.rotation.x-.55 && boca.rotation.x>.5);
  tocar("Ataque",dur.Ataque);assert.ok(pos().distanceTo(inicial)<.001);
  tocar("Morte",dur.Morte);assert.ok(corpo.rotation.z>.85 && Math.abs(volume.setFromObject(g,true).min.y-piso)<.002);
  const final=pos();tocar("Morte",3);assert.ok(pos().distanceTo(final)<.001);
  tocar(undefined);assert.ok(pos().distanceTo(inicial)<.001);
});
