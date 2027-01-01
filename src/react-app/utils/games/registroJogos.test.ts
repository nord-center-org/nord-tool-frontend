import { test } from "node:test";
import assert from "node:assert/strict";
import { JOGAVEIS, configPadrao, ehJogavel, modoEfetivo, rotuloDoModo } from "./registroJogos.ts";
import { JOGOS } from "./catalogo.ts";

test("todo jogo disponível no catálogo está no registro (e vice-versa)", () => {
  const disponiveis = JOGOS.filter(j => j.disponivel).map(j => j.id).sort();
  assert.deepEqual(Object.keys(JOGAVEIS).sort(), disponiveis);
  assert.equal(ehJogavel("bombas"), true);
  assert.equal(ehJogavel("jogo-inexistente"), false);
});

test("todo jogo jogável tem um modo para jogar sozinho", () => {
  for (const d of Object.values(JOGAVEIS)) assert.ok(d.modos.some(m => m.rotuloSolo), d.id);
});

test("modo efetivo: sozinho vai para o modo solo; times ímpar vira o primeiro modo", () => {
  assert.equal(modoEfetivo("hexagonos", "sumo", 1), "queda");
  assert.equal(modoEfetivo("hexagonos", "sumo", 3), "sumo");
  assert.equal(modoEfetivo("bombas", "times", 3), "sobrevivencia");
  assert.equal(modoEfetivo("bombas", "times", 4), "times");
  assert.equal(modoEfetivo("bombas", "moedas", 1), "moedas");
  assert.equal(modoEfetivo("outro", "x", 2), "x");
  assert.equal(rotuloDoModo("hexagonos", "queda", 1), "Desafio");
  assert.equal(rotuloDoModo("hexagonos", "sumo", 4), "Sumô");
  assert.equal(rotuloDoModo("bombas", "zzz", 2), "zzz");
});

test("preparação padrão por jogo", () => {
  assert.deepEqual(configPadrao("hexagonos"), { modo: "queda", cenario: "neon", bots: 0, dificuldade: "medio", vitorias: 2, formato: "unica" });
  assert.equal(configPadrao("desconhecido").modo, "sobrevivencia");
});

test("nenhum jogo nativo preenche a sala com bots por padrão", () => {
  for (const id of Object.keys(JOGAVEIS)) assert.equal(configPadrao(id).bots, 0, id);
});

test("Hot Potato anuncia somente Dash, mantendo os dois modos e a Copa",()=>{
  assert.deepEqual(JOGAVEIS.batata.modos.map(m=>m.valor),["pegapega","copa"]);
  assert.deepEqual(JOGAVEIS.batata.botoes,{a:"Dash",b:"—"});
});

test("Chaotic Kitchen registra o Solo existente sem duplicar a opção ou alterar grupos",()=>{
  const modos=JOGAVEIS.cozinha.modos;
  assert.deepEqual(modos.map(m=>m.valor),["coop","duelo","solo"]);
  assert.deepEqual(modos.filter(m=>m.rotuloSolo).map(m=>m.valor),["solo"]);
  assert.deepEqual(modos.filter(m=>!m.somenteSolo).map(m=>m.valor),["coop","duelo"]);
  assert.equal(modoEfetivo("cozinha","coop",1),"solo");
  assert.equal(modoEfetivo("cozinha","duelo",1),"solo");
  assert.equal(modoEfetivo("cozinha","solo",1),"solo");
  assert.equal(modoEfetivo("cozinha","solo",2),"coop");
  assert.equal(modoEfetivo("cozinha","duelo",3),"coop");
  assert.equal(modoEfetivo("cozinha","duelo",8),"duelo");
  assert.equal(rotuloDoModo("cozinha","coop",1),"Desafio Solo");
});

test("Fire Pick explicita Solo, mantém alias legado e modalidades de grupo",()=>{
  const modos=JOGAVEIS.ritmo.modos;
  assert.deepEqual(modos.map(m=>m.valor),["duelo","banda","solo"]);
  assert.deepEqual(modos.filter(m=>m.rotuloSolo).map(m=>m.valor),["solo"]);
  assert.deepEqual(modos.filter(m=>!m.somenteSolo).map(m=>m.valor),["duelo","banda"]);
  for(const modo of ["duelo","banda","solo"])assert.equal(modoEfetivo("ritmo",modo,1),"solo");
  assert.equal(modoEfetivo("ritmo","solo",2),"duelo");
  assert.equal(modoEfetivo("ritmo","banda",8),"banda");
  assert.equal(rotuloDoModo("ritmo","duelo",1),"Solo");
  assert.equal(configPadrao("ritmo").modo,"duelo");
});
