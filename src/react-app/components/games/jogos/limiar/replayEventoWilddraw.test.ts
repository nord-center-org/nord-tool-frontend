import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLimiar, potênciaLimiar } from "../../../../utils/games/limiar.ts";
import { aplicarReliquiaWilddraw, BONUS_RELIQUIAS_WILDDRAW } from "./reliquiasWilddraw.ts";
import { festaWilddraw, desafioMensalWilddraw } from "./eventosWilddraw.ts";
import { registrarQuadro, simularQuadroEvento, verificarReplayEvento, type QuadroEvento, type RegrasReplay } from "./replayEventoWilddraw.ts";

const regras:RegrasReplay={modo:"selo",bioma:"jardim",semente:9638,limite:4};
const partida=()=>criarLimiar({...regras,terrenoProcedural:true,campoNovo:true,fluxoV2:true,bots:[null],evento:{id:"qa",nome:"QA",limite:regras.limite}});

test("o placar calculado reproduz uma partida real do motor de ponta a ponta",()=>{
  const e=partida(), qs:QuadroEvento[]=[];
  for(let i=0;i<30000&&e.fase!=="fim";i++){
    const carta=e.ofertas[0]?.cartas[0]??null;
    simularQuadroEvento(e,registrarQuadro(qs,{direcao:null,eixoX:i<300?.5:0,a:false,b:false},carta));
  }
  assert.equal(e.fase,"fim");
  assert.ok(e.jogadores[0].pontos>0);
  assert.deepEqual(verificarReplayEvento(regras,qs),{pontuacao:e.jogadores[0].pontos,concluido:true});
  assert.throws(()=>verificarReplayEvento(regras,[...qs,[1,0,0,0,null]]));
});

test("gravação curta não conclui partida e o motor recusa entradas fora do contrato",()=>{
  assert.equal(verificarReplayEvento(regras,[[30,0,0,0,null]]).concluido,false);
  assert.throws(()=>verificarReplayEvento(regras,[[1,128,0,0,null]]));
  assert.throws(()=>verificarReplayEvento(regras,[[1,0,0,0,"carta-inexistente"]]));
  assert.throws(()=>verificarReplayEvento(regras,[[60001,0,0,0,null]]));
});

test("Vigília conserva a edição ao virar o ano de Brasília; desafio mensal não",()=>{
  const datas=["2026-12-31T22:00:00Z","2027-01-01T05:00:00Z"].map(s=>new Date(s));
  for(const dia of datas) assert.equal(festaWilddraw(dia).edicao,"festival-lanternas-2026");
  assert.notEqual(desafioMensalWilddraw(datas[0]).evento.edicao,desafioMensalWilddraw(datas[1]).evento.edicao);
});

test("relíquias dão bônus concretos de vida e arco, por raridade",()=>{
  const base=partida().jogadores[0];
  for(const tier of Object.keys(BONUS_RELIQUIAS_WILDDRAW) as (keyof typeof BONUS_RELIQUIAS_WILDDRAW)[]){
    const j=partida().jogadores[0];
    aplicarReliquiaWilddraw(j,tier);
    assert.ok(j.hp>base.hp);
    assert.ok(potênciaLimiar(j,0,true)>potênciaLimiar(base,0,true));
  }
});
