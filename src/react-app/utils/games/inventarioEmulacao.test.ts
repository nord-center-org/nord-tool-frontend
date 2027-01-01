import test from "node:test";
import assert from "node:assert/strict";
import { correspondeCapacidadeEmulada, inventarioEmulacao, VAGAS_SALA_SNES } from "./inventarioEmulacao.ts";

test("inventário SNES compartilhado identifica motor e sala, mas condiciona Multitap ao cartucho", () => {
  const info = inventarioEmulacao("snes", "catalogo", true);
  assert.equal(info.nucleo, "LakeSnes (WebAssembly)");
  assert.equal(info.entrada, "sala-snes");
  assert.equal(info.vagasSala, VAGAS_SALA_SNES);
  assert.match(info.detalhe, /cartucho compatível com Multitap/);
  assert.equal(correspondeCapacidadeEmulada(info, 1, true), true);
  assert.equal(correspondeCapacidadeEmulada(info, 5, false), false);
});
test("SNES restrito ao catálogo e ambiente com sala desligada não têm botão de jogo", () => {
  for (const item of [inventarioEmulacao("snes", "local", true), inventarioEmulacao("snes", "catalogo", false)]) {
    assert.equal(item.entrada, null);
    assert.equal(item.vagasSala, null);
    assert.equal(correspondeCapacidadeEmulada(item, null, false), true);
    assert.equal(correspondeCapacidadeEmulada(item, null, true), false);
    assert.equal(correspondeCapacidadeEmulada(item, 1, false), false);
  }
});
test("PS2 local e catálogo usam a entrada existente sem anunciar coop ou portas não comprovadas", () => {
  for (const origem of ["local", "catalogo"] as const) {
    const info = inventarioEmulacao("ps2", origem, false);
    assert.equal(info.entrada, origem === "local" ? "ps2-local" : "ps2-catalogo");
    assert.equal(info.nucleo, "Play! (WebAssembly)");
    assert.equal(info.vagasSala, null);
    assert.equal(info.capacidadeInterface, 1);
    assert.equal(correspondeCapacidadeEmulada(info, 2, true), false);
    assert.equal(correspondeCapacidadeEmulada(info, 1, true), true);
  }
});

test("online incompatível no PS2 não desativa Solo nem depende da flag SNES", () => {
  for (const origem of ["local", "catalogo"] as const) {
    for (const flag of [false, true]) {
      const info = inventarioEmulacao("ps2", origem, flag);
      assert.equal(info.statusOnline, "Online incompatível");
      assert.equal(info.vagasSala, null);
      assert.match(info.detalhe, /não oferece sincronização online comprovada/);
      assert.equal(correspondeCapacidadeEmulada(info, 1, true), true);
    }
  }
});
test("SNES distingue suporte da sala, cartucho local e ambiente desativado", () => {
  assert.equal(inventarioEmulacao("snes", "catalogo", true).statusOnline, "Online disponível");
  assert.equal(inventarioEmulacao("snes", "catalogo", false).statusOnline, "Online desativado neste ambiente");
  assert.equal(inventarioEmulacao("snes", "local", true).statusOnline, "Online indisponível neste cartucho local");
  assert.equal(inventarioEmulacao("snes", "local", false).entrada, null);
});
