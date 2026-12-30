import { test } from "node:test";
import assert from "node:assert/strict";
import { escolherModeloKart, desempenho, novaPartidaKart, DESEMPENHO_KART, type ModeloKartId } from "./kartNatalEstado.ts";

test("garagem aceita apenas modelos do catalogo e preserva a escolha valida", () => {
  const e = novaPartidaKart({ modo: "gp", pista: "verde", semente: 93, jogadores: [{ bot: null }] });
  escolherModeloKart(e, 0, "foguete");
  for (const invalido of ["constructor", "__proto__", "toString", "desconhecido", ""]) {
    escolherModeloKart(e, 0, invalido);
    assert.equal(e.karts[0].modelo, "foguete");
    assert.equal(desempenho(e.karts[0]), DESEMPENHO_KART.foguete);
  }
});

test("desempenho de estado restaurado invalido volta ao classico", () => {
  const e = novaPartidaKart({ modo: "gp", pista: "verde", semente: 93, jogadores: [{ bot: null }] });
  for (const invalido of [undefined, null, "constructor", "__proto__", "toString", "desconhecido", 2]) {
    e.karts[0].modelo = invalido as ModeloKartId;
    assert.equal(desempenho(e.karts[0]), DESEMPENHO_KART.classico);
  }
  e.karts[0].modelo = "bolha";
  assert.equal(desempenho(e.karts[0]), DESEMPENHO_KART.bolha);
});
