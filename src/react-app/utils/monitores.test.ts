import assert from "node:assert/strict";
import { test } from "node:test";

import { avisos, chaveModo, desenho, frequenciasNaAtual, lerMonitores, lerPerfis, lerTroca, maiorResolucao, modoDaChave, proporcao, resumoPerfil, rotuloModo, type Monitor } from "./monitores.ts";

const base = (extra: Partial<Monitor> = {}): Monitor => ({
  dispositivo: "\\\\.\\DISPLAY1", nome: "Monitor", placa: "", principal: true, x: 0, y: 0, atual: { largura: 1920, altura: 1080, frequencia: 60 },
  bits: 32, orientacao: 0, escala: 100, modos: [{ largura: 1920, altura: 1080, frequencia: 144 }, { largura: 1920, altura: 1080, frequencia: 60 }, { largura: 1280, altura: 720, frequencia: 60 }], ...extra,
});

test("lerMonitores confere, põe o principal primeiro e tira o que não tem modo", () => {
  const l = lerMonitores([
    { dispositivo: "B", nome: "", principal: false, x: 1920, atual: { largura: 2560, altura: 1440, frequencia: 75 }, escala: 125, orientacao: 5, modos: [{ largura: 0 }, { largura: 2560, altura: 1440, frequencia: 75 }] },
    { dispositivo: "A", nome: "LG", principal: true, x: 0, atual: { largura: 1920, altura: 1080, frequencia: 60 }, escala: 9999 },
    { dispositivo: "C", atual: null }, "x",
  ])!;
  assert.deepEqual(l.map(m => [m.dispositivo, m.nome, m.principal, m.escala, m.orientacao, m.modos.length]), [["A", "LG", true, null, 0, 0], ["B", "Monitor", false, 125, 1, 1]]);
  assert.equal(lerMonitores({}), null);
});

test("proporção e rótulo", () => {
  assert.equal(proporcao(1920, 1080), "16:9");
  assert.equal(proporcao(1920, 1200), "16:10");
  assert.equal(proporcao(3440, 1440), "21:9");
  assert.equal(proporcao(2560, 1080), "21:9");
  assert.equal(proporcao(1366, 768), "16:9");
  assert.equal(proporcao(1080, 1920), "16:9");
  assert.equal(proporcao(1280, 1024), "5:4");
  assert.equal(rotuloModo({ largura: 1920, altura: 1080, frequencia: 60 }), "1920 × 1080 a 60 Hz");
  assert.equal(rotuloModo({ largura: 800, altura: 600, frequencia: 1 }), "800 × 600");
});

test("maior resolução, frequências e avisos", () => {
  const m = base();
  assert.deepEqual(maiorResolucao(m), { largura: 1920, altura: 1080, frequencia: 144 });
  assert.deepEqual(frequenciasNaAtual(m), [144, 60]);
  assert.deepEqual(avisos(m), ["Está a 60 Hz, mas aceita até 144 Hz nesta resolução. Mais Hz deixa o movimento mais suave."]);
  const baixa = base({ atual: { largura: 1280, altura: 720, frequencia: 60 } });
  assert.equal(avisos(baixa).length, 1);
  assert.match(avisos(baixa)[0], /aceita até 1920 × 1080/);
  assert.deepEqual(avisos(base({ atual: { largura: 1920, altura: 1080, frequencia: 144 } })), []);
  assert.equal(maiorResolucao(base({ modos: [] })), null);
});

test("desenho gira o retrato", () => {
  assert.deepEqual(desenho([base(), base({ x: 1920, orientacao: 1 })]), [{ x: 0, y: 0, w: 1920, h: 1080 }, { x: 1920, y: 0, w: 1080, h: 1920 }]);
});

test("lê a troca pendente e a chave de cada modo", () => {
  const t = lerTroca({ dispositivo: "\\\\.\\DISPLAY1", antes: { largura: 1920, altura: 1080, frequencia: 60 }, novo: { largura: 1920, altura: 1080, frequencia: 144 }, segundos: 15 });
  assert.equal(t?.segundos, 15);
  assert.equal(lerTroca({ antes: null, segundos: 15 }), null);
  const modos = [{ largura: 1920, altura: 1080, frequencia: 144 }, { largura: 1280, altura: 720, frequencia: 60 }];
  assert.equal(chaveModo(modos[1]), "1280x720@60");
  assert.deepEqual(modoDaChave(modos, "1920x1080@144"), modos[0]);
  assert.equal(modoDaChave(modos, "1x1@1"), null);
});

test("lê os perfis e resume cada um", () => {
  const p = lerPerfis([{ nome: "Jogo", itens: [{ dispositivo: "A", monitor: "Dell", modo: { largura: 1920, altura: 1080, frequencia: 144 } }, { dispositivo: "B", modo: null }] }, { nome: "", itens: [] }]);
  assert.equal(p.length, 1);
  assert.equal(resumoPerfil(p[0]), "Jogo: 1920 × 1080 a 144 Hz");
  assert.equal(lerTroca({ antes: { largura: 1, altura: 1, frequencia: 60 }, novo: { largura: 2, altura: 2, frequencia: 60 }, segundos: 15, monitores: 2, faltaram: 1 })?.faltaram, 1);
});
