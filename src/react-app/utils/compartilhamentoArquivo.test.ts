import { test } from "node:test";
import assert from "node:assert/strict";
import { descreverHistorico, ehDono, filtrarAlvos, montarAlvos, ordenarAcessos, podeEditarConteudo, rotuloAcesso } from "./compartilhamentoArquivo.ts";
import type { ItemCompartilhamento } from "../services/CompartilhamentoService.ts";

const alvos = {
  pessoas: [{ id: 1, nmNome: "Dono", nmCargo: null }, { id: 2, nmNome: "José Araújo", nmCargo: "Engenheiro" }, { id: 3, nmNome: "Ana", nmCargo: "" }],
  equipes: [{ id: 7, nmEquipe: "Estrutura", nmObra: "Obra Sul", idsMembros: [2, 3] }],
  obras: [{ id: 9, nmObra: "Obra Sul" }],
};
const item = (cdAlcance: ItemCompartilhamento["cdAlcance"], idAlvo: number, nmAlvo: string): ItemCompartilhamento =>
  ({ cdAlcance, idAlvo, nmAlvo, cdNivel: "VER", qtPessoas: null, dhCriacao: "2026-12-05T10:00:00" });

test("montarAlvos junta os três alcances e tira o dono", () => {
  const r = montarAlvos(alvos, 1);
  assert.deepEqual(r.map(a => `${a.cdAlcance}-${a.id}`), ["USUARIO-2", "USUARIO-3", "EQUIPE-7", "OBRA-9"]);
  assert.equal(r[1].detalhe, "Pessoa");
  assert.equal(r[2].detalhe, "Equipe · Obra Sul · 2 pessoas");
});

test("filtrarAlvos ignora acento e quem já tem acesso", () => {
  const r = montarAlvos(alvos, 1);
  assert.deepEqual(filtrarAlvos(r, "jose").map(a => a.id), [2]);
  assert.deepEqual(filtrarAlvos(r, "obra sul").map(a => a.cdAlcance), ["EQUIPE", "OBRA"]);
  assert.deepEqual(filtrarAlvos(r, "", [item("USUARIO", 2, "José")]).map(a => a.id), [3, 7, 9]);
  assert.equal(filtrarAlvos(r, "", [], 2).length, 2);
});

test("ordenarAcessos põe pessoas antes de equipes e obras", () => {
  const r = ordenarAcessos([item("OBRA", 9, "Obra"), item("USUARIO", 3, "Bia"), item("EQUIPE", 7, "Eq"), item("USUARIO", 2, "Ana")]);
  assert.deepEqual(r.map(i => i.idAlvo), [2, 3, 7, 9]);
});

test("níveis: dono e editar mexem no conteúdo, ver não", () => {
  assert.equal(podeEditarConteudo("VER"), false);
  assert.equal(podeEditarConteudo("EDITAR"), true);
  assert.equal(podeEditarConteudo(undefined), true);
  assert.equal(ehDono("EDITAR"), false);
  assert.equal(ehDono("DONO"), true);
  assert.equal(rotuloAcesso("Rodolfo", "DONO"), null);
  assert.equal(rotuloAcesso("Rodolfo", "VER"), "Caderno de Rodolfo. Você só pode ver.");
  assert.equal(rotuloAcesso(null, "EDITAR"), "Caderno de outra pessoa. Você pode editar.");
});

test("descreverHistorico conta a mudança em português", () => {
  const base = { cdAlcance: "EQUIPE" as const, idAlvo: 7, nmAlvo: "Estrutura", nmAutor: "Rodolfo", dhRegistro: "" };
  assert.equal(descreverHistorico({ ...base, cdNivelAntes: null, cdNivelDepois: "EDITAR" }), "Rodolfo deu acesso para editar a equipe Estrutura");
  assert.equal(descreverHistorico({ ...base, cdNivelAntes: "EDITAR", cdNivelDepois: "VER" }), "Rodolfo mudou equipe Estrutura de editar para ver");
  assert.equal(descreverHistorico({ ...base, cdAlcance: "USUARIO", cdNivelAntes: "VER", cdNivelDepois: null }), "Rodolfo tirou o acesso de Estrutura");
});
