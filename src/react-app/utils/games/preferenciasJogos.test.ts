import assert from "node:assert/strict";
import test from "node:test";
import { lerPreferenciasJogos, salvarPreferenciasJogos } from "./preferenciasJogos.ts";
import { configPadrao } from "./registroJogos.ts";

test("lembra dificuldade e opcoes ao reabrir o jogo e separa as contas do navegador", () => {
  const valores = new Map<string, string>();
  const storage = { setItem: (k: string, v: string) => valores.set(k, v), getItem: (k: string) => valores.get(k) ?? null };
  const p = { partidas: { micro: { ...configPadrao("micro"), cenario: "dunas", bots: 5 } }, dificuldadeFormula: "dificil" as const };
  salvarPreferenciasJogos(storage, 4, p);
  assert.deepEqual(lerPreferenciasJogos(storage, 4), p);
  assert.deepEqual(lerPreferenciasJogos(storage, 5), { partidas: {}, dificuldadeFormula: "medio" });
});

test("ignora configuracao invalida sem impedir a abertura", () => {
  const storage = { getItem: () => JSON.stringify({ dificuldadeFormula: "inventada", partidas: { micro: { bots: 500, cenario: "desconhecido" }, desconhecido: {} } }) };
  assert.deepEqual(lerPreferenciasJogos(storage, 4), { dificuldadeFormula: "medio", partidas: { micro: configPadrao("micro") } });
  assert.equal(lerPreferenciasJogos({getItem: () => "{"}, 4).dificuldadeFormula, "medio");
});
