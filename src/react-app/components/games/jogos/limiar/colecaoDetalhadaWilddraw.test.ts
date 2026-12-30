import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
import {configurarDiarioCombateWilddraw,observarDiarioCombateWilddraw,lerDiarioCombateWilddraw} from "./registroDiarioCombateWilddraw.ts";
import {colecaoDetalhadaWilddraw} from "./colecaoDetalhadaWilddraw.ts";
import {criarRegistradorDescobertasWilddraw} from "./descobertasWilddraw.ts";
import {atualizarDiarioMissoesWilddraw,selecionarTituloWilddraw,nomeTituloWilddraw} from "./missoesWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {simularTreino} from "./treinoFichasWilddraw.fixture.ts";
import {SENTINELA_WILDDRAW} from "./eventosWilddraw.ts";
import {configurarRecorrentesWilddraw,registrarPartidaRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
import {criarRegistradorSinergiasWilddraw} from "./sinergiasDescobertasWilddraw.ts";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import type {LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
const conta=9876,V={direcao:null,a:false,b:false} as const,ctx={conta,local:0,previa:false,ranqueado:false,privada:false,evento:false,sentinela:false,desafioEspecial:false},dia=new Date("2026-12-28T17:00Z"),op=(n:number)=>n.toString(16).padStart(32,"0");
const lock:LockEconomiaWilddraw=async(_k,fn)=>fn();
function loja(){const m=new Map<string,string>();let writes=0;return {m,writes:()=>writes,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);writes++;},key:(i:number)=>[...m.keys()][i]??null,get length(){return m.size;}};}
function partida(seed=1){const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,sinergiasPoderV1:true,terrenoProcedural:true,campoNovo:true,objetivosCapituloV1:true});e.idPartidaSaldo=op(seed);const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[V]);return e;}
test("encontro visível ou derrota do motor, uma vez por instância inclusive restore; apenas a conta real",()=>{
 const s=loja(),e=partida(),j=e.jogadores[0];assert.ok(configurarDiarioCombateWilddraw(e,ctx,s));const m=e.monstros[0];assert.ok(m);
 observarDiarioCombateWilddraw(e,0,new Set());assert.equal(lerDiarioCombateWilddraw(conta,s).total.encontros,0);
 observarDiarioCombateWilddraw(e,0,new Set([m.id]));const w=s.writes();for(let i=0;i<100;i++)observarDiarioCombateWilddraw(e,0,new Set([m.id]));assert.equal(s.writes(),w);
 const r=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.ok(configurarDiarioCombateWilddraw(r,ctx,s));observarDiarioCombateWilddraw(r,0,new Set([m.id]));assert.deepEqual(lerDiarioCombateWilddraw(conta,s).total,{encontros:1,vitorias:0});
 // A colisão e o abate são reais do motor; o fixture reduz o campo a um alvo.
 const alvo=r.monstros[0];r.barreiras=[];r.monstros=[alvo];alvo.x=13;alvo.y=9;r.jogadores[0].x=16;r.jogadores[0].y=9;r.jogadores[0].cdPulso=1e6;alvo.proximo=1e6;
 const antes=r.jogadores[0].abates;r.pulsos=[{id:r.sequência++,sx:alvo.x-.05,sy:alvo.y,x:alvo.x-.05,y:alvo.y,vx:.05,vy:0,dono:0,dano:100000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.35}];passoLimiar(r,[V]);assert.equal(r.jogadores[0].abates,antes+1);
 assert.deepEqual(lerDiarioCombateWilddraw(conta,s).total,{encontros:1,vitorias:1});assert.deepEqual(lerDiarioCombateWilddraw(conta+1,s).total,{encontros:0,vitorias:0});
 assert.equal(j.abates,e.jogadores[0].abates);
 const outro=partida(2);assert.ok(configurarDiarioCombateWilddraw(outro,ctx,s));observarDiarioCombateWilddraw(outro,0,new Set([outro.monstros[0].id]));assert.equal(lerDiarioCombateWilddraw(conta,s).total.encontros,2);
});
test("partida real Sentinela, abates coincidem com o motor, repetição não aumenta vitórias",async()=>{
 const s=loja(),e=criarLimiar({modo:"surto",bioma:"jardim",semente:101,sementeCombate:101,evento:SENTINELA_WILDDRAW,bots:[null],fluxoV2:true,combateV3:true,sentinelaDefesaV1:true,terrenoProcedural:true,campoNovo:true});e.idPartidaSaldo=op(101);
 assert.ok(configurarDiarioCombateWilddraw(e,{...ctx,evento:true,sentinela:true},s));assert.ok(configurarRecorrentesWilddraw(e,{...ctx,evento:true,sentinela:true},()=>dia));simularTreino(e,3000);assert.ok(e.jogadores[0].abates>5);assert.equal((await registrarPartidaRecorrentesWilddraw(conta,e,{storage:s,lock})),"recebida");
 const d=colecaoDetalhadaWilddraw(conta,s);assert.equal(d.total.vitorias,e.jogadores[0].abates);assert.equal(d.total.encontros,d.total.vitorias);assert.equal(d.partidas,1);assert.equal(d.familias[0].vitorias,d.total.vitorias);
});
test("prévia/rank/espelho/treino e chave inválida não registram; conflito de identidade não infla totais",()=>{
 for(const c of [{...ctx,previa:true},{...ctx,ranqueado:true},{...ctx,privada:true},{...ctx,evento:true},{...ctx,desafioEspecial:true}]){const s=loja(),e=partida();assert.equal(configurarDiarioCombateWilddraw(e,c,s),false);observarDiarioCombateWilddraw(e,0,new Set(e.monstros.map(m=>m.id)));assert.equal(s.writes(),0);}
 const s=loja(),e=partida();assert.ok(configurarDiarioCombateWilddraw(e,ctx,s));observarDiarioCombateWilddraw(e,0,new Set([e.monstros[0].id]));const k=[...s.m.keys()][0];s.setItem(k.slice(0,-1)+"v","jardim:guarda");s.setItem("nord:wd:diario:v1:"+conta+":incorreta","jardim:guarda");const l=lerDiarioCombateWilddraw(conta,s);assert.equal(l.ok,false);assert.equal(l.total.vitorias,0);
});
test("receita realizada e recursos comprovados; títulos de família dependem das 11 descobertas",async()=>{
 const s=loja(),e=partida(),reg=criarRegistradorDescobertasWilddraw(conta,s),j=e.jogadores[0];const modelo=e.monstros[0];
 // Fixture do catálogo: cada classe/variante passa pelo registrador de quadro real.
 const classes=[...new Set(FICHAS_BESTIARIO.jardim.map(m=>m.classe))];let n=100;const todos=classes.flatMap(classe=>FICHAS_BESTIARIO.jardim.filter(m=>m.classe===classe).map((_f,variante)=>({...modelo,id:n++,classe,variante,vida:10})));
 e.monstros=todos.slice(0,10);reg.observar(e,0,new Set(e.monstros.map(m=>m.id)),true);assert.equal(colecaoDetalhadaWilddraw(conta,s).familias[0].vistos,10);assert.ok(!atualizarDiarioMissoesWilddraw(conta,dia,s).titulos.includes("familia-jardim"));
 e.monstros=todos;reg.observar(e,0,new Set(e.monstros.map(m=>m.id)),true);assert.equal(colecaoDetalhadaWilddraw(conta,s).familias[0].vistos,11);assert.ok(atualizarDiarioMissoesWilddraw(conta,dia,s).titulos.includes("familia-jardim"));assert.ok(selecionarTituloWilddraw(conta,"familia-jardim",s));assert.ok(nomeTituloWilddraw(conta,s)?.includes("Jardim"));
 assert.equal(colecaoDetalhadaWilddraw(conta,s).total.encontros,0); // vistas legadas não inventam frequência
 s.setItem("nord:wilddraw:saldo:v1:"+conta,JSON.stringify({moedas:1000,diamantes:0}));
 const receita=RECEITAS_FORJA_REGIONAIS_WILDDRAW[0],amb={storage:s,lock,agora:dia};
 for(const [material,q] of Object.entries(receita.materiais))for(let i=0;i<q;i++){const c=consultarForjaRegionalWilddraw(conta,s,dia),r=c.recursos.find(r=>r.material===material)!;assert.ok((await executarForjaRegionalWilddraw(conta,{operacaoId:op(n++),tipo:"comprar-material",material:r.material,cotacao:r.cotacao},amb)).ok);}
 const antes=colecaoDetalhadaWilddraw(conta,s);assert.equal(antes.receitas.find(r=>r.id===receita.id)?.quantidade,0);assert.equal(antes.materiais.reduce((n,m)=>n+m.quantidade,0),3);
 const p={operacaoId:op(n++),tipo:"fabricar" as const,receitaId:receita.id};assert.ok((await executarForjaRegionalWilddraw(conta,p,amb)).ok);assert.ok((await executarForjaRegionalWilddraw(conta,p,amb)).ok);
 const depois=colecaoDetalhadaWilddraw(conta,s);assert.equal(depois.receitas.find(r=>r.id===receita.id)?.quantidade,1);assert.equal(depois.materiais.reduce((n,m)=>n+m.quantidade,0),0);
 // A combinação é registrada pelo motor após contato real, não pela seleção.
 j.cartas=["brasa","gelo"];j.infusões=["brasa","gelo"];j.cdPulso=1e6;e.barreiras=[];const m=todos[0];m.vida=m.max=1000;m.x=13;m.y=9;j.x=16;j.y=9;e.monstros=[m];const fusoes=criarRegistradorSinergiasWilddraw(conta,s);
 fusoes.observar(e,0,true);assert.equal(colecaoDetalhadaWilddraw(conta,s).fusoes.length,0);e.pulsos=[{id:e.sequência++,sx:m.x-.05,sy:m.y,x:m.x-.05,y:m.y,vx:.05,vy:0,dono:0,dano:100,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:["brasa","gelo"],r:.35}];passoLimiar(e,[V]);fusoes.observar(e,0,true);reg.observar(e,0,new Set([m.id]),true);assert.equal(colecaoDetalhadaWilddraw(conta,s).fusoes[0]?.id,"choque-termico");assert.ok(colecaoDetalhadaWilddraw(conta,s).poderes.some(p=>p.id==="brasa"));
});
