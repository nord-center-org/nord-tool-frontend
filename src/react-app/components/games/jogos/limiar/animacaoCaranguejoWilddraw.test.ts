import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Caranguejo alterna tripés, arma a pinça dominante e tomba até apoiar de lado",()=>{
  const g=montarMobGeada("caranguejo-tanque"),tocar=controlarAnimacaoMob(g,"geada");
  const dur=animacoesMob(g.name,"geada");assert.ok(tocar&&dur);
  const parte=(n:string)=>{const o=g.getObjectByName(g.name+":"+n);assert.ok(o,n);return o;};
  const casco=parte("casco"),dir=parte("braco:1"),esq=parte("braco:-1"),pin=parte("pinca:1:-1");
  const caixa=new Box3(),piso=caixa.setFromObject(g,true).min.y,posa=()=>{g.updateMatrixWorld(true);return pin.getWorldPosition(new Vector3());};
  const pe=(n:string)=>caixa.setFromObject(parte("perna:"+n),true).min.y;
  const origem=posa();
  tocar("Caminhada",dur.Caminhada/4);
  assert.ok(pe("-1:0")-pe("1:0")>.09 && casco.position.x>.05);
  tocar("Caminhada",dur.Caminhada*.75);
  assert.ok(pe("1:0")-pe("-1:0")>.09 && casco.position.x<-.05);
  tocar("Ataque",.49);assert.ok(pin.rotation.y<-.48 && dir.rotation.x>.38);
  tocar("Ataque",.74);assert.ok(pin.rotation.y>.15 && dir.rotation.x<-.29 && Math.abs(esq.rotation.x)<.09);
  tocar("Ataque",dur.Ataque);assert.ok(posa().distanceTo(origem)<.001);
  tocar("Morte",dur.Morte);assert.ok(casco.rotation.z>1.5 && Math.abs(caixa.setFromObject(g,true).min.y-piso)<.002);
  const final=posa();tocar("Morte",3);assert.ok(posa().distanceTo(final)<.001);
  tocar(undefined);assert.ok(posa().distanceTo(origem)<.001);
});
