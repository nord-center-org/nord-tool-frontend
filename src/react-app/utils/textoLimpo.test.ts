import { test } from "node:test";
import assert from "node:assert/strict";

import { CHAVE, PADRAO, atalhoValido, expandir, guardarAtalhos, lerAtalhos, limpar, salvarAtalho, type Atalho } from "./textoLimpo.ts";

test("a limpeza padrão tira espaço duro, invisíveis e espaços a mais, e mantém as quebras", () => {
  assert.equal(limpar("  Olá\u00a0\u00a0mundo\u200b  \r\n\r\n\r\n\tsegunda   linha  "), "Olá mundo\n\nsegunda linha");
});

test("juntar as linhas cortadas de PDF em parágrafos, ou tudo numa linha", () => {
  const pdf = "O concreto deve ser\nlançado em camadas de\nno máximo 50 cm.\n\nVibrar cada cama-\nda com cuidado.";
  assert.equal(limpar(pdf, { ...PADRAO, quebras: "paragrafos" }), "O concreto deve ser lançado em camadas de no máximo 50 cm.\n\nVibrar cada camada com cuidado.");
  assert.equal(limpar("a\nb\n\nc", { ...PADRAO, quebras: "uma-linha" }), "a b c");
});

test("aspas retas e maiúsculas", () => {
  assert.equal(limpar("“Viga” – ‘V3’…", { ...PADRAO, aspas: true }), "\"Viga\" - 'V3'...");
  assert.equal(limpar("ÁGUA fria. nova frase!\nlinha", { ...PADRAO, caixa: "frase" }), "Água fria. Nova frase!\nLinha");
  assert.equal(limpar("ação", { ...PADRAO, caixa: "maiusculas" }), "AÇÃO");
});

test("atalhos: validar, guardar, expandir só a palavra inteira", () => {
  assert.equal(atalhoValido(";end"), true);
  assert.equal(atalhoValido("end"), false);
  assert.equal(atalhoValido("; e"), false);
  let lista: Atalho[] = [];
  const r1 = salvarAtalho(lista, { atalho: ";end", texto: "Rua A, 10" });
  assert.ok(Array.isArray(r1)); lista = r1;
  const r2 = salvarAtalho(lista, { atalho: ";end2", texto: "Rua B, 20" });
  assert.ok(Array.isArray(r2)); lista = r2;
  assert.equal(typeof salvarAtalho(lista, { atalho: "x", texto: "y" }), "string");
  assert.equal(expandir("Entregar em ;end2 ou ;END. Não mexe em a;end nem ;endx.", lista), "Entregar em Rua B, 20 ou Rua A, 10. Não mexe em a;end nem ;endx.");
  const mem = new Map<string, string>();
  const arm = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  guardarAtalhos(arm, lista);
  assert.deepEqual(lerAtalhos(arm), lista);
  mem.set(CHAVE, JSON.stringify([{ atalho: "ruim", texto: "x" }, { atalho: ";ok", texto: "y" }]));
  assert.deepEqual(lerAtalhos(arm), [{ atalho: ";ok", texto: "y" }]);
});
