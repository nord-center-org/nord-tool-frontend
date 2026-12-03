import { test } from "node:test";
import assert from "node:assert/strict";
import { alertasDeMistura, filtrar, FILTROS_VAZIOS, indicadores, mapaDeCalor, saldo, saldoBaixo, saldoPorLote, validar, LOTE_VAZIO } from "./loteCeramica.ts";
import type { LoteCeramica, StatusLote } from "./loteCeramica.ts";

/** Massa de teste (fictícia): só os testes usam; a tela abre vazia e grava no banco. */
function exemplos(): LoteCeramica[] {
  const F1 = "Cerâmica Exemplo Alfa (fictício)";
  const F2 = "Revestimentos Demo Beta (fictício)";
  const F3 = "Porcelanato Teste Gama (fictício)";
  const P1 = "Porcelanato 60x60 Cinza Acetinado (exemplo)";
  const P2 = "Piso 45x45 Bege Rústico (exemplo)";
  const P3 = "Revestimento 30x60 Branco Brilho (exemplo)";
  const r = (id: number, torre: string, pavimento: string, ambiente: string, fornecedor: string, produto: string, lote: string, tonalidade: string,
    calibre: string, fab: string, rec: string, recebida: number, aplicada: number, nf: string, status: StatusLote, obs = ""): LoteCeramica => ({
    id: `ex-${id}`, torre, pavimento, ambiente, fornecedor, produto, lote, tonalidade, calibre, dataFabricacao: fab, dataRecebimento: rec,
    qtdRecebida: recebida, qtdAplicada: aplicada, notaFiscal: nf, status, observacoes: obs,
  });
  return [
    r(1, "Torre A", "1º pavimento", "Apto 11 · Sala", F1, P1, "LT-1001", "T1", "C1", "2026-08-04", "2026-09-02", 120, 118, "NF-0001 (exemplo)", "Aplicado"),
    r(2, "Torre A", "2º pavimento", "Apto 21 · Cozinha", F1, P1, "LT-1001", "T1", "C1", "2026-08-04", "2026-09-02", 110, 105, "NF-0001 (exemplo)", "Aplicado"),
    r(3, "Torre A", "3º pavimento", "Apto 31 · Sala", F1, P1, "LT-1001", "T1", "C1", "2026-08-04", "2026-09-02", 100, 96, "NF-0001 (exemplo)", "Aplicado"),
    r(4, "Torre A", "3º pavimento", "Apto 32 · Sala", F1, P1, "LT-1007", "T2", "C1", "2026-09-10", "2026-10-01", 100, 64, "NF-0014 (exemplo)", "Em aplicação",
      "Lote novo entrou no mesmo pavimento: conferir a tonalidade antes de seguir."),
    r(5, "Torre A", "4º pavimento", "Apto 41 · Banheiro", F3, P3, "LT-3002", "B1", "C2", "2026-08-20", "2026-09-15", 80, 30, "NF-0021 (exemplo)", "Em aplicação"),
    r(6, "Torre A", "5º pavimento", "Estoque do canteiro", F1, P1, "LT-1007", "T2", "C1", "2026-09-10", "2026-10-01", 150, 0, "NF-0014 (exemplo)", "Em estoque"),
    r(7, "Torre B", "1º pavimento", "Apto 11 · Área de serviço", F2, P2, "LT-2005", "B3", "C1", "2026-07-28", "2026-08-25", 90, 88, "NF-0032 (exemplo)", "Aplicado"),
    r(8, "Torre B", "2º pavimento", "Apto 22 · Sala", F2, P2, "LT-2005", "B3", "C1", "2026-07-28", "2026-08-25", 95, 91, "NF-0032 (exemplo)", "Aplicado"),
    r(9, "Torre B", "3º pavimento", "Apto 31 · Sala", F2, P2, "LT-2005", "B3", "C1", "2026-07-28", "2026-08-25", 85, 60, "NF-0032 (exemplo)", "Em aplicação"),
    r(10, "Torre B", "3º pavimento", "Apto 33 · Sala", F2, P2, "LT-2005", "B4", "C1", "2026-07-28", "2026-09-30", 85, 42, "NF-0040 (exemplo)", "Em aplicação",
      "Mesmo lote, mas a caixa veio marcada com outra tonalidade."),
    r(11, "Torre B", "4º pavimento", "Apto 42 · Cozinha", F3, P3, "LT-3002", "B1", "C2", "2026-08-20", "2026-09-15", 70, 0, "NF-0021 (exemplo)", "Reprovado",
      "Peças com empeno na inspeção de recebimento (exemplo)."),
    r(12, "Torre C", "1º pavimento", "Apto 12 · Sala", F3, P1, "LT-3010", "T1", "C1", "2026-09-01", "2026-09-28", 130, 124, "NF-0055 (exemplo)", "Aplicado"),
    r(13, "Torre C", "2º pavimento", "Apto 21 · Sala", F3, P1, "LT-3010", "T1", "C1", "2026-09-01", "2026-09-28", 60, 58, "NF-0055 (exemplo)", "Aplicado"),
    r(14, "Torre C", "2º pavimento", "Apto 21 · Sala", F3, P1, "LT-3010", "T1", "C2", "2026-09-01", "2026-10-05", 60, 20, "NF-0061 (exemplo)", "Em aplicação",
      "Calibre diferente no mesmo ambiente: risco de junta irregular."),
    r(15, "Torre C", "3º pavimento", "Estoque do canteiro", F1, P3, "LT-1012", "B2", "C1", "2026-10-02", "2026-10-20", 200, 0, "NF-0070 (exemplo)", "Em estoque"),
  ];
}

