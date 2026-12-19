import assert from "node:assert/strict";
import { test } from "node:test";

import { alterado, completar, filtrarUsuarios, nivelDe, nomeModulo, personalizados, qtModulosLiberados } from "./acessos.ts";

test("nivelDe e completar: ausente ou inválido vira NENHUM", () => {
  assert.equal(nivelDe({ MEDICOES: "ESCRITA" }, "MEDICOES"), "ESCRITA");
  assert.equal(nivelDe({ MEDICOES: "XPTO" }, "MEDICOES"), "NENHUM");
  assert.equal(nivelDe(undefined, "MEDICOES"), "NENHUM");
  assert.deepEqual(completar(["A", "B"], { A: "LEITURA" }), { A: "LEITURA", B: "NENHUM" });
});

test("alterado compara perfil, situação e níveis", () => {
  const base = { cdPerfil: "USER", inAtivo: true, acessos: { A: "NENHUM" as const, B: "LEITURA" as const } };
  assert.equal(alterado(base, { ...base, acessos: { ...base.acessos } }), false);
  assert.equal(alterado(base, { ...base, inAtivo: false }), true);
  assert.equal(alterado(base, { ...base, cdPerfil: "ADMIN" }), true);
  assert.equal(alterado(base, { ...base, acessos: { A: "NENHUM", B: "ESCRITA" } }), true);
});

test("personalizados aponta o que foge do perfil", () => {
  assert.deepEqual(personalizados({ A: "ADMIN", B: "NENHUM", C: "LEITURA" }, { A: "ADMIN", B: "ESCRITA" }), ["B", "C"]);
});

test("qtModulosLiberados, nomeModulo e busca", () => {
  assert.equal(qtModulosLiberados({ A: "LEITURA", B: "NENHUM", C: "ADMIN" }), 2);
  assert.equal(nomeModulo("MEDICOES"), "Medições");
  assert.equal(nomeModulo("NOVO"), "NOVO");
  const lista = [{ nmNome: "João Silva", nmEmail: "joao@obra.com" }, { nmNome: "Ana", nmEmail: "ana@obra.com" }];
  assert.equal(filtrarUsuarios(lista, "joao").length, 1);
  assert.equal(filtrarUsuarios(lista, "OBRA.com").length, 2);
  assert.equal(filtrarUsuarios(lista, "").length, 2);
});

test("padraoDe: cargo prevalece sobre o perfil", async () => {
  const { padraoDe } = await import("./acessos.ts");
  assert.deepEqual(padraoDe({ A: "LEITURA", B: "ADMIN" }, { A: "ESCRITA", C: "NENHUM" }), { A: "ESCRITA", B: "ADMIN" });
});

test("arvoreHierarquia e abaixoDe", async () => {
  const { arvoreHierarquia, abaixoDe } = await import("./acessos.ts");
  const lista = [
    { id: 1, nmNome: "Engenheiro", idSuperior: null },
    { id: 2, nmNome: "Mestre", idSuperior: 1 },
    { id: 3, nmNome: "Encarregado", idSuperior: 2 },
    { id: 4, nmNome: "Ana", idSuperior: 1 },
    { id: 5, nmNome: "Solto", idSuperior: 99 },
  ];
  assert.deepEqual(arvoreHierarquia(lista).map(l => `${l.nivel}:${l.item.nmNome}`),
    ["0:Engenheiro", "1:Ana", "1:Mestre", "2:Encarregado", "0:Solto"]);
  assert.deepEqual([...abaixoDe(lista, 1)].sort(), [2, 3, 4]);
  assert.deepEqual([...abaixoDe(lista, 3)], []);
  const ciclo = [{ id: 1, nmNome: "A", idSuperior: 2 }, { id: 2, nmNome: "B", idSuperior: 1 }];
  assert.equal(arvoreHierarquia(ciclo).length, 2);
});

