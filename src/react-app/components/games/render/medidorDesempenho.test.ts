import test from "node:test";
import assert from "node:assert/strict";
import { criarMedidorDesempenho, ler, modoTesteLigado, textoLeitura } from "./medidorDesempenho.ts";

test("leitura junta fps, p95 e o info do renderer", () => {
  const quadros = [...Array(95).fill(16.6), ...Array(5).fill(40)];
  const l = ler(quadros, { render: { calls: 42, triangles: 123_456 }, memory: { geometries: 12, textures: 3 } });
  assert.equal(l.fps, 56); assert.equal(l.p95Ms, 40); assert.equal(l.chamadas, 42); assert.equal(l.triangulos, 123_456);
  assert.deepEqual(ler([]), { fps: 0, p95Ms: 0, chamadas: 0, triangulos: 0, geometrias: 0, texturas: 0 });
  assert.equal(ler([16, 5000, -1]).fps, 63);
});

test("texto curto para o canto do celular", () => {
  assert.equal(textoLeitura({ fps: 60, p95Ms: 17.2, chamadas: 38, triangulos: 123_456, geometrias: 12, texturas: 3 }), "60 fps · p95 17.2 ms\n38 chamadas · 123k triângulos\n12 geometrias · 3 texturas");
  assert.match(textoLeitura({ fps: 30, p95Ms: 40, chamadas: 5, triangulos: 2500, geometrias: 1, texturas: 0 }), /2\.5k triângulos/);
  assert.match(textoLeitura({ fps: 30, p95Ms: 40, chamadas: 5, triangulos: 800, geometrias: 1, texturas: 0 }), /800 triângulos/);
});

test("modo de teste só pela URL ou pela chave", () => {
  assert.equal(modoTesteLigado("?medir=1"), true);
  assert.equal(modoTesteLigado("?jogo=kart&medir=1"), true);
  assert.equal(modoTesteLigado("?medir=0"), false);
  assert.equal(modoTesteLigado("", { getItem: k => (k === "nordgames:medir" ? "1" : null) }), true);
  assert.equal(modoTesteLigado("", { getItem: () => { throw new Error("bloqueado"); } }), false);
  assert.equal(modoTesteLigado("", null), false);
});

test("desligado não guarda nada; ligado guarda só os últimos 120 quadros", () => {
  const desligado = criarMedidorDesempenho(null, false);
  desligado.registrar(16, { render: { calls: 9, triangles: 9 } });
  assert.equal(desligado.leitura().fps, 0);
  const ligado = criarMedidorDesempenho(null, true);
  for (let i = 0; i < 200; i++) ligado.registrar(i < 100 ? 50 : 20, { render: { calls: 7, triangles: 70 } });
  // Últimos 120: 20 quadros de 50 ms e 100 de 20 ms, média de 25 ms.
  assert.equal(ligado.leitura().fps, 40); assert.equal(ligado.leitura().chamadas, 7);
  ligado.destruir(); assert.equal(ligado.leitura().fps, 0);
});
