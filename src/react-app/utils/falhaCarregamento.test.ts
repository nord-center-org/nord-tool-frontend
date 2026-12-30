import { test } from "node:test";
import assert from "node:assert/strict";
import { ehFalhaDeCarregamento } from "./falhaCarregamento.ts";

test("reconhece as mensagens de pedaço que não carregou nos navegadores", () => {
  assert.equal(ehFalhaDeCarregamento(new TypeError("Failed to fetch dynamically imported module: https://x/assets/Entrega-1.js")), true);
  assert.equal(ehFalhaDeCarregamento(new TypeError("error loading dynamically imported module")), true);
  assert.equal(ehFalhaDeCarregamento(new TypeError("Importing a module script failed.")), true);
  assert.equal(ehFalhaDeCarregamento(new Error("Unable to preload CSS for /assets/a.css")), true);
  assert.equal(ehFalhaDeCarregamento(Object.assign(new Error("x"), { name: "ChunkLoadError" })), true);
});

test("outros erros seguem como erro comum da tela", () => {
  assert.equal(ehFalhaDeCarregamento(new Error("Cannot read properties of undefined")), false);
  assert.equal(ehFalhaDeCarregamento(null), false);
  assert.equal(ehFalhaDeCarregamento("Failed to fetch dynamically imported module"), false);
});
