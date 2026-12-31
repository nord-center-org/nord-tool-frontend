import { test } from "node:test";
import assert from "node:assert/strict";
import { disparoMenu, notaFoco } from "./navegacaoGamepadCentral.ts";

test("o foco favorece elementos alinhados e nunca anda na direção oposta", () => {
  const o = { left: 100, top: 100, width: 50, height: 40 };
  const direita = { ...o, left: 180 };
  const diagonal = { ...o, left: 150, top: 160 };
  assert.ok(notaFoco(o, direita, "direita") < notaFoco(o, diagonal, "direita"));
  assert.equal(notaFoco(o, direita, "esquerda"), Infinity);
  assert.equal(notaFoco(o, o, "baixo"), Infinity);
  assert.equal(notaFoco(o, { ...o, top: 30 }, "cima"), 70);
});
test("A/B não repetem; direcional tem espera e intervalo", () => {
  const inicio = disparoMenu(undefined, 100, true);
  assert.equal(inicio.disparar, true);
  assert.equal(disparoMenu(inicio.estado, 479, true).disparar, false);
  const repetiu = disparoMenu(inicio.estado, 480, true);
  assert.equal(repetiu.disparar, true);
  assert.equal(disparoMenu(repetiu.estado, 589, true).disparar, false);
  assert.equal(disparoMenu(repetiu.estado, 590, true).disparar, true);
  assert.equal(disparoMenu(inicio.estado, 1000, false).disparar, false);
});
