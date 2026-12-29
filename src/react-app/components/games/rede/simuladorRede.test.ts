import test from "node:test";
import assert from "node:assert/strict";
import { PERFIS_REDE, SimuladorRede, sorteador } from "./simuladorRede.ts";
import { CONTROLE_SOLTO, EntradasRemotas } from "../../../utils/games/sala.ts";

test("sorteio previsível pela semente", () => {
  const a = sorteador(42), b = sorteador(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test("atraso dentro da faixa do perfil e perda perto da taxa", () => {
  const r = new SimuladorRede<number>(PERFIS_REDE.ruim, 7);
  for (let i = 0; i < 2000; i++) r.enviar(0, i);
  assert.equal(r.entregar(139).length, 0, "nada chega antes de 200 - 60 ms");
  const chegaram = r.entregar(261);
  assert.equal(chegaram.length + r.perdidas, 2000);
  assert.ok(r.perdidas > 60 && r.perdidas < 140, `perdidas ${r.perdidas} perto de 5%`);
  assert.equal(r.emTransito, 0);
});

test("variação embaralha a ordem de chegada", () => {
  const r = new SimuladorRede<number>({ atrasoMs: 100, variacaoMs: 40, perda: 0 }, 3);
  for (let i = 0; i < 50; i++) r.enviar(i * 5, i);
  const ordem = r.entregar(1000);
  assert.equal(ordem.length, 50);
  assert.notDeepEqual(ordem, [...ordem].sort((x, y) => x - y), "algum pacote passou outro");
});

test("o trinco das entradas remotas não perde um toque numa rede média", () => {
  const r = new SimuladorRede<{ a: boolean }>(PERFIS_REDE.media, 11);
  const remotas = new EntradasRemotas();
  let toques = 0;
  for (let t = 0; t < 3000; t += 16) {
    // A cada 400 ms um toque de A que dura três envios (48 ms); o celular manda o estado a cada 16 ms.
    const fase = t % 400;
    r.enviar(t, { a: fase < 48 });
    for (const m of r.entregar(t)) remotas.receber(1, { ...CONTROLE_SOLTO, ...m });
    if (remotas.ler(1).a) toques++;
  }
  assert.ok(toques >= 7, `toques vistos: ${toques}`);
});
