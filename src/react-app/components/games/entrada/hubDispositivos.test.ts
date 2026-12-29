import test from "node:test";
import assert from "node:assert/strict";
import { HubDispositivos, aplicarCurva, aplicarCurvaEixos } from "./hubDispositivos.ts";

const pad = (index: number, id = "Controle X", connected = true) => ({ index, id, connected });

test("zona morta reescala sem salto e as curvas mudam só o meio do curso", () => {
  assert.equal(aplicarCurva(0.1), 0); assert.equal(aplicarCurva(-0.15), 0);
  assert.ok(aplicarCurva(0.16) > 0 && aplicarCurva(0.16) < 0.02);
  for (const c of ["linear", "suave", "forte"] as const) { assert.equal(aplicarCurva(1, 0.15, c), 1); assert.equal(aplicarCurva(-1, 0.15, c), -1); }
  assert.ok(aplicarCurva(0.5, 0.15, "suave") < aplicarCurva(0.5, 0.15, "linear"));
  assert.ok(aplicarCurva(0.5, 0.15, "forte") > aplicarCurva(0.5, 0.15, "linear"));
  assert.equal(aplicarCurva(Number.NaN), 0); assert.equal(aplicarCurva(3), 1);
  const [x, y] = aplicarCurvaEixos(0.12, 0.12); assert.ok(x > 0 && Math.abs(x - y) < 1e-12, "diagonal fora da zona redonda");
  assert.deepEqual(aplicarCurvaEixos(0.05, 0.05), [0, 0]); assert.deepEqual(aplicarCurvaEixos(0, 0), [0, 0]);
});

test("dois controles trocam de ordem sem trocar vagas", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0, "Azul"), pad(1, "Vermelho")]);
  const azul = hub.tokenDoIndice(0)!, vermelho = hub.tokenDoIndice(1)!;
  hub.definirVaga(azul, 0); hub.definirVaga(vermelho, 1);
  hub.atualizar([null, pad(1, "Vermelho")]);
  assert.equal(hub.indiceDoToken(azul), null);
  hub.atualizar([pad(0, "Vermelho"), pad(1, "Azul")]);
  hub.atualizar([pad(0, "Vermelho"), pad(1, "Azul")]);
  assert.equal(hub.vagaDoIndice(1), 0, "o azul voltou no índice 1 e continua na vaga 0");
  assert.equal(hub.tokenDoIndice(1), azul);
});

test("controle que cai e volta em outro índice herda token e vaga; novo modelo ganha token novo", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0), pad(1)]);
  const [a, b] = [hub.tokenDoIndice(0)!, hub.tokenDoIndice(1)!];
  assert.notEqual(a, b);
  hub.definirVaga(b, 3);
  hub.atualizar([pad(0)]);
  hub.atualizar([pad(0), null, pad(2)]);
  assert.equal(hub.tokenDoIndice(2), b); assert.equal(hub.vagaDoIndice(2), 3);
  hub.atualizar([pad(0), null, pad(2), pad(3, "Outro")]);
  assert.ok(![a, b].includes(hub.tokenDoIndice(3)!));
  hub.definirVaga(hub.tokenDoIndice(3)!, 3);
  assert.equal(hub.vagaDoToken(b), null, "uma vaga tem um controle só");
  assert.equal(hub.conectados().length, 3);
});
