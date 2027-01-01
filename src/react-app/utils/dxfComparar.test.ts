import { test } from "node:test";
import assert from "node:assert/strict";

import type { Entidade } from "./dxf.ts";
import { assinatura, comparar } from "./dxfComparar.ts";

const linha = (camada: string, ...xy: number[]): Entidade => ({ tipo: "linha", camada, fechada: false, pontos: Array.from({ length: xy.length / 2 }, (_, i) => ({ x: xy[2 * i], y: xy[2 * i + 1] })) });
const ret = (...xy: number[]): Entidade => ({ ...linha("0", ...xy), fechada: true } as Entidade);

test("a assinatura ignora sentido, ponto de partida, camada e ruído abaixo da tolerância", () => {
  assert.equal(assinatura(linha("A", 0, 0, 4, 0)), assinatura(linha("B", 4, 0, 0, 0)));
  assert.equal(assinatura(ret(0, 0, 4, 0, 4, 3, 0, 3)), assinatura(ret(4, 3, 4, 0, 0, 0, 0, 3)));
  assert.equal(assinatura(ret(0, 0, 4, 0, 4, 3, 0, 3, 0, 0)), assinatura(ret(0, 0, 4, 0, 4, 3, 0, 3)), "vértice final repetido");
  assert.equal(assinatura(linha("0", 0, 0, 1, 0)), assinatura(linha("0", 0.0001, -0.0001, 1, 0)));
  assert.notEqual(assinatura(linha("0", 0, 0, 1, 0)), assinatura(linha("0", 0, 0, 1.01, 0)));
  assert.equal(assinatura({ tipo: "arco", camada: "0", centro: { x: 0, y: 0 }, raio: 1, inicio: -90, fim: 360 }),
    assinatura({ tipo: "arco", camada: "0", centro: { x: 0, y: 0 }, raio: 1, inicio: 270, fim: 0 }));
});

test("compara duas revisões contando repetições", () => {
  const antiga = [linha("P", 0, 0, 4, 0), linha("P", 0, 0, 4, 0), linha("P", 4, 0, 4, 3), { tipo: "circulo", camada: "0", centro: { x: 1, y: 1 }, raio: 0.5 } as Entidade];
  const nova = [linha("Q", 4, 0, 0, 0), linha("P", 4, 0, 4, 3.5), { tipo: "circulo", camada: "0", centro: { x: 1, y: 1 }, raio: 0.5 } as Entidade];
  const c = comparar(antiga, nova);
  assert.equal(c.iguais.length, 2);
  assert.deepEqual(c.sairam.map(assinatura), [assinatura(linha("0", 0, 0, 4, 0)), assinatura(linha("0", 4, 0, 4, 3))]);
  assert.deepEqual(c.entraram.map(assinatura), [assinatura(linha("0", 4, 0, 4, 3.5))]);
  assert.deepEqual(comparar([], []), { iguais: [], sairam: [], entraram: [] });
});
