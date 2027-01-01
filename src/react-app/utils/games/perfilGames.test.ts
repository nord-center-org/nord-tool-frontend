import test from "node:test";
import assert from "node:assert/strict";
import {avatarContaGames,totaisPerfilGames} from "./perfilGames.ts";
test("avatar é vinculado à conta, com padrão próprio ao trocar antes da resposta",()=>{
  const anterior={idUsuario:7,dsConfig:'{"fundo":"azul"}'};
  assert.deepEqual(avatarContaGames(7,anterior),anterior);
  assert.deepEqual(avatarContaGames(8,anterior),{idUsuario:8,dsConfig:null});
  assert.deepEqual(avatarContaGames(8,{idUsuario:8,dsConfig:'{"fundo":"verde"}'}),{idUsuario:8,dsConfig:'{"fundo":"verde"}'});
  assert.equal(avatarContaGames(undefined,anterior),null);
  assert.equal(avatarContaGames(0,anterior),null);
});
test("usa total da consulta por jogo e não soma histórico incompleto",()=>{
  assert.deepEqual(totaisPerfilGames({meus:{nrPartidas:120,nrVitorias:80,nrRecorde:900},historico:[]}),{partidas:120,vitorias:80,recorde:900});
  assert.deepEqual(totaisPerfilGames({meus:{nrPartidas:0,nrVitorias:0,nrRecorde:0}}),{partidas:0,vitorias:0,recorde:0});
});
test("dados ausentes, inválidos ou impossíveis não viram zeros fictícios",()=>{
  for(const m of [null,{}, {nrPartidas:1,nrVitorias:2,nrRecorde:0},{nrPartidas:-1,nrVitorias:0,nrRecorde:0},{nrPartidas:1,nrVitorias:0,nrRecorde:NaN},{nrPartidas:"1",nrVitorias:0,nrRecorde:0}]) assert.equal(totaisPerfilGames({meus:m}),null);
});