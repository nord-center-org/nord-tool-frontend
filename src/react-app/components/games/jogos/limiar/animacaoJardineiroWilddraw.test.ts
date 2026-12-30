import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Jardineiro: botas com apoio alternado, pá armada, impacto e caldeira apagada ao cair",()=>{
  const g=montarMobGeada("jardineiro-estufa"),tocar=controlarAnimacaoMob(g,"geada");
  const dur=animacoesMob(g.name,"geada");assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName(g.name+":"+n);assert.ok(o,n);return o;};
  const caixa=new Box3(),piso=caixa.setFromObject(g,true).min.y,pe=(s:number)=>{g.updateMatrixWorld(true);return caixa.setFromObject(p("bota:"+s),true).min.y;};
  const luz=p("lente").children[0].children[0];assert.ok(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial);
  const inicial=luz.material.emissiveIntensity,braco=p("ombro:1"),chassi=p("chassi");
  const pos=()=>p("punho:1").getWorldPosition(new Vector3()),origem=pos();
  const apoioE=pe(-1),apoioD=pe(1);
  tocar("Caminhada",dur.Caminhada/4);assert.ok(pe(-1)-apoioE>.075&&Math.abs(pe(1)-apoioD)<.003);
  tocar("Caminhada",dur.Caminhada*.75);assert.ok(pe(1)-apoioD>.075&&Math.abs(pe(-1)-apoioE)<.003);
  tocar("Ataque",.58);assert.ok(braco.rotation.x<-1.4&&luz.material.emissiveIntensity>inicial*1.8);
  const cima=pos();
  tocar("Ataque",.88);assert.ok(braco.rotation.x>.25&&pos().y<cima.y-.18);
  tocar("Ataque",dur.Ataque);assert.ok(pos().distanceTo(origem)<.001);
  tocar("Morte",dur.Morte);
  assert.ok(chassi.rotation.x>1&&luz.material.emissiveIntensity===0&&Math.abs(caixa.setFromObject(g,true).min.y-piso)<.002);
  const parado=pos();tocar("Morte",4);assert.ok(pos().distanceTo(parado)<.001);
  tocar(undefined);assert.ok(pos().distanceTo(origem)<.001&&luz.material.emissiveIntensity===inicial);
});
