import { test } from "node:test";
import assert from "node:assert/strict";

import {
  dataBr, diasEscolhidos, diasNoPeriodo, duracaoDoVideo, itensDoPdf, nomeDoArquivo, quadrosDoVideo, rotuloDia, somarDias, textoParaCompartilhar,
  type DiaObra,
} from "./diarioObra.ts";

const dia = (id: number, dtDia: string, fotos: [number, number][] = [], resumo: string | null = null): DiaObra => ({
  id, idObra: 1, dtDia, cdStatus: "ABERTO", temPdf: false, txResumo: resumo,
  fotos: fotos.map(([fid, ordem]) => ({ id: fid, idDiario: id, txLegenda: `foto ${fid}`, nrOrdem: ordem })),
});

test("datas do diário", () => {
  assert.equal(dataBr("2026-12-01"), "01/12/2026");
  assert.equal(rotuloDia("2026-12-01"), "terça, 01/12/2026");
  assert.equal(diasNoPeriodo("2026-11-01", "2026-11-30"), 30);
  assert.equal(diasNoPeriodo("2026-12-02", "2026-12-01"), 0);
  assert.equal(somarDias("2026-12-01", -30), "2026-11-01");
  assert.equal(somarDias("2026-02-28", 1), "2026-03-01");
});

test("dias escolhidos ficam em ordem cronológica", () => {
  const dias = [dia(3, "2026-12-03"), dia(1, "2026-12-01"), dia(2, "2026-12-02")];
  assert.deepEqual(diasEscolhidos(dias, null).map(d => d.id), [1, 2, 3]);
  assert.deepEqual(diasEscolhidos(dias, new Set([3, 1])).map(d => d.id), [1, 3]);
});

test("cada dia vira uma seção do PDF com resumo e fotos", () => {
  const itens = itensDoPdf([dia(1, "2026-12-01", [[10, 1], [11, 2]], "Concretagem")]);
  assert.equal(itens[0].nmItem, "Terça, 01/12/2026");
  assert.equal(itens[0].txResposta, "Concretagem");
  assert.deepEqual(itens[0].fotos.map(f => [f.id, f.txLegenda]), [[10, "foto 10"], [11, "foto 11"]]);
});

test("vídeo de evolução: fotos em ordem de dia e de posição", () => {
  const q = quadrosDoVideo([dia(2, "2026-12-02", [[21, 2], [20, 1]]), dia(1, "2026-12-01", [[10, 1]])]);
  assert.deepEqual(q.map(x => [x.idFoto, x.data]), [[10, "2026-12-01"], [20, "2026-12-02"], [21, "2026-12-02"]]);
  assert.equal(duracaoDoVideo(30, 2), 60);
});

test("nome do arquivo e texto para compartilhar", () => {
  assert.equal(nomeDoArquivo("Obra: Sol", "2026-12-01", null, "pdf"), "Diario-de-obra-Obra-Sol-01-12-2026.pdf");
  assert.equal(nomeDoArquivo(null, "2026-11-01", "2026-11-30", "mp4"), "Diario-de-obra-01-11-2026-a-30-11-2026.mp4");
  assert.equal(textoParaCompartilhar("Sol", "2026-12-01", null, "PDF"), "Diário de obra (Sol) de 01/12/2026: segue o PDF.");
});
