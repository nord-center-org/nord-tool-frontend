import test from "node:test";
import assert from "node:assert/strict";
import { EmissorComandos, ReceptorComandos, lerPacote } from "./canalComandos.ts";

const solto = { x: null, a: false, b: false, p: false };
const receptor = (g = 1) => { const rc = new ReceptorComandos(); rc.iniciar(g); return rc; };

test("descarta pacote velho ou repetido e fica com o último estado", () => {
  const em = new EmissorComandos(1), rc = receptor();
  const p1 = em.pacote({ ...solto, x: "cima" }), p2 = em.pacote({ ...solto, x: "baixo" });
  assert.deepEqual(rc.receber(p2), [p2.e]);
  assert.deepEqual(rc.receber(p1), [], "chegou fora de ordem");
  assert.deepEqual(rc.receber(p2), [], "repetido");
});

test("aperto rápido perdido entre pacotes vira um aperto e uma soltura", () => {
  const em = new EmissorComandos(1), rc = receptor();
  rc.receber(em.pacote(solto));
  em.pacote({ ...solto, a: true }); // perdido
  const p = em.pacote(solto);
  assert.deepEqual(rc.receber(p), [{ ...solto, a: true }, solto]);
  assert.deepEqual(rc.receber(em.pacote({ ...solto, a: true })), [{ ...solto, a: true }], "aperto que chegou não duplica");
});

test("pacote atrasado mais de 1000 continua velho, e de geração anterior nunca passa", () => {
  const em = new EmissorComandos(1), rc = receptor();
  const atrasado = em.pacote(solto);
  for (let i = 0; i < 1499; i++) em.pacote(solto);
  assert.equal(rc.receber(em.pacote({ ...solto, b: true })).length, 1);
  assert.deepEqual(rc.receber(atrasado), [], "s=1 depois de s=1501 é velho, não sessão nova");
  rc.iniciar(2);
  assert.deepEqual(rc.receber(new EmissorComandos(1).pacote(solto)), [], "geração 1 depois de abrir a 2");
  assert.deepEqual(rc.receber(atrasado), []);
});

test("celular recarregado depois de poucos pacotes entra na geração nova", () => {
  const rc = receptor(1), velho = new EmissorComandos(1);
  for (let i = 0; i < 19; i++) rc.receber(velho.pacote(solto));
  assert.equal(rc.receber(velho.pacote({ ...solto, a: true })).length, 1);
  rc.iniciar(2);
  const novo = new EmissorComandos(2);
  assert.deepEqual(rc.receber(novo.pacote(solto)), [solto], "s=1 da geração nova passa");
  rc.reiniciar();
  assert.deepEqual(rc.receber(novo.pacote(solto)), [], "depois de reiniciar nada passa até abrir de novo");
});

test("contador que desce ou pula muito não cria toques a mais", () => {
  const rc = receptor();
  rc.receber({ k: "cmd", g: 1, s: 1, e: solto, n: { a: 5, b: 0, p: 0 } });
  assert.deepEqual(rc.receber({ k: "cmd", g: 1, s: 2, e: solto, n: { a: 4, b: 0, p: 0 } }), [], "contador desceu");
  assert.deepEqual(rc.receber({ k: "cmd", g: 1, s: 3, e: solto, n: { a: 900, b: 0, p: 0 } }), [{ ...solto, a: true }, solto], "um aperto só");
});

test("pacote malformado não passa", () => {
  const n = { a: 0, b: 0, p: 0 };
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 0, e: solto, n }), null);
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: solto, n: { ...n, a: -1 } }), null);
  assert.equal(lerPacote({ k: "quadro", g: 1, s: 1, e: solto, n }), null);
  assert.equal(lerPacote({ k: "cmd", s: 1, e: solto, n }), null, "sem geração");
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: [], n }), null, "estado em lista");
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: solto, n: [0, 0, 0] }), null, "contador em lista");
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, a: "sim" }, n }), null, "botão não booleano");
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, x: "diagonal" }, n }), null);
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, eixoX: Infinity }, n }), null);
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, eixoY: 2 }, n }), null);
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, extra: 1 }, n }), null);
  assert.equal(lerPacote({ k: "cmd", g: 1, s: 2 ** 60, e: solto, n }), null);
  assert.ok(lerPacote({ k: "cmd", g: 1, s: 1, e: { ...solto, eixoX: -0.5, eixoY: 1 }, n }));
  assert.deepEqual(receptor().receber("lixo"), []);
  assert.deepEqual(new ReceptorComandos().receber({ k: "cmd", g: 1, s: 1, e: solto, n }), [], "sem iniciar nada passa");
});
