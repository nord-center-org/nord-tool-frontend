import assert from "node:assert/strict";
import test from "node:test";
import { DURACAO_PROMO, LARGURA_PROMO, ALTURA_PROMO, MODELOS_PROMO, formatoPromo, indiceCenaPromo, quebrarTexto } from "./marketingPromo.ts";

test("o vídeo vertical chega à última cena antes de terminar", () => {
  assert.equal(LARGURA_PROMO / ALTURA_PROMO, 9 / 16);
  assert.deepEqual([-1, 0, 3.199, 3.2, 6.6, 10, 13.4, DURACAO_PROMO].map(indiceCenaPromo), [0, 0, 0, 1, 2, 3, 4, 4]);
  assert.equal(indiceCenaPromo(Number.NaN), 0);
  assert.ok(new Set(MODELOS_PROMO.map(m => m.gancho)).size >= 3);
});

test("quebra por palavras e divide texto longo para manter legibilidade", () => {
  const medir = (s: string) => s.length;
  assert.deepEqual(quebrarTexto("  Planilha e   PDF   ", 10, medir), ["Planilha e", "PDF"]);
  assert.deepEqual(quebrarTexto("abcdefghijkl", 5, medir), ["abcde", "fghij", "kl"]);
  assert.deepEqual(quebrarTexto("     ", 5, medir), []);
});

test("prefere MP4 e nunca promete um formato não suportado", () => {
  assert.equal(formatoPromo(t => ["video/webm", "video/mp4"].includes(t)), "video/mp4");
  assert.equal(formatoPromo(t => t === "video/webm"), "video/webm");
  assert.equal(formatoPromo(() => false), null);
});
