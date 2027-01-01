import test from "node:test";
import assert from "node:assert/strict";

type No = { conectados: unknown[]; connect(d: unknown): unknown; disconnect():void; gain?: { value: number; setTargetAtTime(v: number): void } };
const ganhos: No[] = [];
const fontes: { parado: number; onended: null | (() => void) }[] = [];
function no(): No { return { conectados: [], connect(d: unknown) { this.conectados.push(d); return d; },disconnect(){this.conectados=[];} }; }
class AudioContextFalso {
  currentTime = 0; sampleRate = 8; state = "running"; destination = no();
  createGain() { const g = no() as No; g.gain = { value: 1, setTargetAtTime(v: number) { this.value = v; }, setValueAtTime(v: number) { this.value = v; }, exponentialRampToValueAtTime() {} } as No["gain"]; ganhos.push(g); return g; }
  createDynamicsCompressor() { return no(); }
  createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
  createOscillator() { const o = Object.assign(no(), { type: "", parado: 0, onended: null as null | (() => void), frequency: { setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} }, start() {}, stop() { this.parado++; } }); fontes.push(o); return o; }
  createBiquadFilter() { return Object.assign(no(), { type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }); }
  createBufferSource() { const f = Object.assign(no(), { buffer: null, parado: 0, onended: null as null | (() => void), start() {}, stop() { this.parado++; } }); fontes.push(f); return f; }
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

test("timbres originais Caos usam somente o barramento de efeitos e respeitam mudo",()=>{
  som.definirMudo(false);som.destravar();const efeitos=ganhos[2];
  const a=ganhos.length,f=fontes.length;
  som.carroBatida(.7);som.carroNitro();som.carroDerrapagem();som.carroDestruido();som.carroEntrega();
  assert.equal(fontes.length-f,9);
  assert.ok(ganhos.slice(a).every(g=>g.conectados[0]===efeitos));
  som.definirMudo(true);const b=fontes.length;som.carroBatida(NaN);som.carroNitro();assert.equal(fontes.length,b);
  som.definirMudo(false);
});

test("voz de corrida mantém uma fonte, só efeitos, pausa/mudo/teardown não vazam",()=>{
 som.definirMudo(false);som.destravar();const inicio=fontes.length;const total=som.tocando;const voz=som.criarMotorCorrida();
 voz.atualizar(.1,true,true);for(let i=0;i<50;i++)voz.atualizar(i/50,true,true);assert.equal(fontes.length,inicio+1);assert.equal(som.tocando,total+1);
 assert.equal(ganhos.at(-1)?.conectados[0],ganhos[2]);voz.atualizar(.5,false,false);assert.equal(som.tocando,total);assert.equal(fontes.at(-1)?.parado,1);
 voz.atualizar(.3,true,true);assert.equal(som.tocando,total+1);som.definirMudo(true);assert.equal(som.tocando,0);voz.atualizar(.3,true,true);assert.equal(som.tocando,0);som.definirMudo(false);voz.atualizar(.4,true,true);assert.equal(som.tocando,1);voz.destruir();voz.destruir();assert.equal(som.tocando,0);voz.atualizar(.9,true,true);assert.equal(som.tocando,0);
});

test("voz retorna após mudo alternado antes do próximo quadro",()=>{
 som.definirMudo(false);som.destravar();const voz=som.criarMotorCorrida();voz.atualizar(.2,true,true);assert.equal(som.tocando,1);
 som.definirMudo(true);som.definirMudo(false);voz.atualizar(.7,true,true);assert.equal(som.tocando,1);voz.destruir();assert.equal(som.tocando,0);
});
