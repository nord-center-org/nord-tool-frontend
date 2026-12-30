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

/**
 * Toques de A a cada 400 ms durante 3 s (8 toques de 48 ms, três envios cada), o celular mandando o estado a cada
 * 16 ms, e a tela lendo a cada 16 ms. Conta as subidas de A na leitura (de solto para apertado), não os quadros com
 * A apertado, e confere que termina solto. Com {@code comSequencia}, a tela descarta o pacote mais velho que o último
 * recebido, como o canal de comandos faz.
 */
function medirToques(perfil: (typeof PERFIS_REDE)[string], semente: number, comSequencia: boolean) {
  const r = new SimuladorRede<{ a: boolean; s: number }>(perfil, semente);
  const remotas = new EntradasRemotas();
  let s = 0, ultimo = 0, subidas = 0, antes = false;
  for (let t = 0; t < 3400; t += 16) {
    r.enviar(t, { a: t < 3000 && t % 400 < 48, s: ++s });
    for (const m of r.entregar(t)) {
      if (comSequencia) { if (m.s <= ultimo) continue; ultimo = m.s; }
      remotas.receber(1, { ...CONTROLE_SOLTO, a: m.a });
    }
    const a = remotas.ler(1).a;
    if (a && !antes) subidas++;
    antes = a;
  }
  return { subidas, soltoNoFim: !antes };
}

const SEMENTES = [1, 2, 3, 11, 42];
const TOQUES = 8;

test("rede boa: exatamente uma subida por toque e solto no fim, em todas as sementes", () => {
  for (const semente of SEMENTES) {
    for (const comSequencia of [false, true]) {
      assert.deepEqual(medirToques(PERFIS_REDE.boa, semente, comSequencia), { subidas: TOQUES, soltoNoFim: true }, `semente ${semente}`);
    }
  }
});

test("sem sequência, o atraso variável da rede média duplica toques", () => {
  // Pacote de "apertado" que chega depois do "solto" vira um toque a mais. É o que o canal de comandos corrige.
  assert.ok(SEMENTES.some(semente => medirToques(PERFIS_REDE.media, semente, false).subidas > TOQUES));
});

test("com sequência, nenhum perfil e nenhuma semente duplica toque, e a rede média conta exatamente", () => {
  for (const [nome, perfil] of Object.entries(PERFIS_REDE)) {
    for (const semente of SEMENTES) {
      const m = medirToques(perfil, semente, true);
      assert.ok(m.subidas <= TOQUES, `${nome}/${semente}: ${m.subidas} subidas`);
      assert.ok(m.soltoNoFim, `${nome}/${semente} terminou apertado`);
      if (nome !== "ruim") assert.equal(m.subidas, TOQUES, `${nome}/${semente}`);
    }
  }
  // Na rede ruim, só a sequência perde toque quando o "solto" ultrapassa os três "apertados"; os contadores de
  // toque do canal de comandos recriam esse aperto. A contagem exata nesse perfil é o aceite do piloto da etapa 49.
});
