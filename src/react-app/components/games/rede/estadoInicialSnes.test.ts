import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { decodificarEstadoInicialSnes, lerSaveSnes, MAX_BYTES_ESTADO_SNES } from "./estadoInicialSnes.ts";

function criarEstado(): Uint8Array {
  const bytes = new Uint8Array(0x20000 + 32).subarray(16, 0x20000 + 16);
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  view.setUint32(0, 0x4c535346);
  view.setUint32(4, 2, true);
  view.setUint32(8, bytes.byteLength, true);
  return bytes;
}

test("seed da sala exige ROM, motor e hash idênticos antes de entrar no WASM", async () => {
  const bytes = criarEstado();
  const shaEstado = createHash("sha256").update(bytes).digest("hex");
  const motor = "1".repeat(64), sha256 = "2".repeat(64);
  const esperado = { motor, sha256, shaEstado };
  const seed = { ...esperado, estado: Buffer.from(bytes).toString("base64") };
  assert.deepEqual(await decodificarEstadoInicialSnes(seed, esperado), bytes);
  await assert.rejects(decodificarEstadoInicialSnes({ ...seed, sha256: motor }, esperado));
  await assert.rejects(decodificarEstadoInicialSnes({ ...seed, motor: sha256 }, esperado));
  await assert.rejects(decodificarEstadoInicialSnes({ ...seed, shaEstado: sha256 }, esperado));
  await assert.rejects(decodificarEstadoInicialSnes({ ...seed, estado: "Z" + seed.estado.slice(1) }, esperado));
  await assert.rejects(decodificarEstadoInicialSnes({ ...seed, estado: seed.estado + "\n" }, esperado));
  const truncado = bytes.subarray(0, bytes.length - 1);
  const hashTruncado = createHash("sha256").update(truncado).digest("hex");
  await assert.rejects(decodificarEstadoInicialSnes({
    ...seed, shaEstado: hashTruncado, estado: Buffer.from(truncado).toString("base64"),
  }, { ...esperado, shaEstado: hashTruncado }));
});

test("save recebido do player exige metadados válidos e limite de memória", () => {
  const motor = "a".repeat(64), rom = "f".repeat(64);
  const estado = criarEstado();
  assert.deepEqual(lerSaveSnes({ estado, motor, rom }), { estado, motor, rom });
  assert.equal(lerSaveSnes({ estado: [1, 2], motor, rom }), null);
  assert.equal(lerSaveSnes({ estado: new Uint8Array(MAX_BYTES_ESTADO_SNES + 1), motor, rom }), null);
  assert.equal(lerSaveSnes({ estado, motor, rom: "ID" }), null);
  assert.equal(lerSaveSnes({ estado: estado.subarray(0, estado.length - 1), motor, rom }), null);
  const corrompido = estado.slice();
  corrompido[0] = 0;
  assert.equal(lerSaveSnes({ estado: corrompido, motor, rom }), null);
});


test("save do LakeSnes real passa pelo contrato e produz a mesma sequência nos dois clientes", async () => {
  // O núcleo JavaScript pertence ao player isolado, fora da compilação do app.
  type MotorTeste = {
    runFrame(): void;
    capturarEstado(): Uint8Array;
    restaurarEstado(bytes: Uint8Array): void;
    close(): void;
  };
  const caminhoMotor = "../../../../../public/games-player/snes/lake/motor.mjs";
  const { criarMotor } = await import(caminhoMotor) as {
    criarMotor(rom: Uint8Array, opcoes: { multitap: boolean }): Promise<MotorTeste>;
  };
  const rom = new Uint8Array(32768).fill(0xea);
  rom.set([0x78, 0x18, 0xfb, 0x80, 0xfe]);
  rom.set(new TextEncoder().encode("NORDTOOL MECHANIC QA "), 0x7fc0);
  rom.set([0x20, 0, 5, 0, 1, 0x33, 0, 0xcb, 0xed, 0x34, 0x12], 0x7fd5);
  new DataView(rom.buffer).setUint16(0x7ffc, 0x8000, true);
  const partida = await criarMotor(rom, { multitap: true });
  const primeiro = await criarMotor(rom, { multitap: true });
  const atrasado = await criarMotor(rom, { multitap: true });
  try {
    for (let i = 0; i < 10; i++) partida.runFrame();
    const estado = partida.capturarEstado();
    const motor = "b".repeat(64);
    const sha256 = createHash("sha256").update(rom).digest("hex");
    const shaEstado = createHash("sha256").update(estado).digest("hex");
    assert(lerSaveSnes({ estado, motor, rom: sha256 }));
    const esperado = { motor, sha256, shaEstado };
    const resposta = { ...esperado, estado: Buffer.from(estado).toString("base64") };
    primeiro.restaurarEstado(await decodificarEstadoInicialSnes(resposta, esperado));
    for (let i = 0; i < 12; i++) primeiro.runFrame();
    atrasado.restaurarEstado(await decodificarEstadoInicialSnes(resposta, esperado));
    for (let i = 0; i < 12; i++) atrasado.runFrame();
    assert.deepEqual(atrasado.capturarEstado(), primeiro.capturarEstado());
    assert.notDeepEqual(primeiro.capturarEstado(), estado);
  } finally {
    atrasado.close();
    primeiro.close();
    partida.close();
  }
});
