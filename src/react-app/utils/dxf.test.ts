import { test } from "node:test";
import assert from "node:assert/strict";

import { area, distancia, encostar, lerDxf, limites, limparTexto, pontosDoArco } from "./dxf.ts";

/** Monta um DXF mínimo a partir de pares código/valor. */
const dxf = (...secoes: (string | number)[][]) => secoes.map(s => ["0", "SECTION", ...s, "0", "ENDSEC"].join("\n")).join("\n") + "\n0\nEOF\n";

const exemplo = dxf(
  [2, "HEADER", 9, "$INSUNITS", 70, 6],
  [2, "TABLES", 0, "TABLE", 2, "LAYER", 0, "LAYER", 2, "PAREDES", 62, 1, 0, "LAYER", 2, "COTAS", 62, 3, 0, "ENDTAB"],
  [2, "ENTITIES",
    0, "LINE", 8, "PAREDES", 10, 0, 20, 0, 11, 4, 21, 0,
    0, "LWPOLYLINE", 8, "PAREDES", 70, 1, 10, 0, 20, 0, 10, 4, 20, 0, 10, 4, 20, 3, 10, 0, 20, 3,
    0, "POLYLINE", 8, "AUX", 70, 0, 0, "VERTEX", 10, 1, 20, 1, 0, "VERTEX", 10, 2, 20, 2, 0, "SEQEND",
    0, "CIRCLE", 8, "COTAS", 10, 2, 20, 2, 40, 1,
    0, "ARC", 8, "COTAS", 10, 0, 20, 0, 40, 1, 50, 0, 51, 90,
    0, "MTEXT", 8, "COTAS", 10, 1, 20, 1, 40, 0.2, 1, "{\\fArial;Sala}\\P12 m%%d",
    0, "INSERT", 8, "0", 2, "BLOCO"],
);

test("lê unidade, camadas e entidades, e conta o que ficou de fora", () => {
  const d = lerDxf(exemplo);
  assert.equal(d.unidade, "m");
  assert.deepEqual(d.camadas.map(c => [c.nome, c.cor]), [["PAREDES", 1], ["COTAS", 3], ["AUX", 7]]);
  assert.deepEqual(d.entidades.map(e => e.tipo), ["linha", "linha", "linha", "circulo", "arco", "texto"]);
  const poli = d.entidades[1];
  assert.ok(poli.tipo === "linha" && poli.fechada && poli.pontos.length === 4);
  const antiga = d.entidades[2];
  assert.ok(antiga.tipo === "linha" && antiga.pontos.length === 2 && antiga.camada === "AUX");
  const t = d.entidades[5];
  assert.ok(t.tipo === "texto" && t.texto === "Sala\n12 m°");
  assert.equal(d.ignoradas, 1);
});

test("arquivo que não é DXF em texto dá uma frase simples", () => {
  assert.throws(() => lerDxf("AutoCAD Binary DXF\r\n\u001a\u0000"), /DXF em texto/);
  assert.throws(() => lerDxf(dxf([2, "HEADER"])), /ENTITIES/);
});

test("medições de distância e área", () => {
  const ret = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }, { x: 0, y: 3 }];
  assert.equal(distancia(ret), 11);
  assert.equal(area(ret), 12);
  assert.equal(area(ret.slice(0, 2)), 0);
  assert.deepEqual(encostar({ x: 3.9, y: 0.1 }, ret, 0.5), { x: 4, y: 0 });
  assert.deepEqual(encostar({ x: 2, y: 2 }, ret, 0.5), { x: 2, y: 2 });
});

test("arco anti-horário e limites do desenho", () => {
  const a = pontosDoArco({ x: 0, y: 0 }, 1, 350, 10, 2);
  assert.ok(Math.abs(a[1].x - 1) < 1e-9 && Math.abs(a[1].y) < 1e-9, "atravessa o zero em vez de dar a volta");
  const l = limites(lerDxf(exemplo).entidades)!;
  assert.deepEqual([l.min.x, l.min.y, l.max.x, l.max.y], [0, 0, 4, 3]);
  assert.equal(limparTexto("%%c50"), "⌀50");
});
