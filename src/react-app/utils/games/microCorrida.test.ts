import test from "node:test";import assert from "node:assert/strict";import {MICRO_TEMPO,criarEstadoMicro,passoMicro} from "./microCorrida.ts";
test("cria pista compartilhada de um a oito carros",()=>{const e=criarEstadoMicro({jogadores:8,modo:"voltas",pista:"oficina"});assert.equal(e.carros.length,8);assert.equal(e.carros[0].checkpoint,1);});
test("acelerar move o carro e o turbo consome carga",()=>{let e=criarEstadoMicro({jogadores:1,modo:"copa",pista:"cafe"});const x=e.carros[0].x;e=passoMicro(e,[{x:0,y:-1,turbo:true}]);assert.notEqual(e.carros[0].x,x);assert.ok(e.carros[0].turbo<100);});
test("a partida rápida tem limite de 90 segundos",()=>{let e=criarEstadoMicro({jogadores:2,modo:"copa",pista:"brinquedo"});e.restante=1;e=passoMicro(e,[]);assert.equal(e.terminou,true);assert.equal(e.restante,0);assert.equal(MICRO_TEMPO,5400);});

test("uma corrida solo continua em vez de terminar ao primeiro passo",()=>{const e=criarEstadoMicro({jogadores:1,modo:"voltas",pista:"oficina"});assert.equal(passoMicro(e,[{x:0,y:0,turbo:false}]).terminou,false);});
