import assert from "node:assert/strict";
import test from "node:test";
import { sortearSerieFormula } from "./microSerie.ts";

test("sorteio da Fórmula permite todas as ordens, sem repetir pistas", () => {
  const pistas = ["oficina", "cafe", "brinquedo"];
  const combinacoes = new Set<string>();
  for (const primeira of [.1, .4, .8]) {
    for (const segunda of [.1, .7]) {
      let chamadas = 0;
      const ordem = sortearSerieFormula(pistas, () => [primeira, segunda, 0][chamadas++]);
      assert.deepEqual([...ordem].sort(), [...pistas].sort());
      combinacoes.add(ordem.join(","));
    }
  }
  assert.equal(combinacoes.size, 6);
});

test("sorteia três alternativas únicas de qualquer parte do catálogo completo", () => {
  const pistas = Array.from({ length: 20 }, (_, i) => i + 1);
  assert.deepEqual(sortearSerieFormula(pistas, () => .999), [20, 1, 2]);
  const sorteadas = new Set(Array.from({length: 20}, (_, i) => sortearSerieFormula(pistas, () => (i + .5) / 20)).flat());
  assert.equal(sorteadas.size, 20);
  assert.deepEqual(sortearSerieFormula([1, 1, 1], () => 0), [1]);
});