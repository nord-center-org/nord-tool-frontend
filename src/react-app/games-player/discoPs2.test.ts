import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DiscoPs2, validarDiscoPs2 } from "./discoPs2.ts";

const SETOR = 2048;

test("triagem aceita ISO9660 depois de um descritor inicial, sem ler o disco inteiro", async () => {
  const buffer = new Uint8Array(19 * SETOR);
  buffer.set([0, 67, 68, 48, 48, 49, 1], 16 * SETOR);
  buffer.set([1, 67, 68, 48, 48, 49, 1], 17 * SETOR);
  await validarDiscoPs2(new File([buffer], "disco.ISO"));
  await assert.rejects(() => validarDiscoPs2(new File([buffer], "disco.zip")), /Selecione uma ISO/);
  await assert.rejects(() => validarDiscoPs2(new File([new Uint8Array(buffer.length)], "falso.iso")), /ISO9660/);
});

test("offset acima de 4 GiB é entregue intacto e só a fatia vai para o heap", async () => {
  const cima = 7 * 1024 ** 3 + 20;
  const lidas: Array<[number, number]> = [];
  const fake = {
    size: cima + 1000,
    slice(inicio: number, fim: number) {
      lidas.push([inicio, fim]);
      return new Blob([new Uint8Array([60, 61, 62])]);
    },
  } as Blob;
  const vm = { HEAPU8: new Uint8Array(7) };
  const disco = new DiscoPs2(vm, fake, (erro) => assert.fail(erro));
  disco.read(2, cima, 3);
  assert.equal(disco.isDone(), false);
  await new Promise<void>(resolve => setImmediate(resolve));
  assert.equal(disco.getFileSize(), cima + 1000);
  assert.deepEqual(lidas, [[cima, cima + 3]]);
  assert.deepEqual([...vm.HEAPU8], [0, 0, 60, 61, 62, 0, 0]);
  assert.equal(disco.isDone(), true);
});

test("erro não confirma leitura parcial nem altera os bytes do heap", () => {
  const vm = { HEAPU8: new Uint8Array([60, 61, 62]) };
  let erros = 0;
  const disco = new DiscoPs2(vm, new Blob([Uint8Array.of(1, 2)]), () => erros++);
  disco.read(0, 0, 3);
  disco.read(0, 0, 1);
  assert.deepEqual([...vm.HEAPU8], [60, 61, 62]);
  assert.equal(disco.isDone(), false);
  assert.equal(erros, 1);
});

test("snapshots JS e WASM são os mesmos auditados e acompanhados da licença", async () => {
  const pasta = new URL("../../../public/games-player/ps2/runtime/", import.meta.url);
  for (const [arquivo, hash] of [
    ["Play.js", "c4be1ce908181d7ab21aa7e4bd5c046a739239018b4e659ef57cc33526879224"],
    ["Play.wasm", "fb6788e6baa1a7e7af90cb2b8395d91d34d0f2d38d1887610c45fc6e2b149edd"],
  ]) {
    assert.equal(createHash("sha256").update(await readFile(new URL(arquivo, pasta))).digest("hex"), hash);
  }
  assert.match(await readFile(new URL("LICENSE.txt", pasta), "utf8"), /Jean-Philip Desjardins/);
});
