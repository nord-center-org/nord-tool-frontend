import test from "node:test";
import assert from "node:assert/strict";
import { TelemetriaJogo, consentiu, definirConsentimento, tipoTela } from "./telemetriaGames.ts";

test("sem consentimento não guarda nada", () => {
  const t = new TelemetriaJogo("bombas", "65", "celular", () => false);
  t.fpsLido(60); t.cargaMedida(1200); t.partidaTerminou(true);
  assert.equal(t.fechar(), null);
});

test("resumo com os três números e sem dado pessoal", () => {
  const t = new TelemetriaJogo("bombas", "65", "tablet", () => true);
  for (let i = 1; i <= 100; i++) t.fpsLido(i);
  t.cargaMedida(900); t.cargaMedida(1500); t.cargaMedida(1100);
  t.partidaTerminou(false); t.partidaTerminou(true); t.partidaTerminou(false);
  const r = t.fechar();
  assert.deepEqual(r, { jogo: "bombas", versao: "65", tela: "tablet", fpsMediana: 51, fpsPior5: 6, cargaMsMediana: 1100, partidas: 3, quedas: 1 });
  assert.deepEqual(Object.keys(r!).sort(), ["cargaMsMediana", "fpsMediana", "fpsPior5", "jogo", "partidas", "quedas", "tela", "versao"]);
  assert.equal(t.fechar(), null, "zera depois de fechar");
});

test("consentimento começa desligado e fica guardado", () => {
  const g = globalThis as { localStorage?: unknown };
  const antes = g.localStorage;
  const m = new Map<string, string>();
  g.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  try {
    assert.equal(consentiu(), false);
    definirConsentimento(true); assert.equal(consentiu(), true);
    definirConsentimento(false); assert.equal(consentiu(), false);
  } finally { g.localStorage = antes; }
});

test("tipo de tela pelo lado menor", () => {
  assert.equal(tipoTela(390, 844), "celular");
  assert.equal(tipoTela(1180, 820), "tablet");
  assert.equal(tipoTela(1920, 1080), "computador");
});
