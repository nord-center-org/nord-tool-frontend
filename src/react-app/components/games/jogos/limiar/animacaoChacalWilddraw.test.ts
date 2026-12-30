import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Chacal de Duas Luas: espreita em quatro tempos, bote e colapso com olhos fechados",()=>{
  const g=montarMobEclipse("chacal"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("chacal:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),esq=p("pe:-1:t"),dir=p("pe:1:t"),cabeca=p("cabeca"),olho=p("olho:1"),lua=p("lua:1");
  const y=(o=corpo)=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true).min.y;};
  const chao=y(),ye=y(esq),yd=y(dir),bz=cabeca.getWorldPosition(new Vector3()).z,base=corpo.position.clone();
  tocar("Caminhada",.39);assert.ok(y(esq)>ye+.09&&Math.abs(y(dir)-yd)<.002);
  const passo=esq.getWorldPosition(new Vector3());
  tocar("Caminhada",.39+dur.Caminhada);assert.ok(esq.getWorldPosition(new Vector3()).distanceTo(passo)<.001);
  tocar("Ataque",.46);assert.ok(corpo.position.y<base.y-.085&&Math.abs(y(esq)-ye)<.002);
  tocar("Ataque",.73);assert.ok(y(esq)>ye+.18&&cabeca.getWorldPosition(new Vector3()).z>bz+.20&&lua.rotation.y>.4);
  tocar("Ataque",dur.Ataque);assert.ok(corpo.position.distanceTo(base)<.001&&p("maxilar").rotation.x===0);
  tocar("Morte",dur.Morte);assert.ok(Math.abs(y()-chao)<.003&&corpo.rotation.z<-1.30&&olho.scale.y<.06);
  const repouso=corpo.position.clone();tocar("Morte",3);assert.ok(corpo.position.distanceTo(repouso)<.001);
  tocar(undefined);assert.ok(corpo.position.distanceTo(base)<.001&&olho.scale.y===1);
});
