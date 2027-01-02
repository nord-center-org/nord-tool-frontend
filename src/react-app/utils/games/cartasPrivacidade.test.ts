import test from "node:test";
import assert from "node:assert/strict";
import { novaPartidaCartas } from "./cartas.ts";
import { quadroCartasPrivado, sorteioCartasSeguro } from "./cartasPrivacidade.ts";
const novo = () => novaPartidaCartas({ modo: "classico", semente: 7, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });

test("espelho só revela mão e escolha da vaga inclusive após fim", () => {
  const e = novo(); const segredo = "SECRETO";
  Object.assign(e, { futuro: segredo }); Object.assign(e.jogadores[1], { futuro: segredo, selecaoLote: [1], sel: 2 });
  e.vez = 1; e.comprada = e.jogadores[1].mao[0];
  for (const fim of [false, true]) {
    e.terminado = fim;
    const a = quadroCartasPrivado(e, 0), b = quadroCartasPrivado(e, 1), espectador = quadroCartasPrivado(e, -1);
    assert.deepEqual(a.jogadores[0].mao, e.jogadores[0].mao);
    assert.ok(a.jogadores[1].mao.every(c => c === "x")); assert.equal(a.jogadores[1].selecaoLote, undefined);
    assert.deepEqual(b.jogadores[1].mao, e.jogadores[1].mao); assert.deepEqual(b.jogadores[1].selecaoLote, [1]);
    assert.equal(a.comprada, null); assert.equal(b.comprada, e.comprada);
    assert.ok(espectador.jogadores.every(j => j.mao.every(c => c === "x")));
    assert.ok(a.monte.every(c => c === "x")); assert.equal("sorteio" in a, false);
    assert.ok(!JSON.stringify(a).includes(segredo)); assert.ok(!JSON.stringify(b).includes(segredo));
  }
});
test("sorteio remoto utiliza fonte fornecida e local permanece reproduzível", () => {
  let n = 0;
  const local = novo(), repetida = novo();
  assert.deepEqual(local.jogadores.map(j => j.mao), repetida.jogadores.map(j => j.mao));
  const remota = novaPartidaCartas({ modo: "classico", semente: 7, jogadores: [{ bot: null }, { bot: null }, { bot: null }], sorteioPrivado: () => (++n % 97) / 97 });
  assert.ok(n > 100); assert.notDeepEqual(remota.jogadores.map(j => j.mao), local.jogadores.map(j => j.mao));
  const f = sorteioCartasSeguro(), nums = Array.from({ length: 20 }, () => f());
  assert.ok(nums.every(x => x >= 0 && x < 1)); assert.ok(new Set(nums).size > 1);
});
