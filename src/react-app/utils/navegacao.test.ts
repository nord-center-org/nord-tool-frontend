import { test } from "node:test";
import assert from "node:assert/strict";
import { GRUPOS_NAVEGACAO, CARDS_DO_INICIO, buscarNoMenu, descricaoDoGrupo, gruposPermitidos, normalizarBusca } from "./navegacao.ts";

test("busca 'chaves' mostra só o Controle de chaves", () => {
  const r = buscarNoMenu(GRUPOS_NAVEGACAO, "chaves");
  assert.deepEqual(r.flatMap(g => g.items.map(i => i.label)), ["Controle de chaves"]);
});

test("busca ignora acento e maiúsculas e aceita várias palavras", () => {
  assert.equal(normalizarBusca(" Medições "), "medicoes");
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "MEDICOES").flatMap(g => g.items.map(i => i.path)), ["/organizacional/medicoes"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "controle lote").flatMap(g => g.items.map(i => i.path)), ["/mapeamentos/lote-ceramica"]);
  assert.equal(buscarNoMenu(GRUPOS_NAVEGACAO, "   ").length, GRUPOS_NAVEGACAO.length);
  assert.equal(buscarNoMenu(GRUPOS_NAVEGACAO, "zzz").length, 0);
});

test("busca pelo nome do grupo traz as telas dele", () => {
  const r = buscarNoMenu(GRUPOS_NAVEGACAO, "gestão individual");
  assert.equal(r.length, 1);
  assert.ok(r[0].items.some(i => i.label === "Marketing"));
});

test("card da Gestão Individual tem as mesmas telas do menu", () => {
  const g = GRUPOS_NAVEGACAO.find(x => x.title === "Gestão Individual")!;
  for (const nome of ["Desenvolvimento acadêmico", "Caixinha", "Games", "Marketing"]) assert.ok(g.items.some(i => i.label === nome), nome);
  for (const titulo of Object.keys(CARDS_DO_INICIO)) assert.ok(GRUPOS_NAVEGACAO.some(x => x.title === titulo), titulo);
});

test("permissões escondem telas e grupos vazios", () => {
  const r = gruposPermitidos(GRUPOS_NAVEGACAO, p => p === "/" || p === "/entregas");
  assert.deepEqual(r.map(g => g.title), ["Visão Geral", "Entrega"]);
  assert.deepEqual(r[1].items.map(i => i.path), ["/entregas"]);
});

test("descrição do card sai dos nomes das telas", () => {
  const g = (n: number) => ({ title: "x", items: Array.from({ length: n }, (_, i) => ({ path: `/${i}`, label: `T${i}`, icon: GRUPOS_NAVEGACAO[0].items[0].icon })) });
  assert.equal(descricaoDoGrupo(g(0)), "Nenhuma tela liberada");
  assert.equal(descricaoDoGrupo(g(1)), "T0");
  assert.equal(descricaoDoGrupo(g(3)), "T0, T1 e T2");
  assert.equal(descricaoDoGrupo(g(6)), "T0, T1, T2, T3 e mais 2");
});

test("nenhuma rota repetida", () => {
  const paths = GRUPOS_NAVEGACAO.flatMap(g => g.items.map(i => i.path));
  assert.equal(new Set(paths).size, paths.length);
});
