import { test } from "node:test";
import assert from "node:assert/strict";
import {
  avisoInicios, ciclosIniciados, corDaCelula, dataHoraCurta, diasPendente, filtrar, FILTROS_VAZIOS, lerListaFvs, linhasExportacao, linhasVisao, linkValido,
  mesmaLista, mover, pendenciasDe, resumoLote, podeAbrirReinspecao, resumo, statusPermitidos, textoDaCelula, textoDiasPendente, textoEvento, visaoPorCiclo,
  type EventoFv, type FvRegistro, type NomesFv,
} from "./fvs.ts";
import type { ModeloEscadinha } from "./escadinhaCury.ts";

const modelo: ModeloEscadinha = {
  versao: 2, diasPeriodo: 15,
  ciclos: [
    { id: "c1", nome: "Ciclo 1", cor: "#000000", dias: 15, metaPav: 1, metasAtivas: true, atividades: [{ id: "a1", nome: "Fôrma", camada: "estrutura" as never }, { id: "a2", nome: "Armação", camada: "estrutura" as never }] },
    { id: "c2", nome: "Ciclo 2", cor: "#000000", dias: 15, metaPav: 1, metasAtivas: true, atividades: [{ id: "a3", nome: "Desforma", camada: "estrutura" as never }] },
  ],
};

test("ciclo começa com a primeira atividade executada ou em execução, em qualquer lado", () => {
  const r = ciclosIniciados(modelo, 1, {
    "p1|A|a1": { s: "E" }, "p1|B|a2": { s: "X" }, "p2|B|a2": { s: "O" }, "p3|A|a1": { s: "N" }, "p4|A|a3": { s: "V" }, "p5|A|zz": { s: "E" },
  });
  assert.deepEqual(r, [{ idTorre: 1, pavimento: "p1", ciclo: "c1" }, { idTorre: 1, pavimento: "p2", ciclo: "c1" }]);
});

test("lista do Configurar: uma por linha, sem vazios e sem repetir", () => {
  assert.deepEqual(lerListaFvs("FV-01  Armação\n\nfv-01 armação\r\n FV-02 Fôrma "), ["FV-01 Armação", "FV-02 Fôrma"]);
});

let id = 0;
const fv = (p: Partial<FvRegistro>): FvRegistro => ({
  id: ++id, idTorre: 1, nmTorre: "Torre 1", cdPavimento: "p1", cdCiclo: "c1", nmFv: "FV-01", txLink: null, cdStatus: "PENDENTE_CRIAR",
  automatica: true, nmUsuario: null, dhCriacao: "", dhAtualizacao: "", ...p,
});

test("visão por ciclo, resumo e filtros", () => {
  const lista = [
    fv({}), fv({ nmFv: "FV-02", cdStatus: "APROVADA", txLink: "https://x" }), fv({ cdPavimento: "p2" }),
    fv({ cdCiclo: "c2", cdStatus: "CANCELADA" }), fv({ idTorre: 2 }),
  ];
  const v = visaoPorCiclo(lista, 1);
  assert.deepEqual(v.get("p1")?.get("c1"), { total: 2, pendentes: 1, aprovadas: 1, reprovadas: 0 });
  assert.equal(v.get("p1")?.has("c2"), false);
  assert.equal(resumo(lista).PENDENTE_CRIAR, 3);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, idTorre: 1, soPendentes: true }).length, 2);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, busca: "fv-02" }).length, 1);
  assert.ok(linkValido("https://app.snag/fv/1") && linkValido("") && !linkValido("snag/fv"));
});

// ---------- v2 ----------

test("P3-01: célula com aprovadas e uma REPROVADA fica vermelha e diz \"1 reprovada\"", () => {
  const lista = [
    fv({ nmFv: "A", cdStatus: "APROVADA", txLink: "https://x" }), fv({ nmFv: "B", cdStatus: "APROVADA", txLink: "https://x" }),
    fv({ nmFv: "C", cdStatus: "REPROVADA", txLink: "https://x" }),
  ];
  const c = visaoPorCiclo(lista, 1).get("p1")?.get("c1");
  assert.deepEqual(c, { total: 3, pendentes: 0, aprovadas: 2, reprovadas: 1 });
  assert.equal(corDaCelula(c!), "vermelho");
  assert.equal(textoDaCelula(c!), "1 reprovada");
  // Reprovadas pesam mais que pendentes no texto.
  assert.equal(textoDaCelula({ total: 4, pendentes: 2, aprovadas: 0, reprovadas: 2 }), "2 reprovadas");
  assert.equal(textoDaCelula({ total: 3, pendentes: 2, aprovadas: 1, reprovadas: 0 }), "2 pendentes");
});

