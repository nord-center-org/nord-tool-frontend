import test from "node:test";
import assert from "node:assert/strict";
import { codigoPix, crc16, textoPix } from "./pix.ts";

test("CRC16-CCITT do padrão", () => {
  assert.equal(crc16("123456789"), "29B1");
});

test("código igual ao exemplo do manual do BR Code", () => {
  const corpo = "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913FULANO DE TAL6008BRASILIA62070503***6304";
  assert.equal(codigoPix({ chave: "123e4567-e12b-12d1-a456-426655440000", nome: "Fulano de Tal", cidade: "Brasília" }), corpo + crc16(corpo));
});

test("nome e cidade sem acento, em maiúsculas e no tamanho do padrão", () => {
  assert.equal(textoPix("  João   da Conceição! ", 25), "JOAO DA CONCEICAO");
  assert.equal(textoPix("São José dos Campos", 15), "SAO JOSE DOS CA");
  const codigo = codigoPix({ chave: "a@b.com", nome: "Ana", cidade: "Recife" });
  assert.match(codigo, /0014br\.gov\.bcb\.pix0107a@b\.com/);
  assert.match(codigo, /5903ANA6006RECIFE/);
  assert.match(codigo, /6304[0-9A-F]{4}$/);
});
