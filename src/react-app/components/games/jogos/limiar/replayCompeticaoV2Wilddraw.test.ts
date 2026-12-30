import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2,criarCompeticaoV2Wilddraw,criarGravadorCompeticaoV2Wilddraw,verificarReplayCompeticaoV2Wilddraw} from "./replayCompeticaoV2Wilddraw.ts";
import {particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
const regra:RegraCompetitivaWilddraw={edicao:"mensal-2026-12",modo:"selo",dificuldade:"medio",versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2,bioma:"jardim",semente:102,limite:4,perfil:"neutro-v1"};
test("perfil neutro V2: dificuldade real, 20 terrenos, sem dados da conta",()=>{
 for(const modo of ["surto","selo"] as const){
  const a=criarCompeticaoV2Wilddraw({...regra,modo,dificuldade:"facil"}),b=criarCompeticaoV2Wilddraw({...regra,modo,dificuldade:"dificil"});
  assert.equal(a.estado.modo,modo);assert.equal(b.estado.modo,modo);assert.equal(a.estado.jogadores[0].hp,115);assert.equal(b.estado.jogadores[0].hp,85);
  assert.equal(a.estado.lootConta,undefined);assert.equal(a.estado.idPartidaSaldo,undefined);
  assert.equal(a.estado.jogadores[0].familiarPermanenteV1,undefined);assert.equal(a.estado.jogadores[0].armaV1,undefined);
  assert.notEqual(particaoRankingWilddraw(a.regra),particaoRankingWilddraw(b.regra));
  for(const bioma of BIOMAS_WILDDRAW){const e=criarCompeticaoV2Wilddraw({...regra,modo,bioma:bioma.id});assert.equal(e.estado.bioma,bioma.id);}
 }
 assert.throws(()=>criarCompeticaoV2Wilddraw({...regra,modo:"arena"}));
 assert.throws(()=>criarCompeticaoV2Wilddraw({...regra,versaoMotor:"nao-suportado"}));
 assert.throws(()=>criarCompeticaoV2Wilddraw({...regra,limite:1001}));
});
test("prefixo reconstruido exatamente com mesmo seed, cartas, controles, dificuldade",()=>{
 for(const modo of ["surto","selo"] as const){
  const r={...regra,modo},x=criarGravadorCompeticaoV2Wilddraw(r);
  for(let i=0;i<240;i++){const oferta=x.estado.ofertas[0]?.cartas[0]??null;x.passo({direcao:null,eixoX:Math.cos(i/60),eixoY:Math.sin(i/60),a:false,b:false},oferta);}
  const prefixo=x.checkpoint(),y=criarGravadorCompeticaoV2Wilddraw(r,prefixo);
  assert.deepEqual(y.checkpoint(),prefixo);assert.deepEqual(y.estado.jogadores,x.estado.jogadores);assert.deepEqual(y.estado.monstros,x.estado.monstros);assert.equal(y.ticks(),240);
  assert.equal(verificarReplayCompeticaoV2Wilddraw(r,prefixo).concluido,false);
  assert.equal(verificarReplayCompeticaoV2Wilddraw(r,prefixo).pontuacao,0);
 }
});
test("recusa comando ilegal e pontuacao declarada",()=>{
 assert.throws(()=>verificarReplayCompeticaoV2Wilddraw(regra,[[1,128,0,0,null]]));
 assert.throws(()=>verificarReplayCompeticaoV2Wilddraw(regra,[[1,0,0,0,"nao-existe"]]));
 assert.throws(()=>verificarReplayCompeticaoV2Wilddraw(regra,[[2,0,0,0,"brasa"]]));
 assert.throws(()=>verificarReplayCompeticaoV2Wilddraw(regra,{quadros:[[1,0,0,0,null]],pontuacao:9999}));
});
