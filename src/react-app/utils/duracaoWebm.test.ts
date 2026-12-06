import assert from "node:assert/strict";
import test from "node:test";
import { completarDuracaoWebm, tempoContinuoParaWebm, videoSignificativamenteMaisCurto } from "./duracaoWebm.ts";

const HDR = [0x1a, 0x45, 0xdf, 0xa3, 0x80];
const SEG = [0x18, 0x53, 0x80, 0x67, 0xff];
const INFO = [0x15, 0x49, 0xa9, 0x66];
const APP = [0x57, 0x41, 0x86, ...new TextEncoder().encode("Chrome")];
const RESTO = [0x16, 0x54, 0xae, 0x6b, 0x80, 0x1f, 0x43, 0xb6, 0x75, 0xff, 99, 173, 42];
const ARQUIVO = (dentro: number[], tipo = "video/webm", antes: number[] = [], seg = SEG) =>
  new Blob([Uint8Array.from([...HDR, ...seg, ...antes, ...INFO, 0x80 | dentro.length, ...dentro, ...RESTO])], { type: tipo });

test("insere 3:36 em Info sem alterar o conteúdo dos clusters nem o original", async () => {
  const original = ARQUIVO([...APP, 0x2a, 0xd7, 0xb1, 0x83, 0x07, 0xa1, 0x20]);
  const antes = new Uint8Array(await original.arrayBuffer());
  const novo = await completarDuracaoWebm(original, 216);
  const b = new Uint8Array(await novo.arrayBuffer());
  const inicio = HDR.length + SEG.length + INFO.length + 1 + APP.length + 7;
  assert.deepEqual([...b.slice(inicio, inicio + 3)], [0x44, 0x89, 0x88]);
  assert.equal(new DataView(b.buffer).getFloat64(inicio + 3), 432000); // TimestampScale 0,5 ms
  assert.deepEqual([...b.slice(-RESTO.length)], RESTO);
  assert.deepEqual(new Uint8Array(await original.arrayBuffer()), antes);
  assert.equal(await completarDuracaoWebm(novo, 217), novo);
});

test("não reescreve MP4, entradas truncadas, indexadas, com CRC ou de outro gravador", async () => {
  for (const blob of [
    ARQUIVO(APP, "video/mp4"), ARQUIVO(APP, "video/webm", [0x11, 0x4d, 0x9b, 0x74, 0x80]),
    ARQUIVO([...APP, 0xbf, 0x81, 42]), ARQUIVO([], "video/webm"),
    ARQUIVO(APP, "video/webm", [], [...SEG.slice(0, -1), 0xa0]),
    new Blob([Uint8Array.of(0x1a, 0x45)], { type: "video/webm" }),
  ]) assert.equal(await completarDuracaoWebm(blob, 216), blob);
});

test("não conserta com tempo de relógio se as partes terminaram cedo", () => {
  assert.equal(tempoContinuoParaWebm(216, 214700), true);
  for (const t of [0, -1, 2000, 219000, Infinity, NaN]) assert.equal(tempoContinuoParaWebm(216, t), false);
});

test("avisa só quando a duração finita do arquivo diverge materialmente da Galeria", () => {
  assert.equal(videoSignificativamenteMaisCurto(216, 2), true);
  for (const t of [216, 214.8, NaN, Infinity, 0]) assert.equal(videoSignificativamenteMaisCurto(216, t), false);
  assert.equal(videoSignificativamenteMaisCurto(undefined, 2), false);
});
