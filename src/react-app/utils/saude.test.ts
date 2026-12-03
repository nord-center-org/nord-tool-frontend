import { test } from "node:test";
import assert from "node:assert/strict";

import {
  atividadePorDias, composicao, diasDoMes, diasTreinadosNoMes, falta, gastoTotal, gorduraMarinha, itemDaTabela, ALIMENTOS,
  metasCalculadas, metasEfetivas, objetivo, outroMes, reescalar, sequenciaAtual, somarItens, taxaBasal, type PerfilDieta,
} from "./saude.ts";

const perfil = (x: Partial<PerfilDieta> = {}): PerfilDieta => ({
  nrPesoKg: 80, nrAlturaCm: 180, nrIdade: 30, cdSexo: "M", nrPesoMetaKg: 80, nrDiasTreino: 4, cdAtividade: "moderado",
  nrMetaKcal: null, nrMetaProteinaG: null, nrMetaCarboidratoG: null, nrMetaGorduraG: null, ...x,
});

test("taxa basal de Mifflin-St Jeor para homem e mulher", () => {
  assert.equal(taxaBasal(perfil()), 10 * 80 + 6.25 * 180 - 5 * 30 + 5); // 1780
  assert.equal(taxaBasal(perfil({ cdSexo: "F", nrPesoKg: 60, nrAlturaCm: 165, nrIdade: 25 })), 600 + 1031.25 - 125 - 161);
  assert.equal(Math.round(gastoTotal(perfil())), Math.round(1780 * 1.55));
});

test("objetivo pelo peso desejado e nível sugerido pelos dias de treino", () => {
  assert.equal(objetivo(perfil({ nrPesoMetaKg: 75 })), "perder");
  assert.equal(objetivo(perfil({ nrPesoMetaKg: 80.3 })), "manter");
  assert.equal(objetivo(perfil({ nrPesoMetaKg: 85 })), "ganhar");
  assert.equal(objetivo(perfil({ nrPesoMetaKg: null })), "manter");
  assert.deepEqual([0, 1, 3, 5, 7].map(atividadePorDias), ["sedentario", "leve", "moderado", "alto", "muito-alto"]);
});

test("metas: déficit de 20% sem passar da basal, proteína por kg e carboidrato no resto", () => {
  const m = metasCalculadas(perfil({ nrPesoMetaKg: 72 }));
  assert.equal(m.kcal, Math.round(1780 * 1.55 * 0.8));
  assert.equal(m.proteina, 160);
  assert.equal(m.gordura, 72);
  assert.equal(m.carboidrato, Math.round((1780 * 1.55 * 0.8 - 160 * 4 - 72 * 9) / 4));
  // sedentário perdendo: o déficit pararia abaixo da basal, então fica na basal
  assert.equal(metasCalculadas(perfil({ nrPesoMetaKg: 70, cdAtividade: "sedentario" })).kcal, 1780);
  assert.equal(metasCalculadas(perfil({ nrPesoMetaKg: 90 })).kcal, Math.round(1780 * 1.55 * 1.1));
  // metas manuais substituem uma a uma
  const e = metasEfetivas(perfil({ nrMetaKcal: 2000, nrMetaProteinaG: 150 }));
  assert.equal(e.kcal, 2000); assert.equal(e.proteina, 150); assert.equal(e.gordura, 72);
});

test("itens: tabela por 100 g, reescalar e somar com o que falta", () => {
  const arroz = itemDaTabela(ALIMENTOS[0], 150);
  assert.equal(arroz.nrKcal, 192);
  assert.equal(arroz.nrCarboidratoG, 42.2);
  const dobro = reescalar(arroz, 300);
  assert.equal(dobro.nrKcal, 384);
  assert.equal(dobro.nrProteinaG, 7.6); // parte do valor já arredondado (3,8 g)
  const t = somarItens([arroz, { nmAlimento: "x", nrQuantidadeG: 10, nrKcal: 8, nrProteinaG: null, nrCarboidratoG: 1, nrGorduraG: null }]);
  assert.deepEqual(t, { kcal: 200, proteina: 3.8, carboidrato: 43.2, gordura: 0.3 });
  assert.deepEqual(falta({ kcal: 2000, proteina: 150, carboidrato: 200, gordura: 60 }, t), { kcal: 1800, proteina: 146.2, carboidrato: 156.8, gordura: 59.7 });
});

test("gordura pela Marinha dos EUA, com composição e medidas que não fecham", () => {
  const h = gorduraMarinha("M", 178, 38, 88, null);
  assert.ok(h != null && h > 17 && h < 20, String(h));
  const f = gorduraMarinha("F", 165, 33, 75, 98);
  assert.ok(f != null && f > 26 && f < 30, String(f));
  assert.equal(gorduraMarinha("M", 178, 40, 38, null), null);
  assert.equal(gorduraMarinha("F", 165, 33, 75, null), null);
  assert.equal(gorduraMarinha("M", null, 38, 88, null), null);
  assert.deepEqual(composicao(80, 20), { gorda: 16, magra: 64 });
  assert.equal(composicao(null, 20), null);
});

test("faixa do mês: dias, troca de mês, sequência e dias treinados", () => {
  assert.equal(diasDoMes("2026-02-10").length, 28);
  assert.equal(diasDoMes("2028-02-10").length, 29);
  assert.equal(diasDoMes("2026-12-03")[30], "2026-12-31");
  assert.equal(outroMes("2026-12-03", 1), "2027-01-01");
  assert.equal(outroMes("2026-01-15", -1), "2025-12-01");
  const feitos = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-11-30", "2026-11-28"];
  assert.equal(sequenciaAtual(feitos, "2026-12-03"), 4);
  assert.equal(sequenciaAtual(feitos, "2026-12-04"), 4, "hoje ainda sem treino não quebra");
  assert.equal(sequenciaAtual(feitos, "2026-12-05"), 0);
  assert.equal(diasTreinadosNoMes([...feitos, "2026-12-03"], "2026-12-20"), 3);
});
