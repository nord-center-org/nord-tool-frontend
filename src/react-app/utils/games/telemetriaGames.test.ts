import test from "node:test";
import assert from "node:assert/strict";
import { TelemetriaJogo, consentiu, definirConsentimento, marcaConsentimento, tipoTela } from "./telemetriaGames.ts";

function comArmazenamento(f: () => void) {
  const g = globalThis as { localStorage?: unknown };
  const antes = g.localStorage;
  const m = new Map<string, string>();
  g.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  try { f(); } finally { g.localStorage = antes; }
}

test("sem consentimento não guarda nada", () => {
  const t = new TelemetriaJogo("bombas", "65", "celular", () => null);
  t.fpsLido(60); t.cargaMedida(1200); t.partidaTerminou(true);
  assert.equal(t.fechar(), null);
});

test("resumo com os três números e sem dado pessoal", () => {
  const t = new TelemetriaJogo("bombas", "65", "tablet", () => "sim:1");
  for (let i = 1; i <= 100; i++) t.fpsLido(i);
  t.cargaMedida(900); t.cargaMedida(1500); t.cargaMedida(1100);
  t.partidaTerminou(false); t.partidaTerminou(true); t.partidaTerminou(false);
  const r = t.fechar();
  assert.deepEqual(r, { jogo: "bombas", versao: "65", tela: "tablet", fpsMediana: 51, fpsPior5: 6, cargaMsMediana: 1100, partidas: 3, quedas: 1 });
  assert.deepEqual(Object.keys(r!).sort(), ["cargaMsMediana", "fpsMediana", "fpsPior5", "jogo", "partidas", "quedas", "tela", "versao"]);
  assert.equal(t.fechar(), null, "zera depois de fechar");
});

test("consentimento é por conta e começa desligado", () => comArmazenamento(() => {
  assert.equal(consentiu(7), false); assert.equal(consentiu(8), false);
  definirConsentimento(7, true);
  assert.equal(consentiu(7), true);
  assert.equal(consentiu(8), false, "o sim da conta 7 não liga a 8 no mesmo aparelho");
  definirConsentimento(7, false); assert.equal(consentiu(7), false);
}));

test("duas contas no mesmo aparelho: só mede quem consentiu", () => comArmazenamento(() => {
  definirConsentimento(7, true);
  let conta = 7;
  const t = new TelemetriaJogo("bombas", "65", "celular", () => marcaConsentimento(conta));
  t.fpsLido(60);
  conta = 8;
  t.fpsLido(30); t.partidaTerminou(true);
  assert.equal(t.fechar(), null, "a troca de conta descartou a medida da 7 e a 8 não consentiu");
}));

test("revogar e consentir de novo antes de fechar descarta as medidas antigas", () => comArmazenamento(() => {
  definirConsentimento(7, true);
  const t = new TelemetriaJogo("bombas", "65", "celular", () => marcaConsentimento(7));
  t.fpsLido(10); t.partidaTerminou(true);
  definirConsentimento(7, false);
  definirConsentimento(7, true);
  t.fpsLido(60);
  assert.deepEqual(t.fechar(), { jogo: "bombas", versao: "65", tela: "celular", fpsMediana: 60, fpsPior5: 60, cargaMsMediana: null, partidas: 0, quedas: 0 });
  t.fpsLido(50); t.descartar();
  assert.equal(t.fechar(), null, "descartar na revogação zera mesmo sem nova medida");
}));

test("jogo e versão fora do formato canônico não medem nada", () => {
  for (const [jogo, versao] of [["Bombas Táticas", "65"], ["bombas", "v65 beta"], ["a".repeat(41), "65"], ["bombas", ""]]) {
    const t = new TelemetriaJogo(jogo, versao, "celular", () => "sim:1");
    t.fpsLido(60); t.partidaTerminou(false);
    assert.equal(t.fechar(), null, `${jogo} ${versao}`);
  }
  const t = new TelemetriaJogo("bombas", "65", "relogio" as never, () => "sim:1");
  t.fpsLido(60);
  assert.equal(t.fechar(), null);
});

test("tipo de tela pelo lado menor", () => {
  assert.equal(tipoTela(390, 844), "celular");
  assert.equal(tipoTela(1180, 820), "tablet");
  assert.equal(tipoTela(1920, 1080), "computador");
});
