import {test} from "node:test";
import assert from "node:assert/strict";
import {vistaWilddraw} from "./enquadramentoWilddraw.ts";
const limites={x1:0,x2:28,y1:0,y2:18};
test("retrato preenche toda a altura e segue jogador nas extremidades",()=>{
  const v=vistaWilddraw(limites,390/844,{x:2,y:9});
  assert.equal(v.left,0);assert.equal(v.bottom,0);assert.equal(v.top,18);
  assert.ok(v.right<14);assert.ok(Math.abs((v.right-v.left)/(v.top-v.bottom)-390/844)<1e-8);
  const outro=vistaWilddraw(limites,390/844,{x:27,y:9});
  assert.equal(outro.right,28);assert.ok(outro.left>14);
});
test("paisagem preenche toda a largura, sem esticar a cena",()=>{
  const v=vistaWilddraw(limites,844/390,{x:14,y:17});
  assert.equal(v.left,0);assert.equal(v.right,28);assert.equal(v.top,18);
  assert.ok(v.bottom>0);assert.ok(Math.abs((v.right-v.left)/(v.top-v.bottom)-844/390)<1e-8);
});
