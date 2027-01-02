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

test("parte 2: agenda só para abrir, com ou sem atalho", async () => {
  const { descreverAgenda, lerAgenda } = await import("./atalhosAcoes.ts");
  const abrir = { atalho: "", nome: "Planilha da obra", acao: { tipo: "abrir" as const, alvo: "C:\\Obra\\cronograma.xlsx" }, agenda: { hora: 7, minuto: 30, dias: [1, 2, 3, 4, 5] } };
  assert.equal(problemaDaLista([abrir]), null);
  assert.match(problemaDaLista([{ ...abrir, agenda: undefined }]) ?? "", /atalho ou de um horário/);
  assert.match(problemaDaLista([{ ...abrir, acao: { tipo: "digitar", texto: "oi" } }]) ?? "", /digitar fica no atalho/);
  assert.match(problemaDaLista([{ ...abrir, agenda: { hora: 7, minuto: 0, dias: [] } }]) ?? "", /dias/);
  assert.equal(descreverAgenda(abrir.agenda), "07:30, Seg a Sex");
  assert.equal(descreverAgenda({ hora: 18, minuto: 5, dias: [3, 0] }), "18:05, Dom, Qua");
  assert.deepEqual(lerAgenda({ hora: 7, minuto: 30, dias: [5, 1, 1, 9] }), { hora: 7, minuto: 30, dias: [1, 5] });
  assert.equal(lerAgenda({ hora: 25, minuto: 0, dias: [1] }), null);
  assert.equal(lerLista([{ ...abrir, valendo: false }])[0]?.agenda?.hora, 7);
});
