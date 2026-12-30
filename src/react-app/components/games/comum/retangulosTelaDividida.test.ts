import { test } from "node:test";
import assert from "node:assert/strict";
import { retangulosTelaDividida, validarCatalogosTelaDividida } from "./retangulosTelaDividida.ts";

test("montagem oculta e caixas sem área útil não produzem viewports", () => {
  for (const n of [0, 1, 2, 3, 4]) {
    assert.equal(retangulosTelaDividida(0, 768, n), null);
    assert.equal(retangulosTelaDividida(1366, 0, n), null);
  }
  assert.equal(retangulosTelaDividida(1, 768, 2), null);
  assert.equal(retangulosTelaDividida(1366, 1, 4), null);
  assert.deepEqual(retangulosTelaDividida(2, 2, 4), [{x:0,y:0,w:1,h:1},{x:1,y:0,w:1,h:1},{x:0,y:1,w:1,h:1},{x:1,y:1,w:1,h:1}]);
});
test("cada viewport fica dentro da caixa, inclusive dimensões ímpares e volta após ocultar", () => {
  for (const [w,h] of [[1366,768],[390,844],[137,81],[5,3]]) for (const n of [1,2,3,4]) {
    const rets=retangulosTelaDividida(w,h,n)!;
    assert.equal(rets.length,n<=2?n:4);
    for (const r of rets) { assert.ok(r.w>=1&&r.h>=1&&r.x>=0&&r.y>=0&&r.x+r.w<=w&&r.y+r.h<=h); }
  }
  assert.equal(retangulosTelaDividida(0,0,3),null);
  assert.deepEqual(retangulosTelaDividida(1366,768,2),[{x:0,y:0,w:681,h:768},{x:685,y:0,w:681,h:768}]);
});
test("catálogos vazios falham antes da montagem com diagnóstico claro", () => {
  assert.throws(()=>validarCatalogosTelaDividida(0),/veículo/);
  assert.throws(()=>validarCatalogosTelaDividida(1,0),/cenário/);
  assert.doesNotThrow(()=>validarCatalogosTelaDividida(1));
  assert.doesNotThrow(()=>validarCatalogosTelaDividida(3,2));
});
