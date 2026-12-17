import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MAX_PRINTS, MAX_TITULO, classeStatus, encaixar, nomePdfChamados, paraFontePdf, quebrarTexto, ordenarChamados, pendentes, posicaoBotaoSac, primeiroNome, problemaDoRascunho, saudacaoSac, rotuloStatus,
  concluido, separarConcluidos,
  antesDeConcluidos, classeTipo, diasEsperando, filtrarChamados, FILTRO_VAZIO, hojeLocal, juntarChamados, MSG_RECUSA_SEM_MOTIVO,
  PAGINA_CONCLUIDOS, pessoasDosChamados, podeExcluir, podeReabrir, problemaDaResposta, rotuloEspera, rotuloTipo, temMaisConcluidos,
} from "./sac.ts";

test("rascunho do chamado precisa de título e descrição e cabe nos limites", () => {
  assert.equal(problemaDoRascunho({ titulo: " ", descricao: "x" }, 0), "Dê um título para o chamado.");
  assert.equal(problemaDoRascunho({ titulo: "t", descricao: "  " }, 0), "Descreva o que precisa mudar.");
  assert.match(problemaDoRascunho({ titulo: "x".repeat(MAX_TITULO + 1), descricao: "d" }, 0) ?? "", /no máximo/);
  assert.match(problemaDoRascunho({ titulo: "t", descricao: "d" }, MAX_PRINTS + 1) ?? "", /imagens/);
  assert.equal(problemaDoRascunho({ titulo: "Botão novo", descricao: "Quero um botão" }, 2), null);
});

test("chamados em aberto primeiro, depois os fechados, os mais novos antes", () => {
  const lista = [
    { id: 1, cdStatus: "RESOLVIDO", dhCriacao: "2026-11-04T10:00:00" },
    { id: 2, cdStatus: "ABERTO", dhCriacao: "2026-11-01T10:00:00" },
    { id: 3, cdStatus: "EM_ANDAMENTO", dhCriacao: "2026-11-03T10:00:00" },
    { id: 4, cdStatus: "ABERTO", dhCriacao: "2026-11-02T10:00:00" },
  ];
  assert.deepEqual(ordenarChamados(lista).map(c => c.id), [4, 2, 3, 1]);
  assert.equal(pendentes(lista), 3);
});

test("rótulo e cor de cada status", () => {
  assert.equal(rotuloStatus("EM_ANDAMENTO"), "Em andamento");
  assert.match(classeStatus("RESOLVIDO"), /emerald/);
  assert.equal(rotuloStatus("OUTRO"), "OUTRO");
});


test("botão do SAC: saudação pela hora e com o primeiro nome", () => {
  assert.equal(saudacaoSac("Ana Maria Souza", 9), "Bom dia, Ana!");
  assert.equal(saudacaoSac("Ana", 14), "Boa tarde, Ana!");
  assert.equal(saudacaoSac("Ana", 20), "Boa noite, Ana!");
  assert.equal(saudacaoSac("Ana", 3), "Boa noite, Ana!");
  assert.equal(saudacaoSac(null, 12), "Boa tarde!");
  assert.equal(saudacaoSac("   ", 5), "Bom dia!");
  assert.equal(primeiroNome("  Bruno   Lima "), "Bruno");
});

test("botão do SAC: some no próprio SAC e sobe no Início para não cobrir o mascote", () => {
  assert.equal(posicaoBotaoSac("/sac"), "escondido");
  assert.equal(posicaoBotaoSac("/sac/12"), "escondido");
  assert.equal(posicaoBotaoSac("/"), "acima-do-mascote");
  assert.equal(posicaoBotaoSac("/mapeamentos/bloco-notas"), "canto");
  assert.equal(posicaoBotaoSac("/sacolas"), "canto");
});

test("v4: texto escrevível pela fonte do PDF", () => {
  assert.equal(paraFontePdf("Ação “ok” — 50% 😀\tfim"), "Ação “ok” — 50% ?  fim");
  assert.equal(paraFontePdf("linha1\r\nlinha2"), "linha1\nlinha2");
});

test("v4: quebra o texto em linhas que cabem", () => {
  const medir = (t: string) => t.length;
  assert.deepEqual(quebrarTexto("um dois tres quatro", 9, medir), ["um dois", "tres", "quatro"]);
  assert.deepEqual(quebrarTexto("a\n\nb", 9, medir), ["a", "", "b"]);
  assert.deepEqual(quebrarTexto("abcdefghijkl", 5, medir), ["abcde", "fghij", "kl"], "palavra grande é partida");
  assert.deepEqual(quebrarTexto("", 5, medir), [""]);
});

