import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Lebre: compressao, salto, pouso, investida e queda de lado",()=>{
  const g=montarMobGeada("lebre-neve"),tocar=controlarAnimacaoMob(g,"geada");
  const dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const parte=(id:string)=>{const p=g.getObjectByName("lebre-neve:"+id);assert.ok(p);return p;};
  const tronco=parte("tronco"),coxa=parte("coxa:1"),orelha=parte("orelha:-1");
  const articulacoes=[tronco,coxa,orelha,parte("pe:1"),parte("mao:-1"),parte("cabeca")];
  const pose=()=>articulacoes.map(p=>[...p.position.toArray(),...p.rotation.toArray()].map(v=>v===0?0:v));
  const neutra=pose(),box=new T.Box3(),piso=box.setFromObject(g,true).min.y;
  const altura=()=>box.setFromObject(g,true).min.y-piso;
  tocar("Caminhada",.13);assert.ok(coxa.rotation.x<-.3 && Math.abs(altura())<.002);
  tocar("Caminhada",.33);assert.ok(coxa.rotation.x>.25 && altura()>.13);
  tocar("Caminhada",.65);assert.ok(altura()<.004);
  tocar("Caminhada",dur.Caminhada);assert.deepEqual(pose(),neutra);
  tocar("Ataque",.33);assert.ok(tronco.position.z<-.26 && orelha.rotation.x>.6);
  tocar("Ataque",.55);assert.ok(tronco.position.z>.2 && altura()>.12);
  tocar("Ataque",dur.Ataque);assert.deepEqual(pose(),neutra);
  tocar("Morte",dur.Morte);assert.ok(tronco.rotation.z>1.35 && Math.abs(altura())<.002);
  assert.ok(orelha.rotation.x>1);
  const final=pose();tocar("Morte",2);assert.deepEqual(pose(),final);
  tocar(undefined);assert.deepEqual(pose(),neutra);
});
