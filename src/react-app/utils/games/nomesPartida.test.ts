import {test} from "node:test";
import assert from "node:assert/strict";
import {nomeExibicaoJogo,nomeDaVagaJogo,nomeBotNordTool,NOMES_EQUIPE_NORDTOOL,nomeCompactoVagaJogo} from "./nomesPartida.ts";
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