test("v4: encaixa o print sem distorcer nem aumentar", () => {
  assert.deepEqual(encaixar(1000, 500, 400, 400), { l: 400, a: 200 });
  assert.deepEqual(encaixar(300, 900, 400, 300), { l: 100, a: 300 });
  assert.deepEqual(encaixar(100, 50, 400, 400), { l: 100, a: 50 });
  assert.deepEqual(encaixar(0, 50, 400, 400), { l: 0, a: 0 });
  assert.equal(nomePdfChamados("2026-11-13"), "chamados-sac-2026-11-13.pdf");
});

test("v5: resolvidos e recusados saem da esteira para Concluídos", () => {
  const l = [
    { id: 1, cdStatus: "RESOLVIDO", dhCriacao: "2026-11-01T10:00" },
    { id: 2, cdStatus: "ABERTO", dhCriacao: "2026-11-02T10:00" },
    { id: 3, cdStatus: "RECUSADO", dhCriacao: "2026-11-03T10:00" },
    { id: 4, cdStatus: "EM_ANDAMENTO", dhCriacao: "2026-11-04T10:00" },
  ];
  const { esteira, concluidos } = separarConcluidos(l);
  assert.deepEqual(esteira.map(c => c.id), [2, 4]);
  assert.deepEqual(concluidos.map(c => c.id), [3, 1], "os mais novos primeiro");
  assert.ok(concluido(l[0]) && !concluido(l[1]));
});

// ---------------------------------------------------------------- v6 (pack P4)

test("v6: na esteira de quem administra, erro primeiro e quem espera há mais tempo no topo", () => {
  const l = [
    { id: 130, cdStatus: "ABERTO", cdTipo: "MELHORIA", dhCriacao: "2026-12-16T09:00" },
    { id: 97, cdStatus: "ABERTO", cdTipo: "DUVIDA", dhCriacao: "2026-12-07T09:00" },
    { id: 121, cdStatus: "EM_ANDAMENTO", cdTipo: "MELHORIA", dhCriacao: "2026-12-13T09:00" },
    { id: 140, cdStatus: "ABERTO", cdTipo: "ERRO", dhCriacao: "2026-12-16T11:00" },
    { id: 90, cdStatus: "RESOLVIDO", cdTipo: "ERRO", dhCriacao: "2026-12-01T09:00" },
  ];
  assert.deepEqual(separarConcluidos(l, "admin").esteira.map(c => c.id), [140, 97, 121, 130]);
  assert.deepEqual(separarConcluidos(l).esteira.map(c => c.id), [140, 130, 97, 121], "para a pessoa, continua do mais novo");
  assert.deepEqual(separarConcluidos(l, "admin").concluidos.map(c => c.id), [90]);
});

test("v6: dias esperando desde que o chamado foi aberto", () => {
  assert.equal(diasEsperando({ cdStatus: "ABERTO", dhCriacao: "2026-12-07T23:50:00" }, "2026-12-16"), 9);
  assert.equal(diasEsperando({ cdStatus: "ABERTO", dhCriacao: "2026-12-16T08:00:00" }, "2026-12-16"), 0);
  assert.equal(diasEsperando({ cdStatus: "ABERTO", dhCriacao: "2026-12-17T08:00:00" }, "2026-12-16"), 0, "nunca negativo");
  assert.equal(diasEsperando({ cdStatus: "ABERTO", dhCriacao: "2026-02-28T08:00:00" }, "2026-03-01"), 1);
  assert.equal(rotuloEspera(0), "hoje");
  assert.equal(rotuloEspera(1), "1 dia");
  assert.equal(rotuloEspera(9), "9 dias");
  assert.equal(hojeLocal(new Date(2026, 11, 6, 23, 59)), "2026-12-06");
});

