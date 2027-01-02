import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Juiz: botas alternadas, crescentes em arco lateral e colapso em dois tempos",()=>{
  const g=montarMobEclipse("juiz-crepusculo"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("juiz:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),bota=p("bota:-1"),par=p("bota:1"),lamina=p("lamina");
  assert.ok(lamina instanceof Mesh&&lamina.material instanceof MeshStandardMaterial);
  const caixa=(o=corpo)=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true);};
  const piso=caixa().min.y,y1=caixa(bota).min.y,y2=caixa(par).min.y,base=corpo.position.clone();
  tocar("Caminhada",.41);assert.ok(caixa(bota).min.y>y1+.09&&Math.abs(caixa(par).min.y-y2)<.002);
  const passo=bota.getWorldPosition(new Vector3());tocar("Caminhada",.41+dur.Caminhada);
  assert.ok(passo.distanceTo(bota.getWorldPosition(new Vector3()))<.001);
  tocar("Ataque",.57);const preparado=lamina.getWorldPosition(new Vector3());assert.ok(lamina.material.emissiveIntensity>.8);
  tocar("Ataque",.89);const golpe=lamina.getWorldPosition(new Vector3());
  assert.ok(preparado.x-golpe.x>.40&&golpe.z-preparado.z>.18);
  tocar("Ataque",dur.Ataque);assert.ok(corpo.position.distanceTo(base)<.001);
  tocar("Morte",.64);assert.ok(p("joelho:-1").rotation.x>.5&&Math.abs(corpo.rotation.z)<.04);
  tocar("Morte",dur.Morte);assert.ok(caixa().max.y<1.3&&Math.abs(caixa().min.y-piso)<.004&&lamina.material.emissiveIntensity===0);
  const fim=corpo.position.clone();tocar("Morte",3.5);assert.ok(corpo.position.distanceTo(fim)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001);
});
