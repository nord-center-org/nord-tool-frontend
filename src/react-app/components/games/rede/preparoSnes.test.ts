import assert from "node:assert/strict";
import { test } from "node:test";
import { falhaAoPrepararSnes } from "./preparoSnes.ts";

test("a entrada fria do convidado não encerra aos 14 segundos", () => {
  assert.equal(falhaAoPrepararSnes(16_000, 0, true, null, false), null);
  assert.equal(falhaAoPrepararSnes(34_000, 0, true, 18_000, false), null);
  assert.equal(falhaAoPrepararSnes(94_000, 0, true, 18_000, true), null);
});

test("rede, janela e núcleo têm limites independentes", () => {
  assert.match(falhaAoPrepararSnes(20_000, 0, false, 0, true) ?? "", /sala não respondeu/);
  assert.match(falhaAoPrepararSnes(40_000, 0, true, null, false) ?? "", /player.*não carregou/);
  assert.match(falhaAoPrepararSnes(107_000, 0, true, 32_000, false) ?? "", /preparar o cartucho/);
});
