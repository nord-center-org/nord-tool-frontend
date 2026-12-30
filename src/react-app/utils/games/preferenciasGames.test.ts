import test from "node:test";
import assert from "node:assert/strict";
import { LimiteFlashes, aoMudarPreferencias, carregarPreferencias, corDaVaga, intensidadeFlash, moverFoco, preferenciasPadrao, salvarPreferencias, simboloDaVaga, validarPreferencias } from "./preferenciasGames.ts";

test("padrão segue o pedido do sistema e valor estranho volta ao padrão", () => {
  assert.deepEqual(preferenciasPadrao(true), { vibracao: true, textoGrande: false, daltonismo: "nenhum", menosFlash: true, menosMovimento: true });
  const p = validarPreferencias({ vibracao: "sim", daltonismo: "azul", textoGrande: true }, preferenciasPadrao(false));
  assert.deepEqual(p, { vibracao: true, textoGrande: true, daltonismo: "nenhum", menosFlash: false, menosMovimento: false });
});

test("perfil salvo por conta", () => {
  const guardado = new Map<string, string>();
  const g = globalThis as { localStorage?: unknown };
  const antes = g.localStorage;
  g.localStorage = { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => { guardado.set(k, v); } };
  try {
    salvarPreferencias(7, { ...preferenciasPadrao(false), daltonismo: "tritanopia" });
    assert.equal(carregarPreferencias(7).daltonismo, "tritanopia");
    assert.equal(carregarPreferencias(8).daltonismo, "nenhum");
  } finally { g.localStorage = antes; }
});

test("aviso de mudança vai só para quem acompanha a mesma conta", () => {
  const recebidos: string[] = [];
  const sair7 = aoMudarPreferencias(7, p => recebidos.push(`7:${p.daltonismo}`));
  const sair8 = aoMudarPreferencias(8, p => recebidos.push(`8:${p.daltonismo}`));
  salvarPreferencias(7, { ...preferenciasPadrao(false), daltonismo: "protanopia" });
  salvarPreferencias("8", { ...preferenciasPadrao(false), daltonismo: "tritanopia" });
  assert.deepEqual(recebidos, ["7:protanopia", "8:tritanopia"]);
  sair7();
  salvarPreferencias(7, preferenciasPadrao(false));
  assert.equal(recebidos.length, 2, "quem saiu não recebe mais");
  sair8();
});

test("cores seguras e símbolo por vaga", () => {
  assert.equal(corDaVaga(0, { daltonismo: "nenhum" }), "#ef4444");
  assert.equal(corDaVaga(0, { daltonismo: "deuteranopia" }), "#E69F00");
  assert.equal(corDaVaga(9, { daltonismo: "protanopia" }), "#56B4E9");
  assert.equal(simboloDaVaga(-1), "⬢");
});

test("menos flash e no máximo 3 clarões por segundo", () => {
  assert.equal(intensidadeFlash(0.9, { menosFlash: true }), 0.25);
  assert.equal(intensidadeFlash(0.9, { menosFlash: false }), 0.9);
  const l = new LimiteFlashes();
  assert.deepEqual([0, 100, 200, 300, 1050].map(t => l.permitir(t)), [true, true, true, false, true]);
});

test("foco em grade sem dar a volta", () => {
  // 7 itens em 3 colunas: 0 1 2 / 3 4 5 / 6
  assert.equal(moverFoco(4, "baixo", 3, 7), 6);
  assert.equal(moverFoco(5, "baixo", 3, 7), 6);
  assert.equal(moverFoco(6, "baixo", 3, 7), 6);
  assert.equal(moverFoco(2, "direita", 3, 7), 2);
  assert.equal(moverFoco(6, "direita", 3, 7), 6);
  assert.equal(moverFoco(3, "cima", 3, 7), 0);
  assert.equal(moverFoco(0, "esquerda", 3, 7), 0);
  assert.equal(moverFoco(0, "baixo", 3, 0), -1);
});
