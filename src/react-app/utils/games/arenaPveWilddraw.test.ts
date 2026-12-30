import test from "node:test";
import {modoEfetivo} from "./registroJogos.ts";
import {antecipacaoAtivaWilddraw} from "./ataquesInimigosWilddraw.ts";
import {taticasAtivasWilddraw} from "./taticaInimigoWilddraw.ts";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "./limiar.ts";
import {diaArenaWilddraw,perfilArenaWilddraw,validarArenaPveWilddraw} from "./arenaPveWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const criar=(n:number,dia=10)=>criarLimiar({modo:"arena",bioma:"jardim",semente:71,sementeCombate:9,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,arenaDiaV1:dia});
function abrir(e:EstadoLimiar){
 const opcoes=Object.values(e.ofertas).map(o=>o.cartas);
 assert.ok(opcoes.length);assert.ok(opcoes.every(c=>JSON.stringify(c)===JSON.stringify(opcoes[0])));
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 passoLimiar(e,e.jogadores.map(()=>V));
 assert.equal(e.fase,"batalha");
}
function pulso(m:MonstroLimiar,dono:number,dano:number,id:number){return {id,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono,dano,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1};}
function quieto(e:EstadoLimiar){
 for(const j of e.jogadores){j.cdPulso=1e6;j["invulnerável"]=1e6;j.a={};j.cartas=[];j.familiares=[];j["órbitas"]=[];}
 e.barreiras=[];for(const [i,m] of e.monstros.entries()){m.x=1+i%12*2;m.y=1+Math.floor(i/12)*2;m.proximo=1e6;}
}
test("Pareo PvE individual ou em equipe ate 8, desafios diarios reais com tempo e composicao distintos",()=>{
 for(const n of [1,2,8])assert.equal(modoEfetivo("limiar","arena",n),"arena");
 const a=diaArenaWilddraw(new Date("2026-12-27T02:59:59Z")),b=diaArenaWilddraw(new Date("2026-12-27T03:00:00Z"));assert.equal(b,a+1);
 assert.notEqual(perfilArenaWilddraw(a).id,perfilArenaWilddraw(b).id);
 for(const n of [1,2,8])for(const dia of [9,10,11]){
  const e=criar(n,dia);assert.equal(e.modo,"arena");assert.equal(e.jogadores.length,n);assert.ok(e.arenaPveV1);assert.equal(e.limite,3);assert.ok(antecipacaoAtivaWilddraw(e));assert.ok(taticasAtivasWilddraw(e));
  abrir(e);assert.equal(e["relógio"],perfilArenaWilddraw(dia).tempo*60);assert.equal(e.monstros.length,3+2*n+1+perfilArenaWilddraw(dia).extra);
  assert.ok(e.monstros.every(m=>perfilArenaWilddraw(dia).classes.some(c=>c===m.classe)));
  assert.ok(e.jogadores.every(j=>j.hp===100&&j.teto===100));
 }
});
test("pontuacao compartilha dano real entre jogadores, sem premiar overkill ou ultimo golpe",()=>{
 const e=criar(2);abrir(e);quieto(e);const m=e.monstros[0];m.vida=m.max=100;
 e.pulsos=[pulso(m,0,35,80000)];passoLimiar(e,[V,V]);const parcial=e.arenaPveV1!.dano[0];assert.ok(parcial>0&&parcial<100);
 e.pulsos=[pulso(m,1,1000,80001)];passoLimiar(e,[V,V]);assert.equal(e.jogadores[0].abates,0);assert.equal(e.jogadores[1].abates,1);
 assert.ok(Math.abs(e.arenaPveV1!.dano.reduce((n,v)=>n+v,0)-100)<1e-7);assert.equal(e.jogadores[1].pontos,Math.floor(100-parcial));
});
test("tres rodadas reais, guardiao final e resultado apenas quando vencido",()=>{
 for(const n of [1,2,8]){
  const e=criar(n);let total=0;for(let rodada=1;rodada<=3;rodada++){
   abrir(e);quieto(e);assert.equal(e.andar,rodada);assert.equal(e.monstros.some(m=>m.classe==="chefe"),false);
   const mobs=e.monstros;total+=mobs.reduce((s,m)=>s+m.vida,0);
   e.pulsos=mobs.map((m,i)=>pulso(m,i%n,100000,90000+i));
   for(let i=0;i<20&&e.fase==="batalha"&&!e.arenaPveV1!.guardiaoInvocado;i++)passoLimiar(e,e.jogadores.map(()=>V));
   if(rodada===3){
    assert.equal(e.arenaPveV1!.guardiaoInvocado,true);assert.equal(e.arenaPveV1!.vencidas,2);
    assert.equal(e.monstros.length,1);assert.equal(e.monstros[0].classe,"chefe");quieto(e);
    const chefe=e.monstros[0];total+=chefe.vida;e.pulsos=[pulso(chefe,0,100000,99000)];
    for(let i=0;i<20&&e.fase==="batalha";i++)passoLimiar(e,e.jogadores.map(()=>V));
   }
   assert.equal(e.arenaPveV1!.vencidas,rodada);
  }
  assert.equal(e.fase,"fim");assert.equal(e["vitória"],true);assert.equal(e.chefes,1);
  assert.ok(Math.abs(e.arenaPveV1!.dano.reduce((s,v)=>s+v,0)-total)<1e-5);
  const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(salvo.arenaPveV1,e.arenaPveV1);
  assert.deepEqual(expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))?.arenaPveV1,e.arenaPveV1);
 }
});
test("tempo esgotado ou mobs removidos nao concede rodada; legados e eventos intactos",()=>{
 const a=criar(1);abrir(a);a["relógio"]=1;passoLimiar(a,[V]);assert.equal(a.fase,"fim");assert.equal(a["vitória"],false);assert.equal(a.arenaPveV1!.vencidas,0);
 const b=criar(1);abrir(b);b.monstros=[];passoLimiar(b,[V]);assert.equal(b["vitória"],false);
 assert.equal(validarArenaPveWilddraw({...b.arenaPveV1,dano:[Infinity]},1,1),false);
 assert.equal(criarLimiar({modo:"arena",bioma:"jardim",semente:9,bots:[null],fluxoV2:true,combateV3:true}).modo,"expedicao");
 assert.equal(criarLimiar({modo:"arena",bioma:"jardim",semente:9,bots:[null,null],evento:{id:"qa",nome:"QA",edicao:"test"},fluxoV2:true,combateV3:true,arenaDiaV1:10}).arenaPveV1,undefined);
});

test("dano persistente credita quem aplicou o efeito, nao quem acertou por ultimo",()=>{
 const e=criar(2);abrir(e);quieto(e);const m=e.monstros[0];m.vida=m.max=200;
 e.pulsos=[{...pulso(m,0,28,80000),elementos:["brasa"]}];passoLimiar(e,[V,V]);
 assert.equal(m.donoDotArenaV1,0);const antes=e.arenaPveV1!.dano[0];
 e.pulsos=[pulso(m,1,8,80001)];passoLimiar(e,[V,V]);const pts1=e.arenaPveV1!.dano[1];assert.equal(m.fase,1);
 for(let i=0;i<26;i++)passoLimiar(e,[V,V]);
 assert.ok(e.arenaPveV1!.dano[0]>antes);assert.equal(e.arenaPveV1!.dano[1],pts1);
});