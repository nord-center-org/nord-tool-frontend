import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ehConversaComPessoa, ehMinha, filtrarConversas, indiceUltimaMinha, nomeDoOutro, souDono, statusLeitura, totalNaoLidas,
} from "./lugiaPessoa.ts";

const comPessoa = { id: 1, idDono: 7, nmDono: "Nicolas", idPessoa: 9, nmPessoa: "Rodolfo Teste", naoLidas: 2 };
const comIa = { id: 2, idDono: 7, naoLidas: 0 };

test("conversa com pessoa é reconhecida pelo idPessoa", () => {
  assert.equal(ehConversaComPessoa(comPessoa), true);
  assert.equal(ehConversaComPessoa(comIa), false);
  assert.equal(ehConversaComPessoa(null), false);
});

test("só o dono renomeia e exclui", () => {
  assert.equal(souDono(comPessoa, 7), true);
  assert.equal(souDono(comPessoa, 9), false);
  assert.equal(souDono({ id: 3 }, 9), true);
});

test("nome do outro lado depende de quem está logado", () => {
  assert.equal(nomeDoOutro(comPessoa, 7), "Rodolfo Teste");
  assert.equal(nomeDoOutro(comPessoa, 9), "Nicolas");
  assert.equal(nomeDoOutro(comIa, 7), "");
});

test("mensagem minha: autor na conversa com pessoa, papel na conversa com IA", () => {
  assert.equal(ehMinha({ papel: "pessoa", idAutor: 7 }, 7), true);
  assert.equal(ehMinha({ papel: "pessoa", idAutor: 9 }, 7), false);
  assert.equal(ehMinha({ papel: "pessoa" }, 7), false);
  assert.equal(ehMinha({ papel: "usuario" }, 7), true);
  assert.equal(ehMinha({ papel: "assistente" }, 7), false);
});

test("lida só quando o outro abriu depois do envio", () => {
  assert.equal(statusLeitura("2026-12-05T10:00:00", "2026-12-05T10:05:00"), "lida");
  assert.equal(statusLeitura("2026-12-05T10:00:00", "2026-12-05T10:00:00"), "lida");
  assert.equal(statusLeitura("2026-12-05T10:10:00", "2026-12-05T10:05:00"), "enviada");
  assert.equal(statusLeitura("2026-12-05T10:00:00", null), "enviada");
  assert.equal(statusLeitura(undefined, "2026-12-05T10:05:00"), "enviada");
  assert.equal(statusLeitura("data ruim", "2026-12-05T10:05:00"), "enviada");
});

test("última mensagem minha", () => {
  const ms = [{ papel: "pessoa", idAutor: 7 }, { papel: "pessoa", idAutor: 9 }, { papel: "pessoa", idAutor: 7 }, { papel: "pessoa", idAutor: 9 }];
  assert.equal(indiceUltimaMinha(ms, 7), 2);
  assert.equal(indiceUltimaMinha(ms, 5), -1);
});

test("total de não lidas e filtro de conversas com pessoas", () => {
  assert.equal(totalNaoLidas([comPessoa, comIa, { id: 4, naoLidas: -1 }]), 2);
  assert.deepEqual(filtrarConversas([comPessoa, comIa], "pessoas").map(c => c.id), [1]);
  assert.deepEqual(filtrarConversas([comPessoa, comIa], "todas").map(c => c.id), [1, 2]);
});
