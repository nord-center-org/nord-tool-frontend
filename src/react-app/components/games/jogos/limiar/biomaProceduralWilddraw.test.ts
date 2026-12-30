import assert from "node:assert/strict";
import { test } from "node:test";
import { montarPlanoBioma } from "./biomaProceduralWilddraw.ts";

test("mesma semente repete traçado, terreno e marcos para reprodução",()=>{
  for (const s of [0,1,42,123456789,0xffffffff]) assert.deepEqual(montarPlanoBioma(s),montarPlanoBioma(s));
});
test("2.000 sementes distintas alteram geometria, rota e marcos, sem reaproveitar um mapa pronto",()=>{
  const vistos=new Set();
  for(let s=0;s<2_000;s++){
    const p=montarPlanoBioma(s);
    const assinatura=JSON.stringify([p.largura,p.profundidade,p.ondulacao,p.relevo,p.rota,p.marcos]);
    assert.ok(!vistos.has(assinatura));
    vistos.add(assinatura);
    assert.equal(p.rota.length,7);
    assert.ok(p.rota.every((r,i)=>Number.isFinite(r.x)&&Number.isFinite(r.z)&&(!i||r.z<p.rota[i-1].z)));
    assert.ok(p.marcos.length>=2&&p.marcos.length<=3);
    assert.ok(p.marcos.every(m=>m.porte>0&&m.variante>=0&&m.variante<=2));
  }
});
