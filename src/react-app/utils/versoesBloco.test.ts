import assert from "node:assert/strict";
import { test } from "node:test";

import type { VersaoBloco } from "../services/BlocoNotasService.ts";
import { detalheVersao, diferencaParaAtual, maisLonga, quandoVersao, tamanhoTexto, tituloDaCopia } from "./versoesBloco.ts";

const versao = (id: number, nrTamanho: number, dhRegistro: string, nmAutor: string | null = null): VersaoBloco =>
  ({ id, cdRecurso: "ARQUIVO_BLOCO", idRecurso: 5, nrVersao: id, nrTamanho, nmAutor, dhRegistro });
const agora = new Date(2026, 11, 7, 9, 0);

test("tamanho e diferença para o texto atual", () => {
  assert.equal(tamanhoTexto(1), "1 caractere");
  assert.equal(tamanhoTexto(12345), "12.345 caracteres");
  assert.equal(diferencaParaAtual(5000, 1790), "3.210 caracteres a mais que o atual");
  assert.equal(diferencaParaAtual(10, 12), "2 caracteres a menos que o atual");
  assert.equal(diferencaParaAtual(7, 7), "mesmo tamanho do atual");
});

test("quando a versão foi guardada", () => {
  assert.equal(quandoVersao(new Date(2026, 11, 7, 8, 5).toISOString(), agora), "Hoje, 08:05");
  assert.equal(quandoVersao(new Date(2026, 11, 6, 22, 1).toISOString(), agora), "Ontem, 22:01");
  assert.equal(quandoVersao(new Date(2026, 11, 5, 10, 30).toISOString(), agora), "05/12, 10:30");
  assert.equal(quandoVersao("sem data", agora), "sem data");
});

test("detalhe, a mais longa e o nome da cópia", () => {
  const ontem = new Date(2026, 11, 6, 22, 1).toISOString();
  const lista = [versao(1, 900, ontem), versao(2, 8000, ontem, "Rodolfo"), versao(3, 1200, ontem)];
  assert.equal(detalheVersao(lista[1], 1790), "8.000 caracteres · 6.210 caracteres a mais que o atual · substituída por Rodolfo");
  assert.equal(detalheVersao(lista[0], 900), "900 caracteres · mesmo tamanho do atual");
  assert.equal(maisLonga(lista)?.id, 2);
  assert.equal(maisLonga([]), null);
  assert.equal(tituloDaCopia("Caderno do Estúdio", lista[1], agora), "Caderno do Estúdio (versão de Ontem, 22:01)");
  assert.ok(tituloDaCopia("x".repeat(200), lista[1], agora).length <= 120);
});
