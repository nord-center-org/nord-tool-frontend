import test from "node:test";
import assert from "node:assert/strict";
import {permitePartidaLocalOfflineWilddraw} from "./pedidoOfflineWilddraw.ts";
import type {ModoLimiar} from "./limiar.ts";
test("campanha, cerco, sentinela, objetivos, arena e relicário podem iniciar no aparelho",()=>{
 for(const modo of ["expedicao","surto","selo","arena","objetivos"] as ModoLimiar[])assert.equal(permitePartidaLocalOfflineWilddraw({modo}),true);
 assert.equal(permitePartidaLocalOfflineWilddraw({modo:"surto",evento:{id:"sentinela",nome:"Sentinela",sentinela:true,cercoInfinito:true}}),true);
 assert.equal(permitePartidaLocalOfflineWilddraw({modo:"expedicao",capituloReplay:true,evento:{id:"desafio-capitulo",nome:"Desafio",desafioEspecial:true}}),true);
});
test("edições oficiais e treino reservado não viram sessão local comum",()=>{
 assert.equal(permitePartidaLocalOfflineWilddraw(undefined),false);
 assert.equal(permitePartidaLocalOfflineWilddraw({modo:"arena",evento:{id:"mes",nome:"Mês",edicao:"mensal-2026-12"}}),false);
 assert.equal(permitePartidaLocalOfflineWilddraw({modo:"surto",treinoEvento:true}),false);
 assert.equal(permitePartidaLocalOfflineWilddraw({modo:"selo",evento:{id:"treino",nome:"Treino",treinoEvento:true}}),false);
});
