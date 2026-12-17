import test from "node:test";
import assert from "node:assert/strict";
import { JOGOS } from "./catalogo.ts";
import { TEMAS_ENTRADA, temaDaEntrada } from "./temasEntrada.ts";

test("cada jogo nativo do catálogo tem uma entrada editorial única", () => {
  const ambientes = new Set<string>();
  for (const jogo of JOGOS.filter(j => j.disponivel)) {
    const tema = temaDaEntrada(jogo.id);
    assert.ok(tema, jogo.id);
    assert.ok(!ambientes.has(tema.ambiente), jogo.id);
    ambientes.add(tema.ambiente);
    assert.ok(tema.chamada.length > 20, jogo.id);
    assert.equal(new Set(Object.values(tema.comandos)).size, 4, jogo.id);
  }
  assert.equal(temaDaEntrada("constructor"), undefined);
});

test("cores de destaque e luz têm contraste de texto WCAG AA nos dois fundos", () => {
  const luminancia = (hex: string) => {
    assert.match(hex, /^#[0-9a-f]{6}$/);
    const [r,g,b] = hex.slice(1).match(/../g)!.map(d => {
      const srgb = parseInt(d, 16) / 255;
      return srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4;
    });
    return .2126*r + .7152*g + .0722*b;
  };
  for (const [id,t] of Object.entries(TEMAS_ENTRADA)) {
    for (const fg of [t.corDestaque,t.corLuz]) for (const bg of [t.corFundo,t.corPainel]) {
      assert.ok((luminancia(fg)+.05)/(luminancia(bg)+.05) >= 4.5,id);
    }
  }
});
