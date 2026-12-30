import test from "node:test";
import assert from "node:assert/strict";
import {cargaInicialEconomiaV2,type RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
import {criarCampanhaEconomiaV3,passoCampanhaEconomiaV3,type RegrasCampanhaEconomiaV3} from "./replayCampanhaEconomiaV3Wilddraw.ts";
import {criarCampanhaEconomiaV4,passoCampanhaEconomiaV4,regrasCampanhaEconomiaV4Validas,verificarReplayCampanhaEconomiaV4,type RegrasCampanhaEconomiaV4} from "./replayCampanhaEconomiaV4Wilddraw.ts";
import {criarGravadorCampanhaEconomiaV4} from "./gravadorCampanhaEconomiaV4Wilddraw.ts";
import {BONUS_RELIQUIAS_WILDDRAW,type TierReliquiaWilddraw} from "./reliquiasWilddraw.ts";
import type {QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {criarCompeticaoV2Wilddraw,MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2} from "./replayCompeticaoV2Wilddraw.ts";

const a:RegrasCampanhaEconomiaV2={versao:"campanha-loot-v2",idPartida:"1234567890abcdef1234567890ab0002",raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1,repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:480};
const v3:RegrasCampanhaEconomiaV3={...a,versao:"campanha-aprimorada-v3",carga:Object.fromEntries(Object.entries(a.carga).map(([s,ficha])=>[s,{ficha,nivel:0,encanto:null,gemas:[]}]))};
const v4:RegrasCampanhaEconomiaV4={...v3,versao:"campanha-reliquia-v4",reliquia:null};
test("V4 sem reliquia preserva V3 exatamente antes e depois das entradas",()=>{
 const a=criarCampanhaEconomiaV3(v3),b=criarCampanhaEconomiaV4(v4);
 const estado=(x:typeof a)=>({regras:x.regras,jogadores:x.exec.estado.jogadores,monstros:x.exec.estado.monstros,eventos:x.exec.estado.eventos,loot:x.exec.loot,passo:x.exec.estado.passo,stageTimer:x.exec.estado.stageTimer});
 assert.deepEqual(estado(a),estado(b.exec));
 for(let i=0;i<180;i++){const q:QuadroCampanhaEconomiaWilddraw=[1,0,0,0,a.exec.estado.ofertas[0]?.cartas[0]??null,false];passoCampanhaEconomiaV3(a,q);passoCampanhaEconomiaV4(b,q)}
 assert.deepEqual(estado(a),estado(b.exec));
});
test("cinco reliquias verdadeiras afetam vida, dano, cadencia da campanha, nunca kit neutro",()=>{
 const j=criarCampanhaEconomiaV4(v4).exec.exec.estado.jogadores[0];
 for(const [i,tier] of (["lendaria","epica","rara","incomum","comum"] as TierReliquiaWilddraw[]).entries()){
  const cfg={...v4,reliquia:{id:"wilddraw-v2-1-"+(i+1),raridade:tier}};
  const x=criarCampanhaEconomiaV4(cfg),p=x.exec.exec.estado.jogadores[0],b=BONUS_RELIQUIAS_WILDDRAW[tier];
  assert.equal(p.hp,j.hp+b.vida);assert.equal(p.teto,j.teto+b.vida);
  assert.equal(p.a.arma,(j.a.arma??0)+b.arma);assert.equal(p.a.cadência,(j.a.cadência??0)+b.cadencia);
 }
 const neutro=criarCompeticaoV2Wilddraw({edicao:"mensal-2026-12",modo:"selo",dificuldade:"medio",versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2,bioma:"jardim",semente:102,limite:4,perfil:"neutro-v1"});
 assert.equal(neutro.estado.jogadores[0].hp,100);
});
test("ticket V4 rejeita bonus/tier externos, prefixo recomposto e proprio ID persistido",()=>{
 assert.equal(regrasCampanhaEconomiaV4Validas(v3),false);
 for(const reliquia of [{id:"../x",raridade:"lendaria"},{id:"wilddraw-v2-1-1",raridade:"invalida"},{id:"wilddraw-v2-1-1",raridade:"lendaria",bonus:100}])assert.equal(regrasCampanhaEconomiaV4Validas({...v4,reliquia}),false);
 const r:RegrasCampanhaEconomiaV4={...v4,reliquia:{id:"wilddraw-v2-10-participacao",raridade:"incomum"}};
 const g=criarGravadorCampanhaEconomiaV4(r);
 for(let i=0;i<180;i++)g.passo({direcao:null,eixoX:0,eixoY:0,a:false,b:false},g.estado.ofertas[0]?.cartas[0]??null);
 const p=g.checkpoint(),b=criarGravadorCampanhaEconomiaV4(r,p.quadros);
 assert.deepEqual(b.checkpoint(),p);assert.deepEqual(b.estado.jogadores,g.estado.jogadores);
 assert.throws(()=>verificarReplayCampanhaEconomiaV4(r,[[1,128,0,0,null,false]]));
});
