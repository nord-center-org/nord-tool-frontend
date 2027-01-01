import { test } from "node:test";
import assert from "node:assert/strict";

import { avaliarDisco, lerSmart, nomeDisco, type DiscoSmart } from "./smart.ts";

const base: DiscoSmart = {
  numero: 0, modelo: "ACME SSD", ligacao: "NVMe", falhaPrevista: false, temperatura: 40, horas: 1200, remanejados: null,
  pendentes: null, semCorrecao: null, desgaste: 5, reserva: 100, reservaMinima: 10, alertaNvme: 0, errosMidia: 0,
};

test("lerSmart aceita o formato do Exe e descarta o estranho", () => {
  assert.equal(lerSmart({}), null);
  const v = lerSmart([{ numero: 1, modelo: "Disco Teste", ligacao: "SATA", falha_prevista: false, remanejados: 0, temperatura: 35 }, { modelo: "sem número" }]);
  assert.equal(v?.length, 1);
  assert.equal(v?.[0].remanejados, 0);
  assert.equal(v?.[0].desgaste, null);
  assert.equal(nomeDisco(v![0]), "Disco 2: Disco Teste (SATA)");
});

test("disco saudável fica tudo certo, com os detalhes em palavras", () => {
  const a = avaliarDisco(base);
  assert.equal(a.estado, "ok");
  assert.equal(a.detalhes, "40 °C · 1200 horas ligado · 5% de desgaste · reserva em 100%");
});

test("aviso de falha, setor pendente ou reserva baixa pedem backup", () => {
  assert.equal(avaliarDisco({ ...base, falhaPrevista: true }).estado, "backup");
  assert.equal(avaliarDisco({ ...base, alertaNvme: 4 }).estado, "backup");
  assert.equal(avaliarDisco({ ...base, reserva: 5 }).estado, "backup");
  assert.equal(avaliarDisco({ ...base, pendentes: 1 }).estado, "backup");
});

test("setor trocado, desgaste alto ou calor pedem atenção", () => {
  assert.match(avaliarDisco({ ...base, remanejados: 3 }).frase, /3 setores ruins/);
  assert.equal(avaliarDisco({ ...base, desgaste: 92 }).estado, "atencao");
  assert.equal(avaliarDisco({ ...base, temperatura: 65 }).estado, "atencao");
  assert.equal(avaliarDisco({ ...base, errosMidia: 1 }).estado, "atencao");
});

test("sem dados nunca vira alarme", () => {
  const nada: DiscoSmart = { ...base, falhaPrevista: null, temperatura: null, horas: null, desgaste: null, reserva: null, reservaMinima: null, alertaNvme: null, errosMidia: null };
  assert.equal(avaliarDisco(nada).estado, "sem");
});
