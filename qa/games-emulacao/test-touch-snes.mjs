import assert from "node:assert/strict";
import test from "node:test";
import { criarEntradaToque, direcoesDoToque } from "../../public/games-player/snes/touch-controls.mjs";

test("direcional cobre os oito setores e o centro não pressiona", () => {
  assert.deepEqual(direcoesDoToque(0, 0), []);
  assert.deepEqual(direcoesDoToque(.09, -.09), []);
  assert.deepEqual(direcoesDoToque(1, 0), [7]);
  assert.deepEqual(direcoesDoToque(1, 1), [5, 7]);
  assert.deepEqual(direcoesDoToque(0, 1), [5]);
  assert.deepEqual(direcoesDoToque(-1, 1), [5, 6]);
  assert.deepEqual(direcoesDoToque(-1, 0), [6]);
  assert.deepEqual(direcoesDoToque(-1, -1), [4, 6]);
  assert.deepEqual(direcoesDoToque(0, -1), [4]);
  assert.deepEqual(direcoesDoToque(1, -1), [4, 7]);
});

test("seguir no direcional e apertar botão com outro dedo mantém ambas entradas", () => {
  const eventos = [];
  const toque = criarEntradaToque((...args) => eventos.push(args));
  toque.atualizar(1, [4, 7]);
  toque.atualizar(2, [0]);
  toque.atualizar(1, [7]);
  toque.atualizar(2, []);
  toque.atualizar(1, []);
  assert.deepEqual(eventos, [[4,true],[7,true],[0,true],[4,false],[0,false],[7,false]]);
});

test("um dedo solto não cancela outro no mesmo botão e a pausa limpa tudo", () => {
  const eventos = [];
  const toque = criarEntradaToque((...args) => eventos.push(args));
  toque.atualizar(1, [8]);
  toque.atualizar(2, [8]);
  toque.atualizar(1, []);
  assert.deepEqual(eventos, [[8,true]]);
  toque.atualizar(3, [4,7]);
  toque.soltar();
  toque.soltar();
  toque.atualizar(2, []);
  assert.deepEqual(eventos, [[8,true],[4,true],[7,true],[4,false],[7,false],[8,false]]);
});