test("P3-01: cores da célula (pendente, todas aprovadas, resto) e célula só com canceladas some", () => {
  assert.equal(corDaCelula({ total: 2, pendentes: 1, aprovadas: 1, reprovadas: 0 }), "vermelho");
  assert.equal(corDaCelula({ total: 2, pendentes: 0, aprovadas: 2, reprovadas: 0 }), "verde");
  assert.equal(corDaCelula({ total: 2, pendentes: 0, aprovadas: 1, reprovadas: 0 }), "azul");
  assert.equal(textoDaCelula({ total: 2, pendentes: 0, aprovadas: 2, reprovadas: 0 }), "2 ok");
  const v = visaoPorCiclo([fv({ cdPavimento: "p9", cdStatus: "CANCELADA" }), fv({ cdPavimento: "p9", nmFv: "X", cdStatus: "CANCELADA" })], 1);
  assert.equal(v.has("p9"), false);
});

test("P3-08: reprovada com reinspeção aprovada deixa de contar e a célula volta a ficar verde", () => {
  const original = fv({ id: 500, nmFv: "FV-02", cdStatus: "REPROVADA", txLink: "https://x" });
  const outra = fv({ nmFv: "FV-01", cdStatus: "APROVADA", txLink: "https://x" });
  const re1 = fv({ nmFv: "FV-02 (reinspeção 1)", cdStatus: "PENDENTE_CRIAR", idFvOrigem: 500, automatica: false });
  let c = visaoPorCiclo([original, outra, re1], 1).get("p1")?.get("c1");
  assert.deepEqual(c, { total: 3, pendentes: 1, aprovadas: 1, reprovadas: 1 });
  assert.equal(podeAbrirReinspecao(original, [original, outra, re1]), false);
  const aprovada = { ...re1, cdStatus: "APROVADA" as const, txLink: "https://y" };
  c = visaoPorCiclo([original, outra, aprovada], 1).get("p1")?.get("c1");
  assert.deepEqual(c, { total: 2, pendentes: 0, aprovadas: 2, reprovadas: 0 });
  assert.equal(corDaCelula(c!), "verde");
  assert.deepEqual(pendenciasDe([original, outra, aprovada]), { pendentes: 0, reprovadas: 0 });
  // Reinspeção reprovada: pode abrir outra, a partir da original.
  const reprovada = { ...re1, cdStatus: "REPROVADA" as const, txLink: "https://y" };
  assert.equal(podeAbrirReinspecao(original, [original, reprovada]), true);
  assert.equal(podeAbrirReinspecao(reprovada, [original, reprovada]), true);
  assert.equal(podeAbrirReinspecao(outra, [outra]), false);
  assert.deepEqual(pendenciasDe([original, reprovada, fv({ nmFv: "Z" })]), { pendentes: 1, reprovadas: 2 });
});

test("P3-02: sem link só Pendente criar e Cancelada", () => {
  assert.deepEqual(statusPermitidos("  "), ["PENDENTE_CRIAR", "CANCELADA"]);
  assert.equal(statusPermitidos("https://snag/1").length, 6);
});

test("P3-04/P3-05: lista mudou, mover para cima e para baixo", () => {
  assert.ok(mesmaLista(["a", "b"], ["a", "b"]));
  assert.ok(!mesmaLista(["a", "b"], ["b", "a"]));
  assert.ok(!mesmaLista(["a"], ["a", "b"]));
  assert.deepEqual(mover(["a", "b", "c"], 2, -1), ["a", "c", "b"]);
  assert.deepEqual(mover(["a", "b", "c"], 0, 1), ["b", "a", "c"]);
  const lista = ["a", "b"];
  assert.equal(mover(lista, 0, -1), lista);
  assert.equal(mover(lista, 1, 1), lista);
});

test("P3-09: dias de pendência e ordem das mais antigas no filtro Só pendentes", () => {
  const hoje = new Date(2026, 11, 16, 9, 0);
  assert.equal(diasPendente(fv({ dhCriacao: "2026-12-10T18:00:00" }), hoje), 6);
  assert.equal(diasPendente(fv({ dhCriacao: "2026-12-16T08:00:00" }), hoje), 0);
  assert.equal(diasPendente(fv({ dhCriacao: "2026-12-10T18:00:00", cdStatus: "ABERTA" }), hoje), null);
  assert.equal(diasPendente(fv({ dhCriacao: "" }), hoje), null);
  assert.equal(textoDiasPendente(6), "pendente há 6 dias");
  assert.equal(textoDiasPendente(1), "pendente há 1 dia");
  assert.equal(textoDiasPendente(0), "pendente desde hoje");
  const lista = [fv({ nmFv: "nova", dhCriacao: "2026-12-15T10:00:00" }), fv({ nmFv: "velha", dhCriacao: "2026-12-01T10:00:00" }), fv({ nmFv: "ok", cdStatus: "ABERTA" })];
  assert.deepEqual(filtrar(lista, { ...FILTROS_VAZIOS, soPendentes: true }).map(x => x.nmFv), ["velha", "nova"]);
  assert.deepEqual(filtrar(lista, FILTROS_VAZIOS).map(x => x.nmFv), ["nova", "velha", "ok"]);
});

