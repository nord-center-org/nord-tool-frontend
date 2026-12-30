import assert from "node:assert/strict";
import { test } from "node:test";
import { Box3, Mesh, Vector3 } from "three";
import { BESTIARIO_JARDIM } from "./bestiarioJardim.ts";
import { descartarModelo, montarMobJardim } from "./modeloBestiarioJardim.ts";

test("Jardim tem 11 fichas únicas e todas as categorias pedidas",()=>{
  assert.equal(BESTIARIO_JARDIM.length,11);
  assert.equal(new Set(BESTIARIO_JARDIM.map(m=>m.id)).size,11);
  assert.deepEqual(Object.fromEntries(["simples","forte","distancia","elite","suporte","subchefe","chefe"].map(k=>[k,BESTIARIO_JARDIM.filter(m=>m.classe===k).length])),
    {simples:3,forte:3,distancia:1,elite:1,suporte:1,subchefe:1,chefe:1});
});

test("cada mob tem silhueta própria, malha finita e orçamento de prévia",()=>{
  const silhuetas=new Set<string>();
  for(const mob of BESTIARIO_JARDIM){
    const g=montarMobJardim(mob.id),caixa=new Box3().setFromObject(g);
    assert.equal(g.name,mob.id);
    const s=caixa.getSize(new Vector3()).toArray();
    assert.ok(s.every(x=>Number.isFinite(x)&&x>.20),mob.id);
    assert.ok(mob.id==="mariposa"?caixa.min.y>.4:Math.abs(caixa.min.y)<.18,mob.id);
    silhuetas.add(s.map(x=>x.toFixed(2)).join(","));
    let triangulos=0;
    g.traverse(o=>{if(o instanceof Mesh){
      const p=o.geometry.getAttribute("position");
      assert.ok(p.array.every(Number.isFinite));
      triangulos+=(o.geometry.index?.count??p.count)/3;
    }});
    assert.ok(triangulos>1500&&triangulos<24500,`${mob.id}: ${triangulos}`);
    descartarModelo(g);
  }
  assert.equal(silhuetas.size,11);
});