test("subacessos: padrão do cargo bloqueia, rascunho guarda a intenção e personalizado compara liberado/bloqueado", async () => {
  const { padraoDe, paraEdicao, rascunhoUsuario, personalizados, paiPermite, subacessosDe, qtModulosLiberados } = await import("./acessos.ts");
  const modulos = ["CRONOGRAMA", "CRONOGRAMA_EXCLUIR", "CRONOGRAMA_RELATORIO_IA", "MEDICOES"];
  assert.deepEqual(subacessosDe(modulos, "CRONOGRAMA"), ["CRONOGRAMA_EXCLUIR", "CRONOGRAMA_RELATORIO_IA"]);
  const padrao = padraoDe({ CRONOGRAMA: "ESCRITA" }, { CRONOGRAMA_EXCLUIR: "NENHUM", MEDICOES: "NENHUM" });
  assert.equal(padrao.CRONOGRAMA_EXCLUIR, "NENHUM");
  assert.equal(padrao.MEDICOES, undefined, "módulo comum com NENHUM no cargo não conta");
  assert.deepEqual(paraEdicao(modulos, padrao), { CRONOGRAMA: "ESCRITA", CRONOGRAMA_EXCLUIR: "NENHUM", CRONOGRAMA_RELATORIO_IA: "ESCRITA", MEDICOES: "NENHUM" });

  // Efetivo do backend: o subacesso liberado aparece com o nível do módulo.
  const r = rascunhoUsuario(modulos, { CRONOGRAMA: "ESCRITA", CRONOGRAMA_RELATORIO_IA: "ESCRITA" }, padrao);
  assert.equal(r.CRONOGRAMA_EXCLUIR, "NENHUM");
  assert.equal(r.CRONOGRAMA_RELATORIO_IA, "ESCRITA");
  assert.deepEqual(personalizados(r, padrao), []);
  assert.deepEqual(personalizados({ ...r, CRONOGRAMA_EXCLUIR: "ESCRITA" }, padrao), ["CRONOGRAMA_EXCLUIR"]);

  // Módulo abaixo do mínimo: o efetivo não diz nada, vale a intenção do padrão.
  const baixo = rascunhoUsuario(modulos, { CRONOGRAMA: "LEITURA", CRONOGRAMA_RELATORIO_IA: "LEITURA" }, {});
  assert.equal(baixo.CRONOGRAMA_EXCLUIR, "ESCRITA");
  assert.equal(paiPermite(baixo, "CRONOGRAMA_EXCLUIR"), false);
  assert.equal(paiPermite(baixo, "CRONOGRAMA_RELATORIO_IA"), true);
  assert.equal(qtModulosLiberados({ CRONOGRAMA: "ESCRITA", CRONOGRAMA_EXCLUIR: "ESCRITA" }), 1);
});

test("acessos de liga/desliga: só Sem acesso e Liberado, e qualquer nível acima conta como liberado", async () => {
  const a = await import("./acessos.ts");
  assert.deepEqual(a.niveisDoModulo("SESSAO_CONTINUA"), ["NENHUM", "LEITURA"]);
  assert.deepEqual(a.niveisDoModulo("TELAS_EM_CONSTRUCAO"), ["NENHUM", "LEITURA"]);
  assert.deepEqual(a.niveisDoModulo("BLOCO_NOTAS"), ["NENHUM", "LEITURA", "ESCRITA", "ADMIN"]);
  assert.equal(a.rotuloNivelDoModulo("SESSAO_CONTINUA", "LEITURA"), "Liberado");
  assert.equal(a.rotuloNivelDoModulo("BLOCO_NOTAS", "LEITURA"), "Ver");
  assert.equal(a.nivelMarcado("SESSAO_CONTINUA", "ADMIN", "LEITURA"), true, "admin (curinga) aparece liberado");
  assert.equal(a.nivelMarcado("SESSAO_CONTINUA", "NENHUM", "NENHUM"), true);
  assert.equal(a.nivelMarcado("SESSAO_CONTINUA", undefined, "LEITURA"), false);
  assert.equal(a.nivelMarcado("BLOCO_NOTAS", "ESCRITA", "LEITURA"), false);
  assert.equal(a.nivelMarcado("BLOCO_NOTAS", "ESCRITA", "ESCRITA"), true);
});

test("toda tela do menu que abre para alguém tem um acesso com nome na tela de Acessos", async () => {
  const a = await import("./acessos.ts");
  for (const m of ["BLOCO_NOTAS", "CUBICAGEM", "TREINOS", "REPERTORIO", "TELAS_EM_CONSTRUCAO", "SESSAO_CONTINUA"]) {
    assert.ok(a.MODULOS[m]?.nome, m);
  }
});

test("Emulação aparece como subacesso e não é contada como módulo independente", () => {
  assert.equal(nomeModulo("GAMES_EMULACAO"), "Emulação");
  assert.equal(qtModulosLiberados({ GAMES: "LEITURA", GAMES_EMULACAO: "LEITURA" }), 1);
});
