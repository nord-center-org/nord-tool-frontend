import { test } from "node:test";
import { strict as assert } from "node:assert";
import { eixoAnalogicoToque, validarConfig } from "./configControles.ts";
import { novaPartidaCoroa, passoCoroa } from "./coroa.ts";

test("o analógico preserva intensidade e direção, filtrando o repouso", () => {
  assert.deepEqual(eixoAnalogicoToque(0.03, -0.04), { eixoX: 0, eixoY: 0 });
  assert.deepEqual(eixoAnalogicoToque(0.56, 0), { eixoX: 0.5, eixoY: 0 });
  assert.deepEqual(eixoAnalogicoToque(3, 4), { eixoX: 0.6, eixoY: 0.8 });
});

test("base dinâmica por padrão; escolha fixa explícita preservada", () => {
  assert.equal(validarConfig({ estilo: "analogico" }).baseAnalogico, "dinamica");
  assert.equal(validarConfig({ baseAnalogico: "dinamica" }).baseAnalogico, "dinamica");
  assert.equal(validarConfig({ baseAnalogico: "fixa" }).baseAnalogico, "fixa");
  assert.equal(validarConfig({ baseAnalogico: "outro" }).baseAnalogico, "dinamica");
});

test("Usurper acelera em proporção ao deslocamento horizontal", () => {
  const criar = () => novaPartidaCoroa({ modo: "coroa", arena: "castelo", semente: 1, jogadores: [{ bot: null }] });
  const parcial = criar(), total = criar();
  const base = { direcao: "direita" as const, a: false, b: false };
  passoCoroa(parcial, [{ ...base, eixoX: 0.4, eixoY: 0 }]);
  passoCoroa(total, [{ ...base, eixoX: 1, eixoY: 0 }]);
  assert.ok(parcial.jogadores[0].vx > 0);
  assert.ok(Math.abs(parcial.jogadores[0].vx - 0.4 * total.jogadores[0].vx) < 1e-8);
});
