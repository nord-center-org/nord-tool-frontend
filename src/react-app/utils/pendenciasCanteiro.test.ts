import assert from "node:assert/strict";
import test from "node:test";

import { diaMes, diasEmAberto, estado, fotosAntesDepois, hojeIso, ordenar, relatorioDoDia, rotuloSituacao, type PendenciaCanteiro, type RegistroPendencia } from "./pendenciasCanteiro.ts";

const reg = (id: number, dt: string, s: RegistroPendencia["cdSituacao"], temFoto = true): RegistroPendencia =>
  ({ id, idPendencia: 1, dtRegistro: dt, cdSituacao: s, temFoto, txObservacao: null, nmUsuario: "Ana" });
const p = (id: number, origem: string, registros: RegistroPendencia[], corrigida: string | null = null, local = "Torre A"): PendenciaCanteiro =>
  ({ id, nmLocal: local, txDescricao: `Item ${id}`, dtOrigem: origem, dtCorrigida: corrigida, nmUsuario: "Ana", registros });

const HOJE = "2026-12-03";

test("datas: dd/mm, dias em aberto e hoje em São Paulo", () => {
  assert.equal(diaMes("2026-12-01"), "01/12");
  assert.equal(diasEmAberto("2026-12-01", HOJE), 2);
  assert.equal(diasEmAberto(HOJE, HOJE), 0);
  assert.equal(diasEmAberto("2026-11-30", "2026-12-01"), 1);
  assert.equal(hojeIso(new Date("2026-12-04T01:00:00Z")), "2026-12-03");
});

test("estado e rótulo: nova, a revisar, não corrigida hoje e corrigida", () => {
  const nova = p(1, HOJE, [reg(1, HOJE, "ABERTA")]);
  const antiga = p(2, "2026-12-01", [reg(2, "2026-12-01", "ABERTA")]);
  const revisada = p(3, "2026-12-01", [reg(3, "2026-12-01", "ABERTA"), reg(4, HOJE, "NAO_CORRIGIDA", false)]);
  const fechada = p(4, "2026-12-01", [reg(5, "2026-12-01", "ABERTA"), reg(6, HOJE, "CORRIGIDA")], HOJE);
  assert.equal(estado(nova, HOJE), "nova");
  assert.equal(estado(antiga, HOJE), "a-revisar");
  assert.equal(estado(revisada, HOJE), "nao-corrigida");
  assert.equal(estado(fechada, HOJE), "corrigida");
  assert.equal(rotuloSituacao(antiga, HOJE), "Não corrigido desde 01/12");
  assert.equal(rotuloSituacao(revisada, HOJE), "Não corrigido desde 01/12");
  assert.equal(rotuloSituacao(fechada, HOJE), "Corrigido");
  assert.equal(rotuloSituacao(nova, HOJE), "Nova");
});

test("antes e depois: primeira foto e a mais recente", () => {
  const x = p(1, "2026-12-01", [reg(1, "2026-12-01", "ABERTA"), reg(2, "2026-12-02", "NAO_CORRIGIDA", false), reg(3, HOJE, "NAO_CORRIGIDA")]);
  const { antes, depois } = fotosAntesDepois(x);
  assert.equal(antes?.id, 1);
  assert.equal(depois?.id, 3);
  assert.equal(fotosAntesDepois(p(2, HOJE, [reg(9, HOJE, "ABERTA")])).depois, null);
});

test("ordem: abertas mais antigas primeiro e corrigidas no fim", () => {
  const lista = [p(1, HOJE, []), p(2, "2026-12-03", [], HOJE), p(3, "2026-11-28", [])];
  assert.deepEqual(ordenar(lista).map(x => x.id), [3, 1, 2]);
});

test("relatório do dia: abertas com origem e atraso, novas e corrigidas", () => {
  const lista = [
    p(1, "2026-12-01", [], null, "Torre A 3º pav"),
    p(2, "2026-12-02", [], null, "Escada B"),
    p(3, HOJE, [], null, "Portaria"),
    p(4, "2026-11-30", [], HOJE, "Garagem"),
  ];
  const texto = relatorioDoDia(lista, HOJE, "Next Guarulhos");
  assert.match(texto, /Pendências do canteiro — Next Guarulhos — 03\/12/);
  assert.match(texto, /Em aberto \(2\)/);
  assert.match(texto, /Torre A 3º pav: Item 1 — desde 01\/12 \(2 dias em atraso\)/);
  assert.match(texto, /Escada B: Item 2 — desde 02\/12 \(1 dia em atraso\)/);
  assert.match(texto, /Novas hoje \(1\)\*\n• Portaria: Item 3/);
  assert.match(texto, /Corrigidas hoje \(1\)\*\n• Garagem: Item 4/);
  assert.ok(texto.indexOf("Torre A") < texto.indexOf("Escada B"));
  assert.match(relatorioDoDia([], HOJE, null), /Em aberto \(0\)\*\n• Nenhuma/);
});
