import { test } from "node:test";
import assert from "node:assert/strict";

import { dataLegivel, filaDeRemocao, filtrar, lerInstalados, lerResiduos } from "./desinstalador.ts";

const bruto = [
  { id: "0|Zeta", nome: "Zeta Editor", versao: "2", fabricante: "Ação Ltda", tamanho_kb: 100, instalado_em: "20261201", pasta: "", da_conta: false, pode: true },
  { id: "2|Alfa", nome: "Alfa", versao: "1", fabricante: "", tamanho_kb: 5000, instalado_em: "", pasta: "", da_conta: true, pode: false },
  { id: "1|Beta", nome: "Beta", tamanho_kb: 10, instalado_em: "20250101", pode: true },
  { id: "9|X", nome: "Lista errada" }, { id: "0|a\\b", nome: "Com barra" }, { id: "0|Sem" },
];

test("lê só ids das três listas, com nome", () => {
  const l = lerInstalados(bruto);
  assert.deepEqual(l.map(p => p.id), ["0|Zeta", "2|Alfa", "1|Beta"]);
  assert.equal(l[2].instaladoEm, "20250101");
  assert.equal(lerInstalados("x").length, 0);
});

test("busca sem acento, ordena e monta a fila só com quem pode sair", () => {
  const l = lerInstalados(bruto);
  assert.deepEqual(filtrar(l, "acao", "nome").map(p => p.nome), ["Zeta Editor"]);
  assert.deepEqual(filtrar(l, "", "tamanho").map(p => p.nome), ["Alfa", "Zeta Editor", "Beta"]);
  assert.deepEqual(filtrar(l, "", "data").map(p => p.nome), ["Zeta Editor", "Beta", "Alfa"]);
  assert.deepEqual(filaDeRemocao(filtrar(l, "", "nome"), new Set(["0|Zeta", "2|Alfa", "1|Beta"])).map(p => p.id), ["1|Beta", "0|Zeta"]);
  assert.equal(dataLegivel("20261201"), "01/12/2026");
  assert.equal(dataLegivel("x"), "");
});

test("lê os restos com o programa de origem e quem pede administrador", () => {
  const r = lerResiduos([{ caminho: "C:\\U\\AppData\\Zeta", bytes: 10, arquivos: 2, da_conta: true }, { caminho: "C:\\PF\\Zeta", bytes: 5, da_conta: false }, { bytes: 1 }], "Zeta");
  assert.deepEqual(r.map(x => [x.daConta, x.programa]), [[true, "Zeta"], [false, "Zeta"]]);
  assert.equal(lerResiduos(null, "x").length, 0);
});
