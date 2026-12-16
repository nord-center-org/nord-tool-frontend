import { test } from "node:test";
import assert from "node:assert/strict";

import {
  dataBr, dataHoraBr, diasAbertos, duracaoTexto, diasEmAberto, diasEscolhidos, diasNoPeriodo, duracaoDoVideo, faltasParaFechar, fotosQueCabem, itensDoPdf,
  janelaAnterior, juntarDias, MAX_FOTOS, moverFoto, nomeDoArquivo, quadrosDoVideo, rotuloDia, rotuloEvento, semAcento, semLegenda, somarDias,
  textoParaCompartilhar, trechoDaBusca, type DiaObra,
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

test("vídeo com uma foto por dia usa a primeira na ordem (a capa)", () => {
  const dias = [dia(2, "2026-12-02", [[21, 2], [20, 1]]), dia(1, "2026-12-01", [[10, 1], [11, 2]]), dia(3, "2026-12-03")];
  assert.deepEqual(quadrosDoVideo(dias, true).map(x => [x.idFoto, x.data]), [[10, "2026-12-01"], [20, "2026-12-02"]]);
  assert.equal(quadrosDoVideo(dias).length, 4);
});

test("conferência antes de fechar: fotos sem legenda e resumo vazio", () => {
  const d = dia(1, "2026-12-01", [[10, 1], [11, 2], [12, 3]], "  ");
  d.fotos![0].txLegenda = null;
  d.fotos![1].txLegenda = "   ";
  assert.equal(semLegenda(d), 2);
  assert.deepEqual(faltasParaFechar(d), { semLegenda: 2, resumoVazio: true, fotos: 3 });
  const completo = dia(2, "2026-12-01", [[20, 1]], "Concretagem");
  assert.equal(semLegenda(completo), 0);
  assert.equal(faltasParaFechar(completo), null);
  assert.deepEqual(faltasParaFechar(dia(3, "2026-12-01", [[30, 1]])), { semLegenda: 0, resumoVazio: true, fotos: 1 });
});

test("dias que ficaram abertos antes de hoje", () => {
  const fechado = { ...dia(3, "2026-12-07"), cdStatus: "FECHADO" as const };
  const dias = [dia(1, "2026-12-09"), dia(2, "2026-12-07"), fechado, dia(4, "2026-12-08")];
  assert.deepEqual(diasAbertos(dias, "2026-12-09").map(d => d.id), [4, 2]);
  assert.equal(diasEmAberto("2026-12-07", "2026-12-09"), 2);
  assert.equal(diasEmAberto("2026-12-09", "2026-12-09"), 0);
  assert.equal(diasEmAberto("2026-12-10", "2026-12-09"), 0);
});

test("lista em janelas de 60 dias sem repetir", () => {
  assert.deepEqual(janelaAnterior("2026-12-01"), { de: "2026-10-02", ate: "2026-11-30" });
  const juntos = juntarDias([dia(3, "2026-12-03"), dia(2, "2026-11-30")], [dia(2, "2026-11-30"), dia(1, "2026-10-05")]);
  assert.deepEqual(juntos.map(d => d.id), [3, 2, 1]);
});

test("mover foto troca de lugar com a vizinha e não sai dos limites", () => {
  const fotos = dia(1, "2026-12-01", [[10, 1], [11, 2], [12, 3]]).fotos!;
  assert.deepEqual(moverFoto(fotos, 2, -1), [10, 12, 11]);
  assert.deepEqual(moverFoto(fotos, 0, 1), [11, 10, 12]);
  assert.deepEqual(moverFoto(fotos, 0, -1), [10, 11, 12]);
  assert.deepEqual(moverFoto(fotos, 2, 1), [10, 11, 12]);
});

test("limite de fotos do dia", () => {
  assert.equal(MAX_FOTOS, 40);
  assert.equal(fotosQueCabem(12, 50), 28);
  assert.equal(fotosQueCabem(12, 5), 5);
  assert.equal(fotosQueCabem(40, 3), 0);
  assert.equal(fotosQueCabem(45, 3), 0);
});

test("busca: trecho em volta do termo, sem diferenciar acento", () => {
  assert.equal(semAcento("Concretação"), "concretacao");
  assert.equal(trechoDaBusca("Concretagem da laje do 5º pavimento", "LAJE"), "Concretagem da laje do 5º pavimento");
  assert.equal(trechoDaBusca("Chegada do aço da torre B", "aco"), "Chegada do aço da torre B");
  const longo = `${"a".repeat(60)} concretagem ${"b".repeat(60)}`;
  assert.equal(trechoDaBusca(longo, "concretagem", 5), "…aaaa concretagem bbbb…");
  assert.equal(trechoDaBusca("Fachada", "laje"), null);
  assert.equal(trechoDaBusca(null, "laje"), null);
  assert.equal(trechoDaBusca("Fachada", "  "), null);
});

test("histórico: data e hora curtas e rótulos", () => {
  assert.equal(dataHoraBr("2026-12-05T17:42:10"), "05/12 17:42");
  assert.equal(dataHoraBr("2026-12-05"), "05/12");
  assert.equal(dataHoraBr(null), "");
  assert.deepEqual((["ABERTO", "FECHADO", "REABERTO"] as const).map(rotuloEvento), ["Aberto", "Fechado", "Reaberto"]);
});

test("duração do vídeo em texto", () => {
  assert.equal(duracaoTexto(45), "45 s");
  assert.equal(duracaoTexto(240), "4 min");
  assert.equal(duracaoTexto(2960), "49 min");
  assert.equal(duracaoTexto(3900), "1 h 05 min");
  assert.equal(duracaoTexto(-3), "0 s");
});
