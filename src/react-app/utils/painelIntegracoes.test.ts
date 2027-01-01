import assert from "node:assert/strict";
import { test } from "node:test";

import { atalhoSeguranca, diasSemUso, ordenarLinks, servidorDoAparelho, situacaoLink } from "./painelIntegracoes.ts";
import type { IntegracaoToken } from "./integracao.ts";

const agora = new Date(2027, 0, 1, 12, 0);
const t = (id: number, dhCriacao: string | null, dhUltimoUso: string | null): IntegracaoToken => ({ idToken: id, cdEscopo: "CRONOGRAMA", nmRotulo: `L${id}`, txPrefixo: "ab12", dhCriacao, dhUltimoUso });

test("diasSemUso usa o último uso ou a criação", () => {
  assert.equal(diasSemUso(t(1, "2026-10-01T08:00:00", "2026-12-31T07:00:00"), agora), 1);
  assert.equal(diasSemUso(t(1, "2026-12-01T08:00:00", null), agora), 31);
  assert.equal(diasSemUso(t(1, null, null), agora), null);
  assert.equal(diasSemUso(t(1, "2027-02-01", null), agora), 0);
});

test("situacaoLink avisa o que está parado", () => {
  assert.deepEqual(situacaoLink(t(1, "2026-01-01", "2026-10-01T08:00"), agora), { atencao: true, frase: "Sem uso há 92 dias. Se ninguém usa mais, revogue." });
  assert.deepEqual(situacaoLink(t(1, "2026-09-01", null), agora), { atencao: true, frase: "Nunca usado, criado há 122 dias. Se ninguém usa mais, revogue." });
  assert.equal(situacaoLink(t(1, "2027-01-01T09:00", null), agora).frase, "Criado hoje e ainda não usado.");
  assert.equal(situacaoLink(t(1, "2026-12-01", "2026-12-31T20:00"), agora).frase, "Usado há 1 dia.");
  assert.equal(situacaoLink(t(1, null, null), agora).atencao, false);
});

test("servidorDoAparelho e ordem", () => {
  assert.equal(servidorDoAparelho("https://api.exemplo.com.br/v1"), "api.exemplo.com.br");
  assert.equal(servidorDoAparelho("lixo"), "servidor desconhecido");
  const l = ordenarLinks([t(1, "2026-12-30", "2026-12-31"), t(2, "2026-01-01", null), t(3, "2026-12-01", "2026-12-20")], agora);
  assert.deepEqual(l.map(x => x.idToken), [2, 1, 3]);
});

test("atalhoSeguranca acha a Segurança do Windows", () => {
  const p = [{ nome: "Bloco de Notas", caminho: "a" }, { nome: " Segurança do Windows ", caminho: "b" }];
  assert.equal(atalhoSeguranca(p)?.caminho, "b");
  assert.equal(atalhoSeguranca([{ nome: "Windows Security", caminho: "c" }])?.caminho, "c");
  assert.equal(atalhoSeguranca([{ nome: "Segurança do Windows (antigo)", caminho: "d" }]), null);
});
