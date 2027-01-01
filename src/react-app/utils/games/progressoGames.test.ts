import test from "node:test";
import assert from "node:assert/strict";
import {lerProgressoGames} from "./progressoGames.ts";
const conquista={cdConquista:"PRIMEIRA_PARTIDA",nmConquista:"Primeiro controle",txDescricao:"Jogue uma partida",dhCriacao:"2026-12-30T10:00:00"};
const progresso={xp:240,nivel:3,xpNoNivel:40,xpProximoNivel:100,totais:{nrPartidas:12,nrVitorias:4,nrRecorde:999},conquistas:[conquista]};
test("lê progresso e conquistas persistidas, sem depender de histórico recente",()=>{
  const p=lerProgressoGames(progresso);
  assert.equal(p?.xp,240);assert.equal(p?.nivel,3);assert.equal(p?.xpNoNivel,40);assert.equal(p?.totais.partidas,12);assert.deepEqual(p?.conquistas,[conquista]);
});
test("rejeita inconsistência, números inválidos e conquistas duplicadas",()=>{
  for(const v of [null,{}, {...progresso,xp:NaN}, {...progresso,nivel:4},{...progresso,xpNoNivel:0},{...progresso,xpProximoNivel:0},{...progresso,conquistas:[conquista,conquista]},{...progresso,totais:{nrPartidas:0,nrVitorias:9,nrRecorde:0}}])assert.equal(lerProgressoGames(v),null);
});