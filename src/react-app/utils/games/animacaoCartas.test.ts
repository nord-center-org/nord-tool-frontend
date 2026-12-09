import test from "node:test";
import assert from "node:assert/strict";
import { cartasDistribuidas, interpolarCarta, UNO_ABERTURA } from "./animacaoCartas.ts";

test("o voo começa na mão, arqueia e pousa exatamente sobre o descarte", () => {
  const a={x:12,y:18,w:24,ang:.1}, b={x:100,y:80,w:36,ang:0};
  assert.deepEqual(interpolarCarta(a,b,0,23,12),a);
  assert.ok(interpolarCarta(a,b,.5,23,12).y < (a.y+b.y)/2);
  const fim=interpolarCarta(a,b,1,23,12);
  assert.deepEqual(fim,b);
});

test("distribuição alterna os assentos e termina antes de liberar a partida, até 8 pessoas", () => {
  for (const n of [2,4,8]) for (const quantidade of [5,7]) {
    assert.equal(cartasDistribuidas(0,n,quantidade).pousadas(0),0);
    const agenda=cartasDistribuidas(UNO_ABERTURA,n,quantidade);
    assert.ok(agenda.inicio(0,0) < agenda.inicio(1,0));
    assert.ok(agenda.inicio(n-1,0) < agenda.inicio(0,1));
    assert.equal(agenda.pousadas(n-1),quantidade);
    assert.equal(agenda.revelar,1);
  }
});