import { test } from "node:test";
import assert from "node:assert/strict";
import { codigoDaSala, esperaDaTentativa, lerMensagemSala, mudancasDaMalha, nivelRms, quemOferece } from "./salaDeVoz.ts";

test("só um dos dois oferece", () => {
  assert.equal(quemOferece("abc", "abd"), true);
  assert.equal(quemOferece("abd", "abc"), false);
});

test("reconexão desiste depois da última espera", () => {
  assert.equal(esperaDaTentativa(0), 500);
  assert.equal(esperaDaTentativa(7), 8000);
  assert.equal(esperaDaTentativa(8), null);
  assert.equal(esperaDaTentativa(-1), null);
});

test("nível RMS", () => {
  assert.equal(nivelRms([]), 0);
  assert.equal(nivelRms([0.5, -0.5]), 0.5);
});

test("malha liga os novos conectados e desliga quem caiu", () => {
  const lista = [
    { id: "eu", nome: "Eu", conectado: true },
    { id: "a", nome: "A", conectado: true },
    { id: "b", nome: "B", conectado: false },
    { id: "c", nome: "C", conectado: true },
  ];
  assert.deepEqual(mudancasDaMalha("eu", lista, ["a", "b", "x"]), { ligar: ["c"], desligar: ["b", "x"] });
});

test("código da sala", () => {
  assert.equal(codigoDaSala(" ab-12 cd9z "), "AB12CD9Z");
});

test("mensagens do servidor", () => {
  assert.deepEqual(lerMensagemSala('{"t":"roster","eu":"1","participantes":[{"id":"1","nome":"A","conectado":true},{"id":2}]}'),
    { t: "roster", eu: "1", participantes: [{ id: "1", nome: "A", conectado: true }] });
  assert.deepEqual(lerMensagemSala('{"t":"sinal","de":"2","dados":{"tipo":"oferta","sdp":"v=0"}}'), { t: "sinal", de: "2", dados: { tipo: "oferta", sdp: "v=0" } });
  assert.equal(lerMensagemSala('{"t":"sinal","de":"2","dados":{"tipo":"oferta"}}'), null);
  assert.deepEqual(lerMensagemSala('{"t":"erro"}'), { t: "erro", mensagem: "A sala recusou a operação." });
  assert.equal(lerMensagemSala("não é json"), null);
  assert.equal(lerMensagemSala('{"t":"outro"}'), null);
});
