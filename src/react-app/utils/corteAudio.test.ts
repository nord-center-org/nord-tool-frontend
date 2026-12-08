import assert from "node:assert/strict";
import { test } from "node:test";
import { editarWav, type CorteAudio } from "./corteAudio.ts";

function corte(ajustes: Partial<CorteAudio> = {}): CorteAudio {
  return { inicio: 0, fim: 0.0005, ganhoDb: 0, fadeEntrada: 0, fadeSaida: 0, ...ajustes };
}

test("corta sem alterar a fonte e mantém os dois canais intercalados", () => {
  const a = Float32Array.of(0.1, 0.5, -1, 0.3), b = Float32Array.of(0, -0.5, 1, 0);
  const wav = editarWav([a, b], 8_000, corte({ inicio: 1 / 8000, fim: 3 / 8000 }));
  const d = new DataView(wav);
  assert.equal(new TextDecoder().decode(wav.slice(0, 4)), "RIFF");
  assert.equal(d.getUint16(22, true), 2);
  assert.equal(d.getUint32(24, true), 8_000);
  assert.equal(d.getUint32(40, true), 8);
  assert.deepEqual([44, 46, 48, 50].map(p => d.getInt16(p, true)), [16_384, -16_384, -32_768, 32_767]);
  assert.equal(a[1], 0.5);
});

test("ganho limita picos e fades suavizam os limites", () => {
  const d = new DataView(editarWav([Float32Array.of(1, 1, -1, -1)], 8_000,
    corte({ ganhoDb: 12, fadeEntrada: 1 / 8000, fadeSaida: 1 / 8000 })));
  assert.deepEqual([44, 46, 48, 50].map(p => d.getInt16(p, true)), [0, 32_767, -32_768, 0]);
});

test("rejeita faixa inválida, canais diferentes e fades maiores que o corte", () => {
  const f = Float32Array.of(0.5, 0.3, 0.2, 0);
  assert.throws(() => editarWav([f], 8_000, corte({ inicio: Number.NaN })), /intervalo/);
  assert.throws(() => editarWav([f, new Float32Array(3)], 8_000, corte()), /incompatível/);
  assert.throws(() => editarWav([f], 8_000, corte({ fadeEntrada: 3 / 8000, fadeSaida: 3 / 8000 })), /volume/);
});
