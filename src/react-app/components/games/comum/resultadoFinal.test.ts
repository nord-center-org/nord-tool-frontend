import test from "node:test";
import assert from "node:assert/strict";
import { campeaoDaPartida } from "./resultadoFinal.ts";

test("pilotos de partida avulsa conservam a meta de vitórias", () => {
  assert.equal(campeaoDaPartida([2, 1], 3, { vencedor: 0 }, false), -1);
  assert.equal(campeaoDaPartida([2, 3], 3, { vencedor: 1 }, false), 1);
});
test("uma rodada de Copa registra o vencedor mesmo com meta maior", () => {
  assert.equal(campeaoDaPartida([0, 1], 3, { vencedor: 1 }, true), 1);
  assert.equal(campeaoDaPartida([0, 0], 3, { vencedor: null }, true), -1);
});
test("motor definitivo conserva sua decisão de vitória, derrota ou equipe", () => {
  assert.equal(campeaoDaPartida([0, 1], 3, { vencedor: 1, definitiva: true }, false), 1);
  assert.equal(campeaoDaPartida([1, 0], 1, { vencedor: null, definitiva: true }, false), -1);
  assert.equal(campeaoDaPartida([0, 1, 0, 1], 3, { vencedor: null, definitiva: true, time: 1 }, false), 1);
});
test("sem fim ou vaga inválida não inventa campeão", () => {
  assert.equal(campeaoDaPartida([3, 0], 3, null, false), -1);
  assert.equal(campeaoDaPartida([0, 0], 1, { vencedor: 9 }, true), -1);
});
