import { test } from "node:test";
import assert from "node:assert/strict";
import { NOMES_EQUIPE_NORDTOOL, nomeBotNordTool, nomeCompactoVagaJogo, nomeDaVagaJogo, nomeExibicaoJogo } from "./nomesPartida.ts";
import { criarRuido } from "./ruido.ts";

test("nomes de exibição descartam dados de login e controles invisíveis", () => {
  for (const dado of [null, 42, "001", "P7", "user@example.test", ""]) assert.equal(nomeExibicaoJogo(dado), "Jogador");
  assert.equal(nomeExibicaoJogo("  Ana\u202e\u0000  Silva  "), "Ana Silva");
  assert.equal(Array.from(nomeExibicaoJogo("á".repeat(101))).length, 100);
  assert.equal(nomeDaVagaJogo([{ reserva: true }], 0), "Vaga livre");
  assert.equal(nomeDaVagaJogo([{ bot: true }], 0), "Computador");
  assert.equal(nomeCompactoVagaJogo([{ nome: "Ana Silva" }, { nome: "Ana Souza" }], 0), "Ana Silva");
  assert.equal(nomeCompactoVagaJogo([{ nome: "Ana Silva" }, { nome: "Rui Costa" }], 0), "Ana");
});

test("bots usam nomes da equipe livres e uma reserva determinística", () => {
  const vagas = NOMES_EQUIPE_NORDTOOL.map(nome => ({ nome: nome + " QA" }));
  assert.equal(nomeBotNordTool([], 16), NOMES_EQUIPE_NORDTOOL[0]);
  assert.equal(nomeBotNordTool(vagas.slice(0, 1), 16), NOMES_EQUIPE_NORDTOOL[1]);
  const reserva = nomeBotNordTool(vagas, 16);
  assert.equal(nomeBotNordTool(vagas, 16), reserva);
  assert.ok(!NOMES_EQUIPE_NORDTOOL.some(nome => nome === reserva));
  assert.notEqual(nomeBotNordTool([...vagas, { nome: reserva }], 16), reserva);
});

test("ruído procedural é determinístico, limitado e sensível à semente", () => {
  const a = criarRuido(17, .05, 3), b = criarRuido(17, .05, 3), c = criarRuido(18, .05, 3);
  const amostras = Array.from({ length: 40 }, (_, i) => a(i, i / 2));
  assert.deepEqual(amostras, Array.from({ length: 40 }, (_, i) => b(i, i / 2)));
  assert.ok(amostras.every(x => Number.isFinite(x) && Math.abs(x) <= 1));
  assert.ok(amostras.some((x, i) => x !== c(i, i / 2)));
  assert.ok(Math.abs(a(5, 5) - a(5.01, 5.01)) < .05);
});

test("nome completo, Unicode e privacidade",()=>{
  assert.equal(nomeExibicaoJogo("  Nicolas  Gustavo da Silva "),"Nicolas Gustavo da Silva");
  assert.equal(nomeExibicaoJogo("nick@example.com"),"Jogador");
  assert.equal(nomeExibicaoJogo("1234567"),"Jogador");
  assert.equal(nomeExibicaoJogo("P8"),"Jogador");
  assert.equal(nomeDaVagaJogo([{nome:"",reserva:true}],0),"Vaga livre");
});
test("oito vagas, seis personagens oficiais e sétimo distinto e estável",()=>{
  const vasos=[{nome:"Nicolas Gustavo da Silva",bot:null as unknown}];
  for(let j=0;j<7;j++)vasos.push({nome:nomeBotNordTool(vasos,23),bot:"normal"});
  assert.deepEqual(vasos.slice(1,7).map(v=>v.nome),NOMES_EQUIPE_NORDTOOL);
  assert.equal(new Set(vasos.map(v=>v.nome)).size,8);
  assert.equal(vasos[7].nome,nomeBotNordTool(vasos.slice(0,7),23));
  assert.notEqual(vasos[7].nome,nomeBotNordTool(vasos.slice(0,7),24));
});
test("sala online preserva nomes distintos e compacto não confunde homônimos",()=>{
  const v=[{nome:"Clara Oliveira"},{nome:"Clara Martins"},{nome:"Tomás Nogueira"}];
  assert.equal(nomeCompactoVagaJogo(v,0),"Clara Oliveira");
  assert.equal(nomeCompactoVagaJogo(v,2),"Tomás");
  const bots=[...v];for(let j=0;j<5;j++)bots.push({nome:nomeBotNordTool(bots,991)});
  assert.equal(new Set(bots.map(x=>x.nome)).size,8);
  assert.ok(!bots.slice(3).some(b=>b.nome==="Clara"||b.nome==="Tomás"));
});
