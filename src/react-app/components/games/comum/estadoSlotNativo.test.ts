import assert from "node:assert/strict";
import test from "node:test";
import { codificarEstadoNativo, criarSlotNativo, decodificarEstadoNativo } from "./estadoSlotNativo.ts";
import { rng } from "../../../utils/games/rngEstado.ts";

test("snapshot mantém números especiais, buracos de dados, ligações, coleções e sequência aleatória", () => {
  const carta = { id: 42 };
  const salvar = rng(34);
  salvar(); salvar(); salvar();
  const e = { mao: [carta], comprada: carta, bag: new Map([[1, carta]]), olhos: new Set([carta]), salvar, chaves: [Infinity, -Infinity, NaN, -0, undefined] };
  const volta = decodificarEstadoNativo(codificarEstadoNativo(e)) as typeof e;
  assert.equal(volta.comprada, volta.mao[0]);
  assert.equal(volta.bag.get(1), volta.comprada);
  assert.ok(volta.olhos.has(volta.comprada));
  assert.deepEqual(volta.chaves, e.chaves);
  assert.deepEqual(Array.from({ length: 20 }, volta.salvar), Array.from({ length: 20 }, e.salvar));
});

test("slot carrega o exato progresso salvo, não uma referência para rodada atual", () => {
  let e = { estado: { tempo: 88, jogadores: [{ x: 15 }] }, ordem: [3, 1] };
  const slot = criarSlotNativo("teste", ["duelo", "cidade"], [{ bot: null }], () => e, estado => { e = estado; });
  const salvo = JSON.parse(JSON.stringify(slot.salvar()));
  e.estado.jogadores[0].x = 27; e.estado.tempo--;
  assert.ok(slot.carregar(salvo));
  assert.deepEqual(e, { estado: { tempo: 88, jogadores: [{ x: 15 }] }, ordem: [3, 1] });
  assert.equal(slot.carregar({ ...salvo, corpo: salvo.corpo.slice(0, -1) }), false);
  assert.equal(slot.carregar({ ...salvo, config: "outra partida" }), false);
  assert.equal(e.estado.jogadores[0].x, 15);
});

test("rejeita protótipos, callbacks e payloads inválidos sem sujar a simulação", () => {
  assert.throws(() => codificarEstadoNativo({ efeito: () => 1 }));
  assert.throws(() => decodificarEstadoNativo('[["r",0],[["o",[["__proto__",true]]]]]'));
  assert.throws(() => decodificarEstadoNativo('[["r",2],[]]'));
  assert.equal(({} as { alterado?: boolean }).alterado, undefined);
});
