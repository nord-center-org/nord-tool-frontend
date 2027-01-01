import assert from "node:assert/strict";
import { test } from "node:test";

import { falasEm, guardarPosicao, lerLegenda, lerPosicao, montarLista, proximo, tipoDoArquivo, tocaNoNavegador } from "./playerMidia.ts";

const SRT = "\uFEFF1\r\n00:00:01,500 --> 00:00:03,000\r\n<i>Olá</i>, obra\r\n\r\n2\r\n00:00:04,000 --> 00:00:02,000\r\nInvertida\r\n\r\n3\r\n00:01:05,000 --> 00:01:07,250\r\nDuas\r\nlinhas\r\n";
const VTT = "WEBVTT\n\nNOTE comentário\n\nfala1\n00:02.000 --> 00:04.000 align:start\n{\\an8}Primeira\n\n01:00:00.000 --> 01:00:01.000\nÚltima\n";

test("lerLegenda lê SRT com BOM, CRLF e marcas, e pula tempo invertido", () => {
  assert.deepEqual(lerLegenda(SRT), [{ ini: 1.5, fim: 3, texto: "Olá, obra" }, { ini: 65, fim: 67.25, texto: "Duas\nlinhas" }]);
});

test("lerLegenda lê VTT com horas opcionais, nota e configurações", () => {
  assert.deepEqual(lerLegenda(VTT), [{ ini: 2, fim: 4, texto: "Primeira" }, { ini: 3600, fim: 3601, texto: "Última" }]);
  assert.deepEqual(lerLegenda("texto qualquer sem tempo"), []);
});

test("falasEm aplica o atraso", () => {
  const l = lerLegenda(SRT);
  assert.deepEqual(falasEm(l, 2), ["Olá, obra"]);
  assert.deepEqual(falasEm(l, 3), []);
  assert.deepEqual(falasEm(l, 4, 2), ["Olá, obra"]);
  assert.deepEqual(falasEm(l, 1, -1), ["Olá, obra"]);
});

test("tipoDoArquivo e tocaNoNavegador", () => {
  assert.equal(tipoDoArquivo("aula.MP4"), "video");
  assert.equal(tipoDoArquivo("x.flac"), "audio");
  assert.equal(tipoDoArquivo("x.srt"), "legenda");
  assert.equal(tipoDoArquivo("x.bin", "audio/x-foo"), "audio");
  assert.equal(tipoDoArquivo("x.txt"), "outro");
  const p = (m: string) => (m === "video/mp4" ? "probably" : m === "audio/ogg" ? "maybe" : "");
  assert.equal(tocaNoNavegador("a.mp4", "video/mp4", p), "sim");
  assert.equal(tocaNoNavegador("a.ogg", "audio/ogg", p), "talvez");
  assert.equal(tocaNoNavegador("a.mkv", "video/x-matroska", () => "probably"), "nao");
  assert.equal(tocaNoNavegador("a.mov", "video/quicktime", p), "nao");
  assert.equal(tocaNoNavegador("a.opus", "", p), "talvez");
});

test("montarLista ordena de forma natural e liga a legenda de mesmo nome", () => {
  const f = (name: string) => ({ name });
  const l = montarLista([f("Aula 10.mp4"), f("aula 2.srt"), f("Aula 2.mp4"), f("Aula 10.pt-br.srt"), f("capa.jpg"), f("Aula 1.mp3")]);
  assert.deepEqual(l.map(x => [x.midia.name, x.legenda?.name ?? null]), [["Aula 1.mp3", null], ["Aula 2.mp4", "aula 2.srt"], ["Aula 10.mp4", "Aula 10.pt-br.srt"]]);
});

test("proximo respeita repetir a lista", () => {
  assert.equal(proximo(3, 0, false), 1);
  assert.equal(proximo(3, 2, false), null);
  assert.equal(proximo(3, 2, true), 0);
  assert.equal(proximo(0, 0, true), null);
});

test("posição: guarda no meio, esquece no começo e no fim, e limita a quantidade", () => {
  const m = new Map<string, string>();
  const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  guardarPosicao(s, "a", 120.4, 600, 1);
  assert.equal(lerPosicao(s, "a", 600), 120);
  guardarPosicao(s, "a", 598, 600, 2);
  assert.equal(lerPosicao(s, "a", 600), null);
  guardarPosicao(s, "b", 3, 600, 3);
  assert.equal(lerPosicao(s, "b", 600), null);
  for (let i = 0; i < 120; i++) guardarPosicao(s, `k${i}`, 60, 600, 10 + i);
  const todas = JSON.parse(m.get("nordtool:player-midia:posicoes")!);
  assert.equal(Object.keys(todas).length, 100);
  assert.ok(!("k0" in todas) && "k119" in todas);
  m.set("nordtool:player-midia:posicoes", "{quebrado");
  assert.equal(lerPosicao(s, "k119", 600), null);
});
