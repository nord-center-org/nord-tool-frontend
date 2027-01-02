import { test } from "node:test";
import assert from "node:assert/strict";

import { descreverAtalho, lerLista, montarAtalho, partesAtalho, problemaDaLista, proximoLivre } from "./atalhosAcoes.ts";

test("monta, lê e descreve os atalhos", () => {
  assert.equal(montarAtalho(["Alt", "Control"], "KeyB"), "Control+Alt+KeyB");
  assert.deepEqual(partesAtalho("Control+Super+F5"), { mods: ["Control", "Super"], tecla: "F5" });
  assert.equal(descreverAtalho("Control+Alt+Digit3"), "Ctrl+Alt+3");
  assert.equal(proximoLivre([{ atalho: "Control+Alt+Shift+KeyA", nome: "a", acao: { tipo: "digitar", texto: "x" } }]), "Control+Alt+Shift+KeyB");
});

test("confere a lista e o que vem do Exe", () => {
  const ok = { atalho: "Control+Alt+KeyB", nome: "Obra", acao: { tipo: "abrir" as const, alvo: "https://nordtool.com.br" } };
  assert.equal(problemaDaLista([ok]), null);
  assert.match(problemaDaLista([ok, ok]) ?? "", /duas vezes/);
  assert.match(problemaDaLista([{ ...ok, atalho: "KeyB" }]) ?? "", /Ctrl/);
  assert.match(problemaDaLista([{ ...ok, acao: { tipo: "digitar", texto: "" } }]) ?? "", /texto/);
  const l = lerLista([{ ...ok, valendo: true }, { atalho: "x", nome: "y", acao: { tipo: "rodar" } }]);
  assert.equal(l.length, 1);
  assert.equal(l[0]?.valendo, true);
});
