import test from "node:test";
import assert from "node:assert/strict";
import { decidirVoltarSobreposicao } from "./voltarSobreposicao.ts";

const interno = {
  armada: true, mesmoEndereco: true, chaveAtual: "ABC", chaveDestino: "ABC",
  marcadorDestino: undefined, marcadorDaEntrada: "ABC:/games", limpando: false,
};
test("Voltar consome apenas a entrada interna para fechar a camada aberta", () => {
  assert.equal(decidirVoltarSobreposicao(interno), "fechar");
});
test("Fechar no X limpa a entrada interna sem fechar outra camada", () => {
  assert.equal(decidirVoltarSobreposicao({ ...interno, limpando: true }), "limpar");
});
test("Voltar normal preserva navegação e visitas diferentes à mesma URL", () => {
  assert.equal(decidirVoltarSobreposicao({ ...interno, armada: false }), "rota");
  assert.equal(decidirVoltarSobreposicao({ ...interno, mesmoEndereco: false }), "rota");
  assert.equal(decidirVoltarSobreposicao({ ...interno, chaveDestino: "XYZ" }), "rota");
  assert.equal(decidirVoltarSobreposicao({ ...interno, marcadorDestino: interno.marcadorDaEntrada }), "rota");
});
