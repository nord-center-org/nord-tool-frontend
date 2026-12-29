import test from "node:test";
import assert from "node:assert/strict";

type No = { conectados: unknown[]; connect(d: unknown): unknown; gain?: { value: number; setTargetAtTime(v: number): void } };
const ganhos: No[] = [];
function no(): No { return { conectados: [], connect(d: unknown) { this.conectados.push(d); return d; } }; }
class AudioContextFalso {
  currentTime = 0; sampleRate = 8; state = "running"; destination = no();
  createGain() { const g = no() as No; g.gain = { value: 1, setTargetAtTime(v: number) { this.value = v; }, setValueAtTime() {}, exponentialRampToValueAtTime() {} } as No["gain"]; ganhos.push(g); return g; }
  createDynamicsCompressor() { return no(); }
  createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
  createOscillator() { return Object.assign(no(), { type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, start() {}, stop() {} }); }
  createBiquadFilter() { return Object.assign(no(), { type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }); }
  createBufferSource() { return Object.assign(no(), { buffer: null, start() {}, stop() {} }); }
  resume() { return Promise.resolve(); }
}
(globalThis as unknown as { window: unknown }).window = { AudioContext: AudioContextFalso };
const { som } = await import("./sintetizador.ts");

test("os sons passam pelos barramentos e o estado muda só a mistura", () => {
  som.destravar();
  const [mestre, musica, efeitos, interfaceG] = ganhos;
  assert.equal(ganhos.length, 4);
  for (const b of [musica, efeitos, interfaceG]) { assert.equal(b.gain!.value, 1); assert.equal(b.conectados[0], mestre); }
  const antes = ganhos.length;
  som.explosao(); som.clique();
  const novos = ganhos.slice(antes);
  assert.ok(novos.some(g => g.conectados[0] === efeitos) && novos.some(g => g.conectados[0] === interfaceG));
  som.definirEstado("pausa");
  assert.equal(musica.gain!.value, 0.3); assert.equal(interfaceG.gain!.value, 1);
  som.definirVolumeBarramento("musica", 0.5); som.definirEstado("jogando");
  assert.equal(musica.gain!.value, 0.5); assert.equal(efeitos.gain!.value, 1);
});
