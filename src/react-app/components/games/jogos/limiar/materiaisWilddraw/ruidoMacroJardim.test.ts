import test from "node:test";
import assert from "node:assert/strict";
import {criarRuidoMacroJardim,pixelsRuidoMacroJardim} from "./ruidoMacroJardim.ts";

test("Material macro: mesmos seeds reproduzem textura, seeds diferentes variam",()=>{
  const a=pixelsRuidoMacroJardim(99),b=pixelsRuidoMacroJardim(99),c=pixelsRuidoMacroJardim(102);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a,c);
  assert.equal(a.length,64*64*4);
  assert.ok(new Set(a).size>20);
  for(let i=0;i<a.length;i+=4){assert.equal(a[i],a[i+1]);assert.equal(a[i],a[i+2]);assert.equal(a[i+3],255);}
});
test("Material macro: periodicidade e continuidade em ambas as bordas",()=>{
  const ruido=criarRuidoMacroJardim(7);
  for(let i=0;i<20;i++){
    const t=i/20;
    assert.ok(Math.abs(ruido(t,.3)-ruido(t+1,-.7))<1e-9);
    assert.ok(Math.abs(ruido(1-1e-5,t)-ruido(1e-5,t))<.001);
    assert.ok(Math.abs(ruido(t,1-1e-5)-ruido(t,1e-5))<.001);
  }
});
test("Material macro: orcamento de memoria limitado",()=>{
  for(const n of [0,7,129,64.5])assert.throws(()=>pixelsRuidoMacroJardim(99,n));
  assert.equal(pixelsRuidoMacroJardim(99,8).length,256);
});
