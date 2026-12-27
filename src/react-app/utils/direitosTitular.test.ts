import assert from "node:assert/strict";
import { test } from "node:test";
import { mensagemDireito, nomeConfere, prazoEncerrado } from "./direitosTitular.ts";

test("confirmação exige o nome completo salvo", () => {
  assert.equal(nomeConfere("Ana Silva", "  Ana Silva "), true);
  assert.equal(nomeConfere("Ana Silva", "Ana"), false);
  assert.equal(nomeConfere("", ""), false);
});

test("prazo devolvido pelo servidor usa horário de Brasília", () => {
  const prazo = "02/01/2027 às 12:00";
  assert.equal(prazoEncerrado(prazo, new Date("2027-01-02T14:59:00Z")), false);
  assert.equal(prazoEncerrado(prazo, new Date("2027-01-02T15:01:00Z")), true);
  assert.equal(prazoEncerrado(null, new Date()), false);
});

test("limite de exportação difere de falha genérica", () => {
  assert.match(mensagemDireito("baixar", 429), /24 horas/);
  assert.match(mensagemDireito("baixar", 500), /Não foi possível/);
});

test("último admin recebe ação concreta e pedido vencido pode ser reconsultado", () => {
  assert.match(mensagemDireito("pedir", 422, "ULTIMO_ADMIN"), /Transfira a administração/);
  assert.match(mensagemDireito("cancelar", 404), /situação atual/);
});
