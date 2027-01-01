import assert from "node:assert/strict";
import test from "node:test";
import { comboHudRun, rotuloHudRun } from "./hudRun.ts";

test("1945: nomes compactos reais, nomes iguais distintos, dados de login recusados", () => {
  const vagas = [{ nome: "Ana Silva" }, { nome: "Ana Costa" }, { nome: "Rui Santos" },
    { nome: "user@example.test" }, { nome: "P5", bot: "medio" }, { nome: "Helena" }];
  assert.equal(rotuloHudRun(vagas, 0, 390, 20).nome, "Ana Silva");
  assert.equal(rotuloHudRun(vagas, 1, 390, 380).nome, "Ana Costa");
  assert.equal(rotuloHudRun(vagas, 2, 390, 200).nome, "Rui");
  assert.equal(rotuloHudRun(vagas, 2, 390, 200).completo, "Rui Santos");
  assert.equal(rotuloHudRun(vagas, 3, 390, 100).nome, "Jogador");
  assert.equal(rotuloHudRun(vagas, 4, 390, 100).nome, "Computador");
  assert.equal(rotuloHudRun(vagas, 5, 390, 100).nome, "Helena");
  for (const w of [120, 390, 680]) for (const x of [0, w / 2, w]) {
    const r = rotuloHudRun(vagas, 0, w, x);
    assert.ok(r.centro - r.maximo / 2 >= 4);
    assert.ok(r.centro + r.maximo / 2 <= w - 4);
  }
});

test("1945: indicador de combo segue os ticks e expira sem modificar o estado", () => {
  const p = Object.freeze({ combo: 7, comboAte: 420 });
  assert.deepEqual(comboHudRun(p, 100), { multiplicador: 3, restante: 6, fracao: 1 });
  assert.deepEqual(comboHudRun(p, 260), { multiplicador: 3, restante: 3, fracao: .5 });
  assert.equal(comboHudRun(p, 419).restante, 1);
  assert.deepEqual(comboHudRun(p, 420), { multiplicador: 1, restante: 0, fracao: 0 });
  assert.deepEqual(comboHudRun({}, 100), { multiplicador: 1, restante: 0, fracao: 0 });
  assert.equal(comboHudRun({ combo: 99, comboAte: 200 }, 100).multiplicador, 5);
});
