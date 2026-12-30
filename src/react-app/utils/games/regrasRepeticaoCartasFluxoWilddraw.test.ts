import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "./limiar.ts";
import {CARTAS_LIMIAR,CARTA_LIMIAR} from "./cartasLimiar.ts";
import {CATEGORIA_CARTA_WILDDRAW,cartaElegivelWilddraw} from "./regrasRepeticaoCartasWilddraw.ts";
const entrada=(a=false,b=false)=>({direcao:null,a,b} as const);
test("fluxo real V3 não oferece desbloqueio repetido mesmo após esgotar os 100; escolhe aumento pela entrada",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,bots:[null],fluxoV2:true,combateV3:true}),j=e.jogadores[0];
 j.cartas=CARTAS_LIMIAR.map(c=>c.id);j.infusões=["brasa","faísca","gelo","névoa"];j.aumentos=[...j.infusões];j.elixires=[...j.infusões];j.familiares=Array(7).fill("prisma");j.órbitas=Array(12).fill("prisma");
 j.fila=3;j.hp=60;
 e.ofertas[0]={id:1,fonte:"nível",cartas:["rocha"]};
 passoLimiar(e,[entrada(true)]);
 assert.equal(j.cartas.filter(c=>c==="rocha").length,2);
 for(let i=0;i<3;i++){
  const o=e.ofertas[0];assert.ok(o&&o.cartas.length>0);
  assert.ok(o.cartas.every(id=>CATEGORIA_CARTA_WILDDRAW[id]!=="única"&&cartaElegivelWilddraw(j,CARTA_LIMIAR[id])),JSON.stringify(o.cartas));
  passoLimiar(e,[entrada(false,true)]);passoLimiar(e,[entrada(true)]);
 }
 assert.equal(Object.keys(e.ofertas).length,0);
});
test("mesma seed e entradas em replays legados preservam as ofertas conhecidas",()=>{
 for(const [semente,primeiras,segundas] of [
  [1,["respira","espelho","longa"],["lferido","lpoção","refúgio"]],
  [71,["tbrasa","veloz","trilha"],["praio","fechadura","veloz"]],
  [999,["labate","respira","brasa"],["traio","sangue","tras"]]
 ] as const){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente,bots:[null],fluxoV2:true});
  assert.deepEqual(e.ofertas[0].cartas,primeiras);e.jogadores[0].fila=1;passoLimiar(e,[entrada(true)]);
  assert.deepEqual(e.ofertas[0].cartas,segundas);
 }
});
test("oferta V3 antiga ou inválida não reaplica poder único já adquirido",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:2,bots:[null],fluxoV2:true,combateV3:true}),j=e.jogadores[0];
 j.cartas.push("trilha");j.a.trilha=1;e.ofertas[0]={id:10,fonte:"nível",cartas:["trilha"]};
 assert.equal(aplicarCartaLimiar(e,j,"trilha"),false);
 assert.equal(j.a.trilha,1);assert.equal(j.cartas.filter(id=>id==="trilha").length,1);
});
