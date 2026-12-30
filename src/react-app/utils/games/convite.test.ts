import test from "node:test";
import assert from "node:assert/strict";
import { compartilharConvite, linkWhatsApp, montarConvite } from "./convite.ts";

const c = montarConvite("https://nord.exemplo", "AB2C", "Four Colors");

test("convite leva o link do QR e o código de reserva", () => {
  assert.equal(c.url, "https://nord.exemplo/gestao/games/controle?sala=AB2C");
  assert.match(c.texto, /AB2C/);
  assert.equal(c.titulo, "Four Colors no NordTool");
});

test("link do WhatsApp com a mensagem codificada", () => {
  const l = linkWhatsApp(c);
  assert.ok(l.startsWith("https://wa.me/?text="));
  assert.equal(decodeURIComponent(l.slice("https://wa.me/?text=".length)), `${c.texto} ${c.url}`);
});

test("compartilhar, cancelar, copiar ou sem suporte", async () => {
  assert.equal(await compartilharConvite(c, { share: async () => {} }), "compartilhado");
  const abortou = Object.assign(new Error("x"), { name: "AbortError" });
  assert.equal(await compartilharConvite(c, { share: async () => { throw abortou; } }), "cancelado");
  let copiado = "";
  assert.equal(await compartilharConvite(c, { share: async () => { throw new Error("negado"); }, clipboard: { writeText: async t => { copiado = t; } } }), "copiado");
  assert.ok(copiado.endsWith(c.url));
  assert.equal(await compartilharConvite(c, {}), "sem-suporte");
});
