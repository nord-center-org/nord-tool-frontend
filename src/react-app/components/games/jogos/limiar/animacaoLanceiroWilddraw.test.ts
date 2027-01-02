import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Lanceiro: lâminas alternam apoio, estocada projeta a ponta e a queda termina de lado",()=>{
  const g=montarMobGeada("lanceiro-pista"),tocar=controlarAnimacaoMob(g,"geada"),dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName(g.name+":"+n);assert.ok(o,n);return o;};
  const caixa=new Box3(),piso=caixa.setFromObject(g,true).min.y;
  const pe=(s:number)=>{g.updateMatrixWorld(true);return caixa.setFromObject(p("patim:"+s),true).min.y;};
  const ponta=()=>{g.updateMatrixWorld(true);return caixa.setFromObject(p("lanca"),true).max.z;};
  const dir=pe(1),esq=pe(-1),inicio=ponta(),manto=p("manto"),pos=()=>manto.getWorldPosition(new Vector3());
  const ombro=p("ombro:1");
  tocar("Caminhada",dur.Caminhada/4);assert.ok(pe(1)-dir>.08&&Math.abs(pe(-1)-esq)<.004);
  tocar("Caminhada",dur.Caminhada*.75);assert.ok(pe(-1)-esq>.08&&Math.abs(pe(1)-dir)<.004);
  tocar("Ataque",.44);assert.ok(ombro.rotation.x>.27);
  const armado=ponta();
  tocar("Ataque",.66);assert.ok(ombro.rotation.x<-.62&&ponta()>armado+.55);
  tocar("Ataque",dur.Ataque);assert.ok(Math.abs(ponta()-inicio)<.002);
  tocar("Morte",dur.Morte);
  assert.ok(p("base").rotation.z>1.4&&Math.abs(caixa.setFromObject(g,true).min.y-piso)<.003);
  const fim=pos();tocar("Morte",4);assert.ok(pos().distanceTo(fim)<.001);
  tocar(undefined);assert.ok(Math.abs(ponta()-inicio)<.002);
});
