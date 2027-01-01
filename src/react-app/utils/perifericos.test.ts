import { test } from "node:test";
import assert from "node:assert/strict";

import { agrupar, estado, lerPerifericos, rotuloLigacao } from "./perifericos.ts";

test("a resposta do Exe é conferida item a item", () => {
  assert.equal(lerPerifericos({}), null);
  const l = lerPerifericos([
    { tipo: "mouse", nome: " Mouse USB ", fabricante: "Logitech", ligacao: "USB", problema: 0 },
    { tipo: "impressora", nome: "x" },
    null,
    { tipo: "audio", nome: "", problema: -1 },
  ]);
  assert.deepEqual(l, [
    { tipo: "mouse", nome: "Mouse USB", fabricante: "Logitech", ligacao: "USB", problema: 0 },
    { tipo: "audio", nome: "Sem nome", fabricante: "", ligacao: "outra", problema: null },
  ]);
});

test("iguais viram um só, com os que têm problema primeiro", () => {
  const p = (nome: string, problema: number | null) => ({ tipo: "teclado" as const, nome, fabricante: "", ligacao: "USB", problema });
  const g = agrupar([p("Teclado HID", 0), p("Teclado HID", 0), p("Teclado HID", 0), p("Abnt2", 28), p("Teclado HID", null)]);
  assert.deepEqual(g.map(x => [x.nome, x.quantos, x.problema]), [["Abnt2", 1, 28], ["Teclado HID", 3, 0], ["Teclado HID", 1, null]]);
});

test("o estado sai em palavras simples", () => {
  assert.deepEqual(estado(0), { ok: true, frase: "Funcionando." });
  assert.equal(estado(28).ok, false);
  assert.equal(estado(null).ok, null);
  assert.match(estado(99).frase, /problema 99/);
  assert.equal(rotuloLigacao("Bluetooth"), "Bluetooth");
  assert.equal(rotuloLigacao("xyz"), "outra ligação");
});