test("exemplos: 15 registros fictícios em 3 torres", () => {
  const e = exemplos();
  assert.equal(e.length, 15);
  assert.deepEqual([...new Set(e.map(l => l.torre))].sort(), ["Torre A", "Torre B", "Torre C"]);
  assert.ok(e.every(l => /fictício/.test(l.fornecedor)), "fornecedores marcados como fictícios");
});

test("alerta de mistura: lote, tonalidade e calibre diferentes no mesmo pavimento ou ambiente", () => {
  const a = alertasDeMistura(exemplos());
  const locais = a.map(x => x.local);
  assert.ok(locais.includes("Torre A · 3º pavimento") && a.find(x => x.local === "Torre A · 3º pavimento")!.motivos.includes("lote"));
  assert.ok(a.find(x => x.local === "Torre B · 3º pavimento")!.motivos.includes("tonalidade"));
  assert.ok(a.find(x => x.local === "Torre C · 2º pavimento")!.motivos.includes("calibre"));
  assert.equal(a.length, 3);
  // estoque e reprovado não contam: o 5º da Torre A (estoque) não gera alerta
  assert.ok(!locais.some(l => l.startsWith("Torre A · 5º")));
});

test("indicadores e saldo", () => {
  const i = indicadores(exemplos());
  assert.equal(i.alertas, 3);
  assert.ok(i.recebido > i.aplicado && i.saldo === Math.round((i.recebido - i.aplicado) * 100) / 100);
  assert.equal(saldo({ qtdRecebida: 100, qtdAplicada: 96 }), 4);
  assert.equal(saldoBaixo(100, 96), true);
  assert.equal(saldoBaixo(100, 50), false);
  assert.equal(saldoBaixo(0, 0), false);
  const s = saldoPorLote(exemplos());
  assert.ok(s.every(x => x.saldo === Math.round((x.recebido - x.aplicado) * 100) / 100));
  assert.ok(!s.some(x => x.lote === "LT-3002" && x.recebido === 150), "reprovado fica fora do saldo");
});

test("mapa de calor marca os pavimentos com mistura", () => {
  const m = mapaDeCalor(exemplos());
  assert.deepEqual(m.torres, ["Torre A", "Torre B", "Torre C"]);
  assert.equal(m.celulas.find(c => c.torre === "Torre A" && c.pavimento === "3º pavimento")!.misturado, true);
  assert.equal(m.celulas.find(c => c.torre === "Torre A" && c.pavimento === "1º pavimento")!.misturado, false);
});

test("filtros e validação", () => {
  assert.equal(filtrar(exemplos(), { ...FILTROS_VAZIOS, torre: "Torre B" }).length, 5);
  assert.equal(filtrar(exemplos(), { ...FILTROS_VAZIOS, busca: "lt-1007" }).length, 2);
  assert.equal(filtrar(exemplos(), { ...FILTROS_VAZIOS, status: "Reprovado" }).length, 1);
  assert.equal(validar(LOTE_VAZIO), "Informe a torre.");
  const ok = { ...LOTE_VAZIO, torre: "T", pavimento: "P", fornecedor: "F", lote: "L", qtdRecebida: 10, qtdAplicada: 5 };
  assert.equal(validar(ok), null);
  assert.match(validar({ ...ok, qtdAplicada: 11 }) ?? "", /não pode passar/);
});
