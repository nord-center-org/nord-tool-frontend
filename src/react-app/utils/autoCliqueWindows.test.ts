import { test } from "node:test";
import assert from "node:assert/strict";

import { lerConfig, lerEstado, ritmo } from "./autoCliqueWindows.ts";

test("confere a configuração e o estado que vêm do Exe", () => {
  assert.deepEqual(lerConfig({ intervalo_ms: 5, botao: "lateral", duplo: "sim", limite: -3 }), { intervalo_ms: 20, botao: "esquerdo", duplo: false, limite: 0 });
  assert.deepEqual(lerConfig({ intervalo_ms: 250.4, botao: "direito", duplo: true, limite: 50 }), { intervalo_ms: 250, botao: "direito", duplo: true, limite: 50 });
  const e = lerEstado({ config: { intervalo_ms: 1000 }, rodando: true, feitos: 12, atalho: true });
  assert.equal(e.rodando && e.atalho, true);
  assert.equal(e.tecla, "Control+Alt+KeyK");
  assert.equal(lerEstado({ tecla: "Shift+F8" }).tecla, "Shift+F8");
  assert.equal(e.feitos, 12);
  assert.equal(lerEstado(null).rodando, false);
});

test("mostra o ritmo em palavras", () => {
  assert.equal(ritmo(100), "10 cliques por segundo");
  assert.equal(ritmo(300), "3,3 cliques por segundo");
  assert.equal(ritmo(1000), "1 clique por segundo");
  assert.equal(ritmo(2500), "1 clique a cada 2,5 segundos");
});

test("parte 2: lê os pontos marcados", async () => {
  const { lerPontos } = await import("./autoCliqueWindows.ts");
  assert.deepEqual(lerPontos([[10, 20], [-1920, 5], [1.5, 2], "x", [1]]), [[10, 20], [-1920, 5]]);
  assert.deepEqual(lerEstado({ pontos: [[1, 2]] }).pontos, [[1, 2]]);
  assert.deepEqual(lerPontos(Array.from({ length: 25 }, (_, i) => [i, i])).length, 20);
});
