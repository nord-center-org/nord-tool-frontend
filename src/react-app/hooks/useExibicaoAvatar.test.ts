import { strict as assert } from "node:assert";
import { test } from "node:test";
import { CHAVE_EXIBICAO_AVATAR, definirExibicaoAvatar, lerExibicaoAvatar, normalizarExibicaoAvatar } from "./useExibicaoAvatar.ts";

test("visualização 3D padrão e modo 2D apenas quando selecionado", () => {
  for (const valor of [null, undefined, "3d", "3D", "garbage", 2]) assert.equal(normalizarExibicaoAvatar(valor), "3d");
  assert.equal(normalizarExibicaoAvatar("2d"), "2d");
});

test("alterar visualização preserva outros dados e grava só a preferência", () => {
  const antes = Object.getOwnPropertyDescriptor(globalThis, "window");
  const dados = new Map([["avatar-salvo", "perfil original"]]);
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => dados.set(chave, valor),
  } } });
  try {
    assert.equal(lerExibicaoAvatar(), "3d");
    definirExibicaoAvatar("2d");
    assert.equal(lerExibicaoAvatar(), "2d");
    assert.equal(dados.get(CHAVE_EXIBICAO_AVATAR), "2d");
    assert.equal(dados.get("avatar-salvo"), "perfil original");
    definirExibicaoAvatar("3d");
    assert.equal(lerExibicaoAvatar(), "3d");
  } finally {
    if (antes) Object.defineProperty(globalThis, "window", antes); else Reflect.deleteProperty(globalThis, "window");
  }
});
