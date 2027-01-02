import { test } from "node:test";
import assert from "node:assert/strict";

import { fraseNaoDormir, lerEnergia } from "./energiaWindows.ts";

test("lê os planos com GUID válido e o não dormir", () => {
  const e = lerEnergia({ planos: [{ id: "381b4222-f694-41f0-9685-ff5bb260df2e", nome: "Equilibrado", ativo: true }, { id: "x", nome: "Ruim" }, { id: "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c", nome: "" }], nao_dormir: true, ate: 0 });
  assert.deepEqual(e.planos.map(p => [p.nome, p.ativo]), [["Equilibrado", true], ["Plano sem nome", false]]);
  assert.equal(fraseNaoDormir(e), "Ligado até você desligar.");
  assert.equal(fraseNaoDormir({ ...e, ate: Date.UTC(2027, 0, 2, 17, 30) / 1000 }, "America/Sao_Paulo"), "Ligado até 14:30.");
  assert.match(fraseNaoDormir(lerEnergia(null)), /Desligado/);
});
