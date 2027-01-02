import { test } from "node:test";
import assert from "node:assert/strict";

import { descreverPasso, duracao, lerEstadoMacros, lerMacros, nomeTecla } from "./macrosWindows.ts";

test("lê as macros e descreve os passos", () => {
  const l = lerMacros([{ nome: "Relatório", passos: [
    { tipo: "clique", x: 120, y: 340, botao: "esquerdo", espera_ms: 500 },
    { tipo: "tecla", vk: 0x53, ctrl: true, shift: true, espera_ms: 1500 },
    { tipo: "texto", texto: "bom dia", espera_ms: 99_999 },
    { tipo: "mover", x: 1 },
  ] }, { nome: "vazia", passos: [] }]);
  assert.equal(l.length, 1);
  assert.deepEqual(l[0]?.passos.map(descreverPasso), ["Clique esquerdo em (120, 340)", "Ctrl+Shift+S", "Digitar “bom dia”"]);
  assert.equal(duracao(l[0]!), "1 min 2 s");
  assert.equal(nomeTecla(0x0d) + nomeTecla(0x73) + nomeTecla(0x31), "EnterF41");
  assert.deepEqual(lerEstadoMacros({ gravando: true, gravados: 3 }), { gravando: true, gravados: 3, repetindo: false });
});
