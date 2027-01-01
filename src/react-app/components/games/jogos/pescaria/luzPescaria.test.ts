import test from "node:test";
import assert from "node:assert/strict";
import {LUZ_PESCARIA,feixesPescaria,atenuacaoPescaria} from "./luzPescaria.ts";
test("feixes distintos por mar, contínuos, determinísticos e com orçamento fixo",()=>{
 const assinaturas=new Set<string>();
 for(const mar of ["tropical","entardecer","abissal"] as const){
  const a=feixesPescaria(mar,7);assert.equal(a.length,6);assert.deepEqual(a,feixesPescaria(mar,7));
  assinaturas.add(JSON.stringify(a));const b=feixesPescaria(mar,7.0167);
  a.forEach((f,i)=>{assert.ok(f.origem>=-.08&&f.origem<=1.08&&f.largura>0&&f.forca>0&&f.forca<1);assert.ok(Math.abs(f.origem-b[i].origem)<.002&&Math.abs(f.inclina-b[i].inclina)<.002);});
  assert.equal(atenuacaoPescaria(mar,0),1);assert.ok(atenuacaoPescaria(mar,.5)>atenuacaoPescaria(mar,1));assert.ok(LUZ_PESCARIA[mar].raio.every(x=>x>=0&&x<=255));
  assert.deepEqual(feixesPescaria(mar,NaN),feixesPescaria(mar,0));
 }
 assert.equal(assinaturas.size,3);assert.ok(atenuacaoPescaria("tropical",1)>atenuacaoPescaria("abissal",1));
});