test("P3-13: aviso de ciclos iniciados com a concordância certa", () => {
  assert.equal(avisoInicios(1, 1), "1 ciclo começou na Escadinha: 1 FV pendente de criar.");
  assert.equal(avisoInicios(2, 6), "2 ciclos começaram na Escadinha: 6 FVs pendentes de criar.");
});

test("P3-07: frases do histórico", () => {
  const ev = (p: Partial<EventoFv>): EventoFv => ({ cdEvento: "STATUS", cdStatusDe: null, cdStatusPara: "ABERTA", txLink: null, txObservacao: null, nmUsuario: null, dhEvento: "2026-12-01T14:32:00", ...p });
  assert.equal(textoEvento(ev({ cdEvento: "CRIACAO", cdStatusPara: "PENDENTE_CRIAR" }), true), "Criada pelo início do ciclo");
  assert.equal(textoEvento(ev({ cdEvento: "CRIACAO", nmUsuario: "Ana" }), false), "Cadastrada por Ana");
  assert.equal(textoEvento(ev({ cdEvento: "CRIACAO", txObservacao: "Reinspeção de FV-02", nmUsuario: "Ana" }), false), "Reinspeção de FV-02 por Ana");
  assert.equal(textoEvento(ev({ cdStatusDe: "PENDENTE_CRIAR", txLink: "https://x", nmUsuario: "Maria" }), true), "Aberta · link colado por Maria");
  assert.equal(textoEvento(ev({ cdStatusDe: "ABERTA", cdStatusPara: "APROVADA", txLink: "https://x", nmUsuario: "Nicolas" }), true), "Aprovada por Nicolas");
  assert.equal(textoEvento(ev({ cdStatusDe: "PENDENTE_CRIAR", cdStatusPara: "CANCELADA", txObservacao: "Refeito", nmUsuario: "Ana" }), true), "Cancelada por Ana: Refeito");
  assert.equal(textoEvento(ev({ cdEvento: "LINK", txLink: "https://y" }), true), "Link do Snag trocado");
  assert.equal(textoEvento(ev({ cdEvento: "REINSPECAO", txObservacao: "FV-02 (reinspeção 1)" }), true), "Reinspeção aberta: FV-02 (reinspeção 1)");
  assert.equal(dataHoraCurta("2026-12-01T14:32:00"), "01/12 14:32");
});

test("P3-10: linhas da planilha e da visão por ciclo", () => {
  const nomes: NomesFv = {
    pavimento: (_t, id) => ({ p1: "1º pav", p2: "2º pav" } as Record<string, string>)[id] ?? id,
    pavimentos: () => [{ id: "p2", nome: "2º pav" }, { id: "p1", nome: "1º pav" }],
    ciclos: [{ id: "c1", nome: "Fôrma" }, { id: "c2", nome: "Armação" }],
  };
  const lista = [
    fv({ nmFv: "FV-01", dhCriacao: "2026-12-10T10:00:00" }),
    fv({ nmFv: "FV-02", cdPavimento: "p2", cdStatus: "APROVADA", txLink: "https://x", automatica: false }),
  ];
  const linhas = linhasExportacao(lista, nomes, new Date(2026, 11, 16));
  assert.deepEqual(linhas[0], { Torre: "Torre 1", Pavimento: "1º pav", Ciclo: "Fôrma", FV: "FV-01", Status: "Pendente criar", "Link do Snag": "", "Dias pendente": 6, Origem: "Início do ciclo", "Último usuário": "" });
  assert.equal(linhas[1]["Dias pendente"], "");
  assert.equal(linhas[1].Origem, "Manual");
  assert.deepEqual(linhasVisao(lista, nomes), [["Torre", "Pavimento", "Fôrma"], ["Torre 1", "2º pav", "1 ok"], ["Torre 1", "1º pav", "1 pendente"]]);
});

test("P3-12: resumo do status em lote", () => {
  assert.equal(resumoLote({ atualizadas: [1], recusadas: [] }), "1 FV atualizada.");
  assert.equal(
    resumoLote({ atualizadas: [1, 3], recusadas: [{ id: 2, nmFv: "FV-02", motivo: "Cole o link do Snag antes de mudar o status" }, { id: 4, nmFv: "FV-04", motivo: "Cole o link do Snag antes de mudar o status" }, { id: 9, nmFv: null, motivo: "FV não encontrada" }] }),
    "2 FVs atualizadas. 2 ficaram de fora (Cole o link do Snag antes de mudar o status): FV-02, FV-04. 1 ficou de fora (FV não encontrada): #9.",
  );
});
