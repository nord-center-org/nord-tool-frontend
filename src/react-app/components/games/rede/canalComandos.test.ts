import test from "node:test";
import assert from "node:assert/strict";
import { EmissorComandos, ReceptorComandos, lerPacote } from "./canalComandos.ts";

const solto = { x: null, a: false, b: false, p: false };

test("descarta pacote velho ou repetido e fica com o último estado", () => {
  const em = new EmissorComandos(), rc = new ReceptorComandos();
  const p1 = em.pacote({ ...solto, x: "cima" }), p2 = em.pacote({ ...solto, x: "baixo" });
  assert.deepEqual(rc.receber(p2), [p2.e]);
  assert.deepEqual(rc.receber(p1), [], "chegou fora de ordem");
  assert.deepEqual(rc.receber(p2), [], "repetido");
});

test("aperto rápido perdido entre pacotes vira um aperto e uma soltura", () => {
  const em = new EmissorComandos(), rc = new ReceptorComandos();
  rc.receber(em.pacote(solto));
  em.pacote({ ...solto, a: true }); // perdido
  const p = em.pacote(solto);
  assert.deepEqual(rc.receber(p), [{ ...solto, a: true }, solto]);
  assert.deepEqual(rc.receber(em.pacote({ ...solto, a: true })), [{ ...solto, a: true }], "aperto que chegou não duplica");
});

test("celular recarregado recomeça a sequência", () => {
  const rc = new ReceptorComandos(), velho = new EmissorComandos();
  for (let i = 0; i < 1500; i++) velho.pacote(solto);
  rc.receber(velho.pacote({ ...solto, b: true }));
  const novo = new EmissorComandos();
  const p = novo.pacote(solto);
  assert.deepEqual(rc.receber(p), [solto]);
  rc.reiniciar();
  assert.deepEqual(rc.receber(p), [solto]);
});

test("pacote malformado não passa", () => {
  assert.equal(lerPacote({ k: "cmd", s: 0, e: {}, n: { a: 0, b: 0, p: 0 } }), null);
  assert.equal(lerPacote({ k: "cmd", s: 1, e: {}, n: { a: -1, b: 0, p: 0 } }), null);
  assert.equal(lerPacote({ k: "quadro", s: 1, e: {}, n: { a: 0, b: 0, p: 0 } }), null);
  assert.deepEqual(new ReceptorComandos().receber("lixo"), []);
});
