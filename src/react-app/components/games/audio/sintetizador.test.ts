import test from "node:test";
import assert from "node:assert/strict";

type No = { conectados: unknown[]; connect(d: unknown): unknown; gain?: { value: number; setTargetAtTime(v: number): void } };
const ganhos: No[] = [];
const fontes: { parado: number; onended: null | (() => void) }[] = [];
function no(): No { return { conectados: [], connect(d: unknown) { this.conectados.push(d); return d; } }; }
let tick:(()=>void)|undefined;
class AudioContextFalso {
  static atual:AudioContextFalso; constructor(){AudioContextFalso.atual=this;}
  currentTime = 0; sampleRate = 8; state = "running"; destination = no();
  createGain() { const g = no() as No; g.gain = { value: 1, setTargetAtTime(v: number) { this.value = v; }, setValueAtTime(v: number) { this.value = v; }, exponentialRampToValueAtTime() {} } as No["gain"]; ganhos.push(g); return g; }
  createDynamicsCompressor() { return no(); }
  createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
  createOscillator() { const o = Object.assign(no(), { type: "", parado: 0, onended: null as null | (() => void), frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, start() {}, stop() { this.parado++; } }); fontes.push(o); return o; }
  createBiquadFilter() { return Object.assign(no(), { type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }); }
  createBufferSource() { const f = Object.assign(no(), { buffer: null, parado: 0, onended: null as null | (() => void), start() {}, stop() { this.parado++; } }); fontes.push(f); return f; }
  resume() { return Promise.resolve(); }
}
(globalThis as unknown as { window: unknown }).window = { AudioContext: AudioContextFalso, setInterval:(f:()=>void)=>{tick=f;return 1;},clearInterval:()=>{tick=undefined;} };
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

test("volume não finito mantém o anterior e o mudo para tudo que já foi agendado", () => {
  som.definirMudo(false);
  som.destravar();
  const [, musica] = ganhos;
  som.definirEstado("jogando");
  som.definirVolumeBarramento("musica", 0.4);
  som.definirVolumeBarramento("musica", Number.NaN);
  assert.equal(musica.gain!.value, 0.4);
  som.definirVolume(Number.NaN); som.definirVolume(Infinity);
  const antes = fontes.length, jaTocando = som.tocando;
  som.vitoria(); som.explosao();
  const agendados = fontes.slice(antes);
  assert.ok(agendados.length >= 7);
  assert.equal(som.tocando, jaTocando + agendados.length);
  agendados[0].onended?.();
  assert.equal(som.tocando, jaTocando + agendados.length - 1, "o que terminou sai da lista");
  som.definirMudo(true);
  assert.equal(som.tocando, 0);
  assert.ok(agendados.slice(1).every(f => f.parado >= 1), "notas futuras da vitória também param");
  assert.equal(ganhos[0].gain!.value, 0, "mestre zerado na hora");
  som.explosao();
  assert.equal(som.tocando, 0, "no mudo nada novo é agendado");
  som.definirVolume(0.6);assert.equal(ganhos[0].gain!.value,0,"ajustar volume nao reativa mestre mudo");
  som.definirMudo(false);
  assert.ok(ganhos[0].gain!.value > 0);
});

test("musica original ignora BPM invalido, pula atraso de aba e para apenas fontes musicais",()=>{
  som.definirMudo(false);som.destravar();som.definirEstado("jogando");
  som.clique();const clique=fontes.at(-1)!;const antes=fontes.length;
  som.tocarMusica(NaN,[]);assert.ok(tick);tick?.();assert.ok(fontes.length>antes);
  const inicial=fontes.length;AudioContextFalso.atual.currentTime=3600;som.acelerarMusica(-100);tick?.();assert.ok(fontes.length-inicial<=8,"sem milhares de notas acumuladas");
  const musica=fontes.slice(antes);som.pararMusica();assert.equal(tick,undefined);assert.ok(musica.every(f=>f.parado>=2));assert.equal(clique.parado,1,"SFX nao cancelado");
});