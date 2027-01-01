import test from "node:test";
import assert from "node:assert/strict";
import { H, W } from "../../../../utils/games/espacial.ts";
import { amostrarMovimentoEspacial, deltaAngularEspacial } from "./movimentoSpaceRun.ts";

test("Space Run interpolates regular motion and clamps alpha", () => {
  const a={x:2,y:3}, b={x:4,y:4};
  assert.deepEqual(amostrarMovimentoEspacial(a,b,.5),{x:3,y:3.5,salto:false,borda:false});
  assert.equal(amostrarMovimentoEspacial(a,b,-1).x,2);
  assert.equal(amostrarMovimentoEspacial(a,b,NaN).x,4);
});
test("crossing opposite borders never draws through the middle",()=>{
  for(const [a,b] of [[{x:W-.2,y:H-.2},{x:.2,y:.2}],[{x:.2,y:.2},{x:W-.2,y:H-.2}]]){
    const pos=amostrarMovimentoEspacial(a,b,.5);
    assert.equal(pos.borda,true);assert.equal(pos.salto,false);
    assert.ok(pos.x<.3||pos.x>W-.3);assert.ok(pos.y<.3||pos.y>H-.3);
  }
});
test("network correction snaps instead of sliding",()=>{
  const a={x:2,y:3},b={x:14,y:10};assert.deepEqual(amostrarMovimentoEspacial(a,b,.2),{...b,salto:true,borda:false});
});
test("heading passes through pi along its short arc",()=>{
  assert.ok(Math.abs(deltaAngularEspacial(Math.PI-.1,-Math.PI+.1)-.2)<1e-9);
});
