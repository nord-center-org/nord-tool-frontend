import { test } from "node:test";
import assert from "node:assert/strict";
import { decidirSave, hashEstavel, jogoLiberado, podeGravarSave, posicaoNoLote } from "./liberacaoJogos.ts";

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
