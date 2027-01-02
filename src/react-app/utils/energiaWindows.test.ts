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

test("lê o brilho dos monitores", async () => {
  const { lerBrilhos } = await import("./energiaWindows.ts");
  const l = lerBrilhos([{ monitor: 0, fisico: 0, nome: "Dell (monitor 1)", atual: 70 }, { monitor: 1, fisico: 0, nome: "Monitor 2", atual: null }, { monitor: -1, nome: "x" }]);
  assert.deepEqual(l.map(b => [b.nome, b.atual]), [["Dell (monitor 1)", 70], ["Monitor 2", null]]);
  assert.deepEqual(lerBrilhos("x"), []);
});
