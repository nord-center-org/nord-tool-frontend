import {test} from "node:test";
import assert from "node:assert/strict";
import {
  CONTRATO_COMPETICAO_WILDDRAW as CONTRATO,
  PERFIL_COMPETITIVO_WILDDRAW as PERFIL,
  lerRegraCompetitivaWilddraw,particaoRankingWilddraw,diaOficialBrasiliaWilddraw,chaveCotaDiariaWilddraw,
  lerReservaCompetitivaWilddraw,planejarEntradaCompetitivaWilddraw,politicaEquipamentoCompetitivoWilddraw,
  prepararEnvioCompetitivoWilddraw,politicaPremiacaoCompetitivaWilddraw,contextoNeutroCompetitivoWilddraw,
  type RegraCompetitivaWilddraw,type ReservaCompetitivaServidorWilddraw,
} from "./competicaoWilddraw.ts";

const regra:RegraCompetitivaWilddraw={edicao:"mensal-2026-12",modo:"selo",dificuldade:"medio",
  versaoRegra:"regra-2",versaoMotor:"replay-2.1",bioma:"jardim",semente:99,limite:4,perfil:PERFIL};
const conta=912;
const idTentativa="12b9d417-5864-4f04-8e9e-ff9e2f5aad9c";
const antesMeiaNoite="2026-12-24T02:40:00Z",depoisMeiaNoite="2026-12-24T03:15:00Z";
const expiraEm="2026-12-24T04:40:00Z";
const particao=particaoRankingWilddraw(regra);
const reserva:ReservaCompetitivaServidorWilddraw={contrato:CONTRATO,idTentativa,idUsuario:conta,regra,
  particao,diaBrasilia:"2026-12-23",inicio:antesMeiaNoite,expiraEm,situacao:"ativa"};
const situacao=(dados:Record<string,unknown>={})=>({contrato:CONTRATO,
  agoraServidor:"2026-12-24T02:50:00Z",edicao:regra.edicao,edicaoAtiva:true,usouHoje:false,reserva:null,...dados});
const entrada=(dados:Record<string,unknown>={})=>planejarEntradaCompetitivaWilddraw({
  tipo:"oficial",regra,idUsuario:conta,situacaoServidor:situacao(dados)});

