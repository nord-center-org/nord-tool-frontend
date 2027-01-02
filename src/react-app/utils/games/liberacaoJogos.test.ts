import { test } from "node:test";
import assert from "node:assert/strict";
import { decidirSave, hashEstavel, lerLiberacaoJogos, jogoNaLiberacao, jogoLiberado, podeGravarSave, posicaoNoLote } from "./liberacaoJogos.ts";

test("hash e posição no lote são estáveis e ficam entre 0 e 99", () => {
  assert.equal(hashEstavel("abc"), hashEstavel("abc"));
  assert.notEqual(hashEstavel("abc"), hashEstavel("abd"));
  for (let i = 0; i < 500; i++) {
    const p = posicaoNoLote(`conta-${i}`, "kart");
    assert.ok(Number.isInteger(p) && p >= 0 && p < 100);
  }
  assert.equal(posicaoNoLote("x", "kart"), posicaoNoLote("x", "kart"));
});

test("lote de 10% libera perto de 10% das contas, e cada jogo sorteia contas diferentes", () => {
  const chaves = { kart: { ligado: true, lote: 10 }, truco: { ligado: true, lote: 10 } };
  const contas = Array.from({ length: 5000 }, (_, i) => `conta-${i}`);
  const kart = contas.filter(c => jogoLiberado(chaves, "kart", c, "producao"));
  const truco = contas.filter(c => jogoLiberado(chaves, "truco", c, "producao"));
  assert.ok(kart.length > 400 && kart.length < 600, `kart liberou ${kart.length}`);
  const iguais = kart.filter(c => truco.includes(c)).length;
  assert.ok(iguais < kart.length / 2, "os lotes dos dois jogos são quase as mesmas contas");
  // Subir o lote nunca tira quem já estava dentro.
  const maior = { kart: { ligado: true, lote: 30 } };
  assert.ok(kart.every(c => jogoLiberado(maior, "kart", c, "producao")));
});

test("develop libera tudo; desligado tira o jogo; sem chave fica como estava", () => {
  const chaves = { kart: { ligado: false, lote: 100 } };
  assert.equal(jogoLiberado(chaves, "kart", "a", "develop"), true);
  assert.equal(jogoLiberado(chaves, "kart", "a", "producao"), false);
  assert.equal(jogoLiberado(chaves, "truco", "a", "producao"), true);
  assert.equal(jogoLiberado(chaves, "novo", "a", "producao", "bloquear"), false);
  assert.equal(jogoLiberado({ kart: { ligado: true, lote: 0 } }, "kart", "a", "producao"), false);
  assert.equal(jogoLiberado({ kart: { ligado: true, lote: 250 } }, "kart", "a", "producao"), true);
});

test("rollback: save de formato mais novo fica intacto e não é sobrescrito", () => {
  assert.equal(decidirSave({ formato: 3 }, 3), "carregar");
  assert.equal(decidirSave({ formato: 2 }, 3), "carregar");
  assert.equal(decidirSave({ formato: 4 }, 3), "guardar-intacto");
  assert.equal(podeGravarSave({ formato: 4 }, 3), false);
  assert.equal(podeGravarSave({ formato: 3 }, 3), true);
  assert.equal(podeGravarSave(null, 3), true);
});

test("save estragado ou abaixo do mínimo é separado, nunca apagado", () => {
  assert.equal(decidirSave(null, 3), "separar");
  assert.equal(decidirSave({}, 3), "separar");
  assert.equal(decidirSave({ formato: "3" }, 3), "separar");
  assert.equal(decidirSave({ formato: 1.5 }, 3), "separar");
  assert.equal(decidirSave({ formato: 1 }, 3, 2), "separar");
});

test("configuração pública preserva catálogo no Develop e sem configuração", () => {
  const ids = ["bombas", "kart"];
  const json = '{"bombas":{"ligado":false,"lote":100}}';
  assert.equal(jogoNaLiberacao(lerLiberacaoJogos(undefined, undefined, ids), "bombas", "1"), true);
  assert.equal(jogoNaLiberacao(lerLiberacaoJogos("develop", json, ids), "bombas", "1"), true);
  const c = lerLiberacaoJogos("producao", json, ids);
  assert.equal(jogoNaLiberacao(c, "bombas", "1"), false);
  assert.equal(jogoNaLiberacao(c, "kart", "1"), true);
});
test("lote público é estável por conta e não sorteia anonimato", () => {
  const ids = ["kart"];
  const c = lerLiberacaoJogos("producao", '{"kart":{"ligado":true,"lote":37}}', ids);
  assert.equal(jogoNaLiberacao(c, "kart", ""), false);
  for (let i = 1; i < 350; i++) assert.equal(jogoNaLiberacao(c, "kart", String(i)), posicaoNoLote(String(i), "kart") < 37);
});
test("configuração malformada ou ID desconhecido não gera build válido", () => {
  for (const json of ["[1]", "null", "x", '{"kart":{"ligado":true,"lote":101}}', '{"kart":{"ligado":"true","lote":25}}', '{"kart":{"ligado":true,"lote":1.5}}', '{"erro":{"ligado":true,"lote":10}}', '{"__proto__":{"ligado":true,"lote":100}}', '{"kart":{"ligado":true,"lote":100,"extra":true}}']) {
    assert.throws(() => lerLiberacaoJogos("producao", json, ["kart"]));
  }
  assert.throws(() => lerLiberacaoJogos("prod", undefined, ["kart"]));
});
