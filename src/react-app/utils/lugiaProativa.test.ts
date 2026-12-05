import { test } from "node:test";
import assert from "node:assert/strict";
import type { CronogramaSemanalItem } from "../services/CronogramaSemanalService";
import { dataIso, demandasDoDia, horaDe, moverPara, somarDias, sugerirOutroDia, sugestoesDaSemana } from "./lugiaProativa.ts";

// Sábado 05/12/2026: amanhã é domingo, segunda é 07/12, terça 08/12, quinta 10/12.
const HOJE = "2026-12-05";
let seq = 0;
const pontual = (dia: string, extra: Partial<CronogramaSemanalItem> = {}): CronogramaSemanalItem => ({
  id: ++seq, nmCronogramaSemanal: `Demanda ${seq}`, nmCategoria: "trabalho" as CronogramaSemanalItem["nmCategoria"],
  nmStatusCronograma: "pendentes", flFixo: false, flProprio: true,
  dtAgendamento: `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)} 10:00:00`, ...extra,
});
const fixa = (nmDiaSemana: string): CronogramaSemanalItem => ({
  id: ++seq, nmCronogramaSemanal: `Fixa ${seq}`, nmCategoria: "trabalho" as CronogramaSemanalItem["nmCategoria"],
  nmStatusCronograma: "pendentes", flFixo: true, nmDiaSemana,
});
const varias = (n: number, dia: string) => Array.from({ length: n }, () => pontual(dia));

test("datas e horas do backend e do formulário", () => {
  assert.equal(dataIso("10/12/2026 14:30:00"), "2026-12-10");
  assert.equal(dataIso("2026-12-10T14:30"), "2026-12-10");
  assert.equal(dataIso(null), null);
  assert.equal(horaDe("10/12/2026 14:30:00"), "14:30");
  assert.equal(horaDe("2026-12-10"), "09:00");
  assert.equal(somarDias("2026-12-31", 1), "2027-01-01");
});

test("o dia conta fixas do dia da semana, pontuais e períodos; não conta finalizadas nem dias pulados", () => {
  const f = fixa("Segunda-Feira");
  const itens = [f, fixa("Terça-Feira"), pontual("2026-12-07"), pontual("2026-12-07", { nmStatusCronograma: "finalizada" }),
    pontual("2026-12-06", { dtFimAgendamento: "08/12/2026 00:00:00" })];
  assert.equal(demandasDoDia(itens, "2026-12-07").length, 3);
  assert.equal(demandasDoDia(itens, "2026-12-07", new Set([`${f.id}|2026-12-07`])).length, 2);
});

test("sugere mover de um dia cheio para o dia mais livre", () => {
  const itens = [...varias(6, "2026-12-07"), ...varias(3, "2026-12-08"), ...varias(4, "2026-12-09"), ...varias(2, "2026-12-10"),
    ...varias(4, "2026-12-11"), ...varias(4, "2026-12-12"), ...varias(4, "2026-12-06")];
  const [s, ...resto] = sugestoesDaSemana(itens, HOJE);
  assert.equal(resto.length, 0);
  assert.equal(s.de, "2026-12-07");
  assert.equal(s.para, "2026-12-10");
  assert.equal(s.cargaDe, 6);
  assert.equal(s.cargaPara, 2);
  assert.match(s.texto, /^Quinta está mais livre \(2 demandas\)\. Quer mover “Demanda \d+” de segunda \(6 demandas\) para lá\?$/);
});

test("não sugere quando nenhum dia cheio tem demanda que dá para mover", () => {
  const outra = (dia: string) => pontual(dia, { flProprio: false });
  const itens = [
    ...Array.from({ length: 3 }, () => fixa("Segunda-Feira")),
    outra("2026-12-07"), outra("2026-12-07"),
    pontual("2026-12-07", { dtFimAgendamento: "09/12/2026 00:00:00" }),
    fixa("Segunda-Feira"),
  ];
  assert.deepEqual(sugestoesDaSemana(itens, HOJE), []);
});

test("não passa do prazo: só vai para um dia até o prazo", () => {
  const itens = [...Array.from({ length: 5 }, () => fixa("Quinta-Feira")), pontual("2026-12-10", { dtPrazo: "10/12/2026 00:00:00" }),
    ...varias(4, "2026-12-06"), ...varias(4, "2026-12-07"), ...varias(4, "2026-12-08"), ...varias(4, "2026-12-09")];
  assert.deepEqual(sugestoesDaSemana(itens, HOJE), []);
});

test("respeita o 'Agora não' e prefere demanda sem prazo", () => {
  const comPrazo = pontual("2026-12-07", { dtPrazo: "20/12/2026 00:00:00" });
  const itens = [comPrazo, ...varias(5, "2026-12-07")];
  const [primeira] = sugestoesDaSemana(itens, HOJE);
  assert.notEqual(primeira.item.id, comPrazo.id);
  const ignoradas = new Set(itens.filter(i => i !== comPrazo).map(i => `${i.id}|2026-12-07`));
  const [segunda] = sugestoesDaSemana(itens, HOJE, { ignoradas });
  assert.equal(segunda.item.id, comPrazo.id);
});

test("hoje não entra e o máximo é respeitado", () => {
  const itens = [...varias(8, HOJE), ...varias(6, "2026-12-07"), ...varias(6, "2026-12-08"), ...varias(6, "2026-12-09"), ...varias(6, "2026-12-11")];
  const sugestoes = sugestoesDaSemana(itens, HOJE);
  assert.equal(sugestoes.length, 3);
  assert.ok(sugestoes.every(s => s.de !== HOJE && s.para !== HOJE));
  assert.equal(new Set(sugestoes.map(s => s.item.id)).size, 3);
});

test("no formulário: dia cheio sugere outro dia; dia normal não", () => {
  const itens = [...varias(5, "2026-12-10"), ...varias(1, "2026-12-11"), ...varias(4, "2026-12-09")];
  assert.deepEqual(sugerirOutroDia(itens, "2026-12-10", HOJE), { carga: 5, para: "2026-12-08", cargaPara: 0 });
  assert.equal(sugerirOutroDia(itens, "2026-12-09", HOJE), null);
  // Editando uma das 5: o dia volta a ter 4.
  assert.equal(sugerirOutroDia(itens, "2026-12-10", HOJE, { idIgnorar: itens[0].id }), null);
});

test("domingo não é destino e dia vazio aparece como livre", () => {
  const itens = [...varias(6, "2026-12-07"), ...varias(4, "2026-12-08"), ...varias(4, "2026-12-09"), ...varias(4, "2026-12-10"),
    ...varias(4, "2026-12-11"), ...varias(4, "2026-12-12")];
  assert.deepEqual(sugestoesDaSemana(itens, HOJE), []);
  const [s] = sugestoesDaSemana(itens.slice(0, 6), HOJE);
  assert.equal(s.para, "2026-12-08");
  assert.match(s.texto, /^Terça está livre\. Quer mover/);
});

test("mover mantém a hora e manda no formato do formulário", () => {
  const item = pontual("2026-12-07", { dtPrazo: "20/12/2026 00:00:00", dtFimAgendamento: null });
  const movido = moverPara(item, "2026-12-10");
  assert.equal(movido.dtAgendamento, "2026-12-10T10:00");
  assert.equal(movido.dtPrazo, "2026-12-20");
  assert.equal(movido.nmCronogramaSemanal, item.nmCronogramaSemanal);
});