test("partição inclui modo, dificuldade, regra, motor e os parâmetros determinísticos",()=>{
  for(const dif of [{modo:"surto"},{dificuldade:"dificil"},{versaoRegra:"regra-3"},{versaoMotor:"replay-3"},
    {semente:100},{limite:5},{bioma:"geada"},{edicao:"mensal-2027-01"}] as const){
    assert.notEqual(particaoRankingWilddraw({...regra,...dif}),particao);
  }
  assert.equal(particaoRankingWilddraw({...regra}),particao);
  assert.notEqual(particaoRankingWilddraw({...regra,modo:"cerco"}),particaoRankingWilddraw({...regra,modo:"sentinela"}));
  assert.equal(lerRegraCompetitivaWilddraw({...regra,perfil:"equipamento-pessoal"}),null);
  assert.equal(lerRegraCompetitivaWilddraw({...regra,dificuldade:""}),null);
  assert.equal(lerRegraCompetitivaWilddraw({...regra,versaoMotor:undefined}),null);
  assert.equal(lerRegraCompetitivaWilddraw({...regra,semente:-1}),null);
});
test("Brasília troca a cota somente à meia-noite local; modalidade não cria chance adicional",()=>{
  assert.equal(diaOficialBrasiliaWilddraw("2026-12-24T02:59:59Z"),"2026-12-23");
  assert.equal(diaOficialBrasiliaWilddraw("2026-12-24T03:00:00Z"),"2026-12-24");
  assert.equal(diaOficialBrasiliaWilddraw("2026-12-24T00:00:00-03:00"),"2026-12-24");
  assert.throws(()=>diaOficialBrasiliaWilddraw("2026-12-24T00:00:00"));
  assert.throws(()=>diaOficialBrasiliaWilddraw("2026-02-30T00:00:00Z"));
  assert.throws(()=>diaOficialBrasiliaWilddraw("2026-12-24T00:00:00+15:00"));
  assert.notEqual(chaveCotaDiariaWilddraw(conta,regra.edicao,antesMeiaNoite),chaveCotaDiariaWilddraw(conta,regra.edicao,depoisMeiaNoite));
  const a=entrada();
  const b=planejarEntradaCompetitivaWilddraw({tipo:"oficial",idUsuario:conta,regra:{...regra,dificuldade:"dificil"},situacaoServidor:situacao()});
  assert.equal(a.acao,"solicitar-reserva");assert.equal(b.acao,"solicitar-reserva");
  if(a.acao==="solicitar-reserva"&&b.acao==="solicitar-reserva"){assert.notEqual(a.particao,b.particao);assert.equal(a.cota,b.cota);}
  assert.deepEqual(entrada({usouHoje:true}),{acao:"bloqueada",motivo:"tentativa-usada"});
});
test("treino não necessita conta nem reserva, não consome a cota e não envia pontuação",()=>{
  const plano=planejarEntradaCompetitivaWilddraw({tipo:"treino",regra});
  assert.deepEqual(plano,{acao:"treinar",regra,ranking:false,premio:false});
  assert.deepEqual(prepararEnvioCompetitivoWilddraw({tipo:"treino",idUsuario:conta,reservaServidor:reserva,regra,agoraServidor:depoisMeiaNoite}),{enviar:false});
});
test("API legada ou resposta parcial não habilita competição versionada",()=>{
  assert.deepEqual(planejarEntradaCompetitivaWilddraw({tipo:"oficial",idUsuario:conta,regra,
    situacaoServidor:{edicao:regra.edicao,disponivel:true,jaJogou:false}}),{acao:"bloqueada",motivo:"servidor-indisponivel"});
  assert.deepEqual(entrada({agoraServidor:"2026-12-24T00:00:00"}),{acao:"bloqueada",motivo:"resposta-invalida"});
  assert.deepEqual(entrada({edicaoAtiva:false}),{acao:"bloqueada",motivo:"edicao-encerrada"});
  assert.equal(lerReservaCompetitivaWilddraw({idTentativa,modo:"selo",bioma:"jardim",semente:99,limite:4}),null);
});
test("reconexão pede a mesma tentativa/partição, inclusive se cruzou a meia-noite",()=>{
  assert.deepEqual(entrada({reserva,usouHoje:true}),{acao:"solicitar-retomada",idTentativa,regra,particao});
  assert.deepEqual(entrada({reserva,agoraServidor:depoisMeiaNoite}),{acao:"solicitar-retomada",idTentativa,regra,particao});
  const outro=planejarEntradaCompetitivaWilddraw({tipo:"oficial",regra:{...regra,dificuldade:"facil"},idUsuario:conta,situacaoServidor:situacao({reserva})});
  assert.deepEqual(outro,{acao:"bloqueada",motivo:"outra-particao",idTentativa});
});
test("tentativa finalizada/expirada não é recuperável, não reinicia a cota do mesmo dia",()=>{
  assert.deepEqual(entrada({reserva:{...reserva,situacao:"finalizada"},usouHoje:true}),{acao:"bloqueada",motivo:"tentativa-usada"});
  assert.deepEqual(entrada({reserva:{...reserva,situacao:"expirada"}}),{acao:"bloqueada",motivo:"tentativa-usada"});
  const novoDia=entrada({reserva:{...reserva,situacao:"expirada"},agoraServidor:"2026-12-24T05:00:00Z"});
  assert.equal(novoDia.acao,"solicitar-reserva");
});
test("reserva inconsistente, de outra conta, data errada ou validade arbitrária não passa",()=>{
  assert.deepEqual(entrada({reserva:{...reserva,idUsuario:818}}),{acao:"bloqueada",motivo:"resposta-invalida"});
  assert.equal(lerReservaCompetitivaWilddraw({...reserva,particao:"outro"}),null);
  assert.equal(lerReservaCompetitivaWilddraw({...reserva,diaBrasilia:"2026-12-24"}),null);
  assert.equal(lerReservaCompetitivaWilddraw({...reserva,expiraEm:"2026-12-24T05:40:00Z"}),null);
  assert.equal(lerReservaCompetitivaWilddraw({...reserva,expiraEm:antesMeiaNoite}),null);
});
test("envio oficial encaminha apenas id e partição da reserva válida, não score local",()=>{
  assert.deepEqual(prepararEnvioCompetitivoWilddraw({tipo:"oficial",idUsuario:conta,reservaServidor:reserva,regra,agoraServidor:depoisMeiaNoite}),{enviar:true,idTentativa,particao});
  for(const dados of [{idUsuario:1},{regra:{...regra,dificuldade:"facil"}},{agoraServidor:expiraEm},{reservaServidor:{...reserva,situacao:"finalizada"}}]) {
    assert.equal(prepararEnvioCompetitivoWilddraw({tipo:"oficial",idUsuario:conta,reservaServidor:reserva,regra,agoraServidor:depoisMeiaNoite,...dados}).enviar,false);
  }
});
test("kit competitivo é neutro; prêmios do servidor são apenas úteis na campanha",()=>{
  const p=politicaEquipamentoCompetitivoWilddraw();
  assert.equal(p.aplicarInventarioConta,false);assert.equal(p.aplicarReliquiaConta,false);
  assert.equal(p.aplicarTalentosConta,false);assert.equal(p.aplicarBonusParticipacao,false);
  assert.equal(p.permitirCosmeticoSemEfeito,true);assert.equal(p.creditarSaldoCampanha,false);
  const contexto=contextoNeutroCompetitivoWilddraw({...regra,equipamentoDaConta:["espada-lendaria"],reliquiaDaConta:"lendaria",bonusDaConta:999});
  assert.equal(contexto?.equipamentoDaConta,null);assert.equal(contexto?.reliquiaDaConta,null);assert.equal(contexto?.bonusDaConta,null);assert.deepEqual(contexto?.regra,regra);
  for(const [tipo,topo] of [["mensal",3],["sazonal",5]] as const){
    assert.deepEqual(politicaPremiacaoCompetitivaWilddraw(tipo),{topo,participacao:"desempenho-verificado-servidor",usoItens:"campanha",efeitoRanking:false,autoridade:"servidor"});
  }
});
