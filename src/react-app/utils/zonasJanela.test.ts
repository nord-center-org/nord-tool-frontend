import { test } from "node:test";
import assert from "node:assert/strict";

import { DESENHOS, lerAreas, lerJanelas, montarPedidos, nomeDoMonitor } from "./zonasJanela.ts";

test("os desenhos cabem no monitor e não se sobrepõem na largura total", () => {
  for (const d of DESENHOS) {
    for (const z of d.zonas) assert.ok(z.x >= 0 && z.y >= 0 && z.x + z.l <= 1 + 1e-9 && z.y + z.a <= 1 + 1e-9 && z.l >= 0.1 && z.a >= 0.1, d.id);
    const area = d.zonas.reduce((s, z) => s + z.l * z.a, 0);
    assert.ok(Math.abs(area - 1) < 1e-9, d.id);
  }
});

test("lê janelas e monitores e monta o pedido sem repetir janela", () => {
  const janelas = lerJanelas([{ id: 11, titulo: "Planilha", programa: "excel.exe", processo: 5 }, { id: 12, titulo: "Site", processo: 6 }, { id: 0, titulo: "x", processo: 1 }, { id: 13, processo: 2 }]);
  assert.deepEqual(janelas.map(j => j.id), [11, 12]);
  const areas = lerAreas([{ indice: 0, principal: true, x: 0, y: 0, largura: 1920, altura: 1040 }, { indice: 1, largura: 0, altura: 10 }]);
  assert.equal(areas.length, 1);
  assert.equal(nomeDoMonitor(areas[0]), "Monitor 1 (principal) · 1920×1040");
  const p = montarPedidos(DESENHOS[0], 0, [11, 11], janelas);
  assert.deepEqual(p, [{ janela: 11, processo: 5, monitor: 0, zona: { x: 0, y: 0, l: 0.5, a: 1 } }]);
  assert.equal(montarPedidos(DESENHOS[0], 0, [null, 99], janelas).length, 0);
});
