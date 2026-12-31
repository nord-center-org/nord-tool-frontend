import test from "node:test";
import assert from "node:assert/strict";
import { buscarOpcoes, categoriasVisiveis, opcoesVisiveis } from "./buscaConfiguracoes.ts";

test("busca acha a opção pelo nome ou por palavra-chave, sem acento", () => {
  assert.deepEqual(buscarOpcoes("pix", true).map(o => o.id), ["pix"]);
  assert.deepEqual(buscarOpcoes("doação", true).map(o => o.id), ["pix"]);
  assert.equal(buscarOpcoes("SENHA", false)[0].id, "conta");
  assert.equal(buscarOpcoes("horários", false)[0].id, "horarios");
  assert.deepEqual(buscarOpcoes("   ", true), []);
  assert.deepEqual(buscarOpcoes("xyz", true), []);
});

test("quem não é administrador não vê nem acha as opções de administrador", () => {
  assert.deepEqual(buscarOpcoes("pix", false), []);
  assert.deepEqual(buscarOpcoes("acessos", false), []);
  const ids = categoriasVisiveis(false).map(c => c.id);
  assert.ok(!ids.includes("integracoes") && !ids.includes("administracao"));
  assert.ok(categoriasVisiveis(true).some(c => c.id === "integracoes"));
});

test("o App Android só aparece (e só é achado) dentro do app", () => {
  assert.ok(!opcoesVisiveis(true, false).some(o => o.id === "app-android"));
  assert.deepEqual(buscarOpcoes("apk", false, false), []);
  assert.ok(categoriasVisiveis(false, true).some(c => c.id === "sobre"));
  assert.equal(buscarOpcoes("apk", false, true)[0].id, "app-android");
});

test("o NordTool para Windows só aparece (e só é achado) dentro do exe", () => {
  assert.ok(!opcoesVisiveis(true, true).some(o => o.id === "exe-windows"));
  assert.deepEqual(buscarOpcoes("bandeja", false), []);
  assert.equal(buscarOpcoes("atalho bandeja", false, false, true)[0].id, "exe-windows");
});

test("a galeria de animações está visível e é pesquisável sem perfil de administrador", () => {
  assert.ok(categoriasVisiveis(false).some(c => c.id === "canteiro"));
  assert.equal(buscarOpcoes("animações", false)[0]?.id, "canteiro");
  assert.equal(buscarOpcoes("prévia noite", false, true)[0]?.id, "canteiro");
  assert.equal(buscarOpcoes("tela cheia", false)[0]?.id, "canteiro");
});

test("créditos e licenças aparecem para todos, dentro e fora do app", () => {
  assert.ok(categoriasVisiveis(false, false).some(c => c.id === "sobre"));
  assert.equal(buscarOpcoes("licencas", false, false)[0].id, "creditos");
  assert.equal(buscarOpcoes("open source", false, true)[0].id, "creditos");
});
