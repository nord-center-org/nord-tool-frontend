import { test } from "node:test";
import assert from "node:assert/strict";
import { contarLicencas, filtrarCreditos, lerCreditos } from "./creditos.ts";

const lista = [
  { origem: "npm" as const, nome: "react", versao: "19.0.0", licenca: "MIT" },
  { origem: "npm" as const, nome: "jszip", versao: "3.10.2", licenca: "(MIT OR GPL-3.0-or-later)" },
  { origem: "cargo" as const, nome: "keyring", versao: "3.6.0", licenca: "MIT OR Apache-2.0" },
  { origem: "npm" as const, nome: "three", versao: "0.180.0", licenca: "MIT" },
];

test("lê o JSON do build e recusa formato estranho", () => {
  assert.deepEqual(lerCreditos({ geradoEm: "2026-12-31", dependencias: lista })?.dependencias.length, 4);
  assert.equal(lerCreditos(null), null);
  assert.equal(lerCreditos({ geradoEm: "2026-12-31" }), null);
  assert.equal(lerCreditos({ geradoEm: "2026-12-31", dependencias: [{ origem: "pip", nome: "x", versao: "1", licenca: "MIT" }] }), null);
  assert.equal(lerCreditos({ geradoEm: "2026-12-31", dependencias: [{ origem: "npm", nome: 1, versao: "1", licenca: "MIT" }] }), null);
});

test("filtra por nome e licença com várias palavras", () => {
  assert.deepEqual(filtrarCreditos(lista, "").length, 4);
  assert.deepEqual(filtrarCreditos(lista, "REACT").map(d => d.nome), ["react"]);
  assert.deepEqual(filtrarCreditos(lista, "mit apache").map(d => d.nome), ["keyring"]);
});

test("conta as licenças da mais usada para a menos", () => {
  assert.deepEqual(contarLicencas(lista)[0], ["MIT", 2]);
  assert.equal(contarLicencas(lista).length, 3);
});
