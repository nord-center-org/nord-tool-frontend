import test from "node:test";
import assert from "node:assert/strict";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
import {codigoDesafioPersonalizadoWilddraw,lerCodigoDesafioPersonalizadoWilddraw,regraDesafioPersonalizadoWilddraw,desafioPersonalizadoDaRegraWilddraw,guardarRecordeDesafioWilddraw,lerRecordeDesafioWilddraw,chaveRecordesDesafioWilddraw,type DesafioPersonalizadoWilddraw} from "./desafioPersonalizadoWilddraw.ts";
import {CONTRATO_COMPETICAO_WILDDRAW,particaoRankingWilddraw,planejarEntradaCompetitivaWilddraw,prepararEnvioCompetitivoWilddraw} from "./competicaoWilddraw.ts";
import {criarGravadorCompeticaoV2Wilddraw,verificarReplayCompeticaoV2Wilddraw} from "./replayCompeticaoV2Wilddraw.ts";
const base:DesafioPersonalizadoWilddraw={bioma:"jardim",modo:"surto",dificuldade:"medio",semente:123456,etapas:3};
test("código canônico fecha versão e toda regra: 20 biomas, 2 modos, 3 dificuldades e sementes extremas",()=>{
 const codigos=new Set<string>(),particoes=new Set<string>();
 for(const bioma of BIOMAS_JOGAVEIS)for(const modo of ["surto","selo"] as const)for(const dificuldade of ["facil","medio","dificil"] as const)for(const semente of [0,0xffffffff]){
  const d={...base,bioma,modo,dificuldade,semente},codigo=codigoDesafioPersonalizadoWilddraw(d),regra=regraDesafioPersonalizadoWilddraw(d);
  assert.deepEqual(lerCodigoDesafioPersonalizadoWilddraw(codigo),d);assert.deepEqual(desafioPersonalizadoDaRegraWilddraw(regra),d);
  codigos.add(codigo);particoes.add(particaoRankingWilddraw(regra));
 }
 assert.equal(codigos.size,240);assert.equal(particoes.size,240);
 assert.notEqual(codigoDesafioPersonalizadoWilddraw({...base,etapas:4}),codigoDesafioPersonalizadoWilddraw(base));
 for(const s of ["WD2.jardim.surto.medio.3.0001e240","WD1.fake.surto.medio.3.0001e240","WD1.jardim.surto.medio.11.0001e240","WD1.jardim.surto.medio.3.-1","WD1.jardim.surto.medio.3.0001e240.extra","x".repeat(101)])assert.equal(lerCodigoDesafioPersonalizadoWilddraw(s),null);
});
test("treino nunca solicita reserva nem envia score, nem com resposta forjada parecendo oficial",()=>{
 const regra=regraDesafioPersonalizadoWilddraw(base),particao=particaoRankingWilddraw(regra),agora="2026-12-29T10:15:00Z";
 const reserva={contrato:CONTRATO_COMPETICAO_WILDDRAW,idTentativa:"e3f7cb06-e522-44e2-b099-7801b29ffe6a",idUsuario:7,regra,particao,diaBrasilia:"2026-12-29",inicio:"2026-12-29T10:00:00Z",expiraEm:"2026-12-29T11:00:00Z",situacao:"ativa"};
 assert.deepEqual(planejarEntradaCompetitivaWilddraw({tipo:"treino",regra}),{acao:"treinar",regra,ranking:false,premio:false});
 assert.deepEqual(planejarEntradaCompetitivaWilddraw({tipo:"oficial",regra,idUsuario:7,situacaoServidor:{contrato:CONTRATO_COMPETICAO_WILDDRAW,agoraServidor:agora,edicao:regra.edicao,edicaoAtiva:true,usouHoje:false,reserva}}),{acao:"bloqueada",motivo:"regra-invalida"});
 assert.deepEqual(prepararEnvioCompetitivoWilddraw({tipo:"oficial",idUsuario:7,reservaServidor:reserva,regra,agoraServidor:agora}),{enviar:false});
});
test("mesma regra e entradas reais reproduzem o mesmo terminal, sem inventário ou saldo",()=>{
 for(const d of [base,{...base,bioma:"geada",modo:"selo",dificuldade:"facil",etapas:2,semente:123} as const]){
  const r=regraDesafioPersonalizadoWilddraw(d),g=criarGravadorCompeticaoV2Wilddraw(r);
  let t=0;for(;!g.terminou()&&t<60000;t++){const e=g.estado,of=e.ofertas[0]?.cartas??[];g.passo({direcao:null,eixoX:0,eixoY:0,a:false,b:false},of[0]??null);}
  assert.ok(g.terminou());assert.equal(g.estado.lootConta,undefined);assert.equal(g.estado.lootVaga,undefined);
  const r2=regraDesafioPersonalizadoWilddraw(lerCodigoDesafioPersonalizadoWilddraw(codigoDesafioPersonalizadoWilddraw(d)));
  const b=criarGravadorCompeticaoV2Wilddraw(r2,g.checkpoint());assert.deepEqual(b.estado.jogadores,g.estado.jogadores);assert.deepEqual(b.resultado(),g.resultado());assert.deepEqual(verificarReplayCompeticaoV2Wilddraw(r2,g.checkpoint()),g.resultado());
 }
});
test("recordes locais só comparam código inteiro, preservam conta, valor máximo e dados corrompidos",()=>{
 const dados=new Map<string,string>();const loja={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 assert.equal(guardarRecordeDesafioWilddraw(7,base,165,loja),165);
 assert.equal(guardarRecordeDesafioWilddraw(7,base,3,loja),165);
 assert.equal(guardarRecordeDesafioWilddraw(7,{...base,etapas:2},120,loja),120);
 assert.equal(lerRecordeDesafioWilddraw(7,base,loja),165);assert.equal(lerRecordeDesafioWilddraw(8,base,loja),null);
 assert.equal(guardarRecordeDesafioWilddraw(undefined,base,999,loja),null);assert.equal(guardarRecordeDesafioWilddraw(7,base,-1,loja),null);
 dados.set(chaveRecordesDesafioWilddraw(9),"{");assert.equal(guardarRecordeDesafioWilddraw(9,base,10,loja),null);assert.equal(dados.get(chaveRecordesDesafioWilddraw(9)),"{");
});
