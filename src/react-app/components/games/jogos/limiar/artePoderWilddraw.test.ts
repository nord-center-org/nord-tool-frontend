import assert from "node:assert/strict";
import { test } from "node:test";
import { CARTAS_LIMIAR } from "../../../../utils/games/cartasLimiar.ts";
import { artePoderWilddraw } from "./artePoderWilddraw.ts";

test("os cem poderes têm arte individual e cenografia de uma disciplina",()=>{
  const artes=CARTAS_LIMIAR.map(artePoderWilddraw);
  assert.equal(artes.length,100);
  assert.equal(new Set(artes.map(a=>a.glifo.paths.join(" "))).size,100);
  assert.equal(new Set(artes.map(a=>a.semente)).size,100);
  assert.equal(new Set(artes.map(a=>a.escola)).size,9);
  for(const a of artes){
    assert.ok(a.fundo.startsWith("M"));
    assert.ok(a.centelhas.every(p=>p.x>=0&&p.x<=80&&p.y>=0&&p.y<=80&&p.r>0));
  }
});
test("arte determinística; nunca usa o RNG da partida",()=>{
  const a=CARTAS_LIMIAR[12];
  assert.deepEqual(artePoderWilddraw(a),artePoderWilddraw({...a}));
  const lua=CARTAS_LIMIAR.find(c=>c.id==="ogelo")!;
  const mariposa=CARTAS_LIMIAR.find(c=>c.id==="pgelo")!;
  const frasco=CARTAS_LIMIAR.find(c=>c.id==="tgelo")!;
  assert.deepEqual([lua,mariposa,frasco].map(c=>artePoderWilddraw(c).escola),["astro","familiar","elixir"]);
});