test("v6: busca por título, descrição e número; filtros de pessoa, status e tipo", () => {
  const l = [
    { id: 97, idUsuario: 5, nmUsuario: "Maria", cdStatus: "ABERTO", cdTipo: "ERRO", dhCriacao: "2026-12-07", nmTitulo: "Filtro por obra no Cronograma", txDescricao: "Some ao trocar de semana" },
    { id: 121, idUsuario: 6, nmUsuario: "Bruno", cdStatus: "EM_ANDAMENTO", cdTipo: null, dhCriacao: "2026-12-13", nmTitulo: "Botão de exportar", txDescricao: "Quero exportar a Dúvida em PDF" },
    { id: 130, idUsuario: 5, nmUsuario: "Maria", cdStatus: "ABERTO", cdTipo: "DUVIDA", dhCriacao: "2026-12-16", nmTitulo: "Como uso o mapa?", txDescricao: "Não achei" },
  ];
  const ids = (f: Partial<typeof FILTRO_VAZIO>) => filtrarChamados(l, { ...FILTRO_VAZIO, ...f }).map(c => c.id);
  assert.deepEqual(ids({}), [97, 121, 130]);
  assert.deepEqual(ids({ busca: "cronograma" }), [97]);
  assert.deepEqual(ids({ busca: "  SEMANA " }), [97], "descrição, sem diferença de maiúsculas");
  assert.deepEqual(ids({ busca: "duvida" }), [121], "sem acento acha com acento");
  assert.deepEqual(ids({ busca: "#130" }), [130]);
  assert.deepEqual(ids({ busca: "121" }), [121]);
  assert.deepEqual(ids({ idUsuario: 5 }), [97, 130]);
  assert.deepEqual(ids({ status: "EM_ANDAMENTO" }), [121]);
  assert.deepEqual(ids({ tipo: "MELHORIA" }), [121], "sem tipo conta como melhoria");
  assert.deepEqual(ids({ idUsuario: 5, tipo: "ERRO", busca: "obra" }), [97]);
  assert.deepEqual(pessoasDosChamados(l), [{ id: 6, nome: "Bruno" }, { id: 5, nome: "Maria" }]);
});

test("v6: tipo do chamado com rótulo e cor; os antigos são melhoria", () => {
  assert.equal(rotuloTipo("ERRO"), "Erro");
  assert.equal(rotuloTipo("DUVIDA"), "Dúvida");
  assert.equal(rotuloTipo(null), "Melhoria");
  assert.match(classeTipo("ERRO"), /red/);
});

test("v6: recusar exige o motivo", () => {
  assert.equal(problemaDaResposta("ABERTO", "RECUSADO", "  "), MSG_RECUSA_SEM_MOTIVO);
  assert.equal(problemaDaResposta("ABERTO", "RECUSADO", "Já existe em Filtros"), null);
  assert.equal(problemaDaResposta("RECUSADO", "RECUSADO", ""), null, "já recusado fica como está");
  assert.equal(problemaDaResposta("ABERTO", "RESOLVIDO", ""), null);
});

test("v6: quem abriu reabre o resolvido só dentro dos 7 dias", () => {
  const resolvido = (dh: string) => ({ cdStatus: "RESOLVIDO", dhCriacao: "2026-12-01T10:00", dhAtualizacao: dh });
  assert.ok(podeReabrir(resolvido("2026-12-09T10:00"), "2026-12-16"));
  assert.ok(!podeReabrir(resolvido("2026-12-08T10:00"), "2026-12-16"));
  assert.ok(!podeReabrir({ cdStatus: "RECUSADO", dhCriacao: "2026-12-15", dhAtualizacao: "2026-12-15" }, "2026-12-16"));
  assert.ok(podeReabrir({ cdStatus: "RESOLVIDO", dhCriacao: "2026-12-15", dhAtualizacao: null }, "2026-12-16"));
});

test("v6: chamado respondido não é excluído; sem resposta, o administrador exclui (spam ou duplicado)", () => {
  const aberto = { cdStatus: "ABERTO", dhCriacao: "2026-12-16", txResposta: null, idUsuarioResposta: null };
  assert.ok(podeExcluir(aberto, true));
  assert.ok(podeExcluir(aberto, false));
  assert.ok(!podeExcluir({ ...aberto, txResposta: "Vou ver" }, true));
  assert.ok(!podeExcluir({ ...aberto, cdStatus: "EM_ANDAMENTO", idUsuarioResposta: 1 }, true), "só mudou o status já conta");
  assert.ok(!podeExcluir({ ...aberto, cdStatus: "EM_ANDAMENTO" }, false));
});

test("v6: concluídos de 300 em 300 sem repetir", () => {
  assert.ok(temMaisConcluidos(PAGINA_CONCLUIDOS));
  assert.ok(!temMaisConcluidos(PAGINA_CONCLUIDOS - 1));
  const l = [
    { id: 50, cdStatus: "ABERTO", dhCriacao: "2026-12-01" },
    { id: 40, cdStatus: "RESOLVIDO", dhCriacao: "2026-11-01" },
    { id: 30, cdStatus: "RECUSADO", dhCriacao: "2026-10-01" },
  ];
  assert.equal(antesDeConcluidos(l), 30);
  assert.equal(antesDeConcluidos([l[0]]), null);
  assert.deepEqual(juntarChamados(l, [{ id: 30, cdStatus: "RECUSADO", dhCriacao: "x" }, { id: 20, cdStatus: "RESOLVIDO", dhCriacao: "2026-09-01" }]).map(c => c.id), [50, 40, 30, 20]);
});
