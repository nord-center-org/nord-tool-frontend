import { test } from "node:test";
import assert from "node:assert/strict";

import { lerDxf } from "./dxf.ts";
import { CAMADA_CROQUI, areaDoTraco, comprimento, croquiEmDxf, rotulo, totais, type Traco } from "./croqui.ts";

const linha: Traco = { tipo: "linha", a: { x: 0, y: 0 }, b: { x: 3, y: 4 } };
const sala: Traco = { tipo: "retangulo", a: { x: 4, y: 3 }, b: { x: 0, y: 0 } };

test("medidas da linha e do retângulo, em qualquer sentido", () => {
  assert.equal(comprimento(linha), 5);
  assert.equal(areaDoTraco(sala), 12);
  assert.equal(areaDoTraco(linha), 0);
  assert.equal(rotulo(linha, "m"), "5 m");
  assert.equal(rotulo(sala, "m"), "4 × 3 m = 12 m²");
  assert.deepEqual(totais([linha, sala, linha]), { comprimento: 10, area: 12 });
});

test("o DXF do croqui abre de novo no leitor, com a camada e a unidade", () => {
  const d = lerDxf(croquiEmDxf([linha, sala], "m", 0.2));
  assert.equal(d.unidade, "m");
  assert.deepEqual(d.camadas.map(c => c.nome), [CAMADA_CROQUI]);
  assert.equal(d.entidades.filter(e => e.tipo === "linha").length, 5, "1 linha + 4 lados");
  const textos = d.entidades.flatMap(e => (e.tipo === "texto" ? [e.texto] : []));
  assert.deepEqual(textos, ["5 m", "4 × 3 m = 12 m²"]);
  assert.equal(d.ignoradas, 0);
});

test("DXF sem unidade conhecida sai sem $INSUNITS", () => {
  assert.doesNotMatch(croquiEmDxf([linha], "", 1), /INSUNITS/);
});
