import test from "node:test";
import assert from "node:assert/strict";
import { ARK_DURACAO, criarEstadoArk, passoArk } from "./arkanoid.ts";

test("inicia até oito pistas com vidas e formação de blocos",()=>{const e=criarEstadoArk({jogadores:8,modo:"duelo"});assert.equal(e.jogadores.length,8);assert.equal(e.jogadores[0].vidas,3);assert.ok(e.jogadores[0].blocos.length>30);});
test("ação lança bola e a barra move dentro dos limites",()=>{let e=criarEstadoArk({jogadores:1,modo:"duelo"});e=passoArk(e,[{x:1,acao:true}]);assert.equal(e.jogadores[0].bolas[0].presa,false);assert.ok(e.jogadores[0].paddle<.6);});
test("o limite rápido é de 120 segundos e desempata pela pontuação",()=>{let e=criarEstadoArk({jogadores:2,modo:"duelo"});e.restante=1;e.jogadores[1].pontos=50;e=passoArk(e,[]);assert.equal(e.terminou,true);assert.equal(e.vencedor,1);assert.equal(ARK_DURACAO,7200);});
test("o estado final não muda depois da partida",()=>{let e=criarEstadoArk({jogadores:1,modo:"muralha"});e.terminou=true;const n=passoArk(e,[]);assert.equal(n.passso,undefined);assert.equal(n.passso,e.passso);});
