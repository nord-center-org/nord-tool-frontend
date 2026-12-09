import assert from 'node:assert/strict';
import test from 'node:test';
import { criarMotor, precompilarMotor } from '../public/games-player/snes/lake/motor.mjs';

test('compilação antecipada é compartilhada e cada partida tem o próprio motor', async () => {
  const antecipada = precompilarMotor();
  assert.equal(precompilarMotor(), antecipada);
  assert(await antecipada instanceof WebAssembly.Module);

  // Cartucho sintético LoROM: inicializa e permanece em um laço.
  const rom = new Uint8Array(32768).fill(0xea);
  rom.set([0x78, 0x18, 0xfb, 0x80, 0xfe]);
  rom.set(new TextEncoder().encode('NORDTOOL MECHANIC QA '), 0x7fc0);
  rom.set([0x20, 0, 5, 0, 1, 0x33, 0, 0xcb, 0xed, 0x34, 0x12], 0x7fd5);
  new DataView(rom.buffer).setUint16(0x7ffc, 0x8000, true);
  const [a, b] = await Promise.all([criarMotor(rom, { multitap: true }), criarMotor(rom, { multitap: true })]);
  try {
    assert.notEqual(a, b);
    assert.equal(a.jogadores, 5);
    assert.equal(b.pal, a.pal);
    a.runFrame();
    b.runFrame();
    const pixels = [new Uint8Array(512 * 480 * 4), new Uint8Array(512 * 480 * 4)];
    a.setPixels(pixels[0]);
    b.setPixels(pixels[1]);
    assert.deepEqual(pixels[0], pixels[1]);
  } finally {
    a.close();
    b.close();
  }
});
