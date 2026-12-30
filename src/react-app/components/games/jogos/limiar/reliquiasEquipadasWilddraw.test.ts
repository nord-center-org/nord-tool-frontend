import test from "node:test";
import assert from "node:assert/strict";
import {BONUS_RELIQUIAS_WILDDRAW,reliquiaEquipadaWilddraw,aplicarReliquiaWilddraw,ehTierReliquia,type TierReliquiaWilddraw} from "./reliquiasWilddraw.ts";
import {fichaAtributosCampanhaWilddraw,CONTEXTO_FICHA_WILDDRAW} from "./fichaAtributosCampanhaWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw} from "./atributosPermanentesWilddraw.ts";
import {inventarioInicialWilddraw,SLOTS_EQUIPAMENTO,encaixaEquipamento,interpretarInventarioWilddraw} from "./dadosInventarioWilddraw.ts";
import {criarLimiar,potênciaLimiar} from "../../../../utils/games/limiar.ts";
const reais=[{id:"evento-1",nome:"Relíquia de aurora",raridade:"rara"},{id:"evento-2",nome:"Relíquia de vigília",raridade:"lendaria"}];
test("slot de relíquia só resolve o ID conquistado na lista da conta, nunca pelo valor salvo sozinho",()=>{
 assert.deepEqual(reliquiaEquipadaWilddraw(reais,"evento-1"),reais[0]);assert.deepEqual(reliquiaEquipadaWilddraw(reais,"evento-2"),reais[1]);
 assert.equal(reliquiaEquipadaWilddraw([],"evento-1"),undefined);assert.equal(reliquiaEquipadaWilddraw(reais,"lendaria"),undefined);
 assert.equal(reliquiaEquipadaWilddraw(reais,""),undefined);assert.equal(reliquiaEquipadaWilddraw([{id:"x",nome:"Fraude",raridade:"constructor"}],"x"),undefined);assert.equal(reliquiaEquipadaWilddraw([{id:"x",nome:"",raridade:"rara"}],"x"),undefined);
 assert.equal(ehTierReliquia(null),false);assert.equal(ehTierReliquia("__proto__"),false);
});
test("cada relíquia soma exatamente a vida e dano do motor, sem mudar os demais atributos ou objetos do kit",()=>{
 const i=inventarioInicialWilddraw(),antes=JSON.stringify(i),base=fichaAtributosCampanhaWilddraw(i,new Map());
 for(const tier of Object.keys(BONUS_RELIQUIAS_WILDDRAW) as TierReliquiaWilddraw[]){
  const f=fichaAtributosCampanhaWilddraw(i,new Map(),undefined,undefined,tier),e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:7,bots:[null],combateV3:true,equilibrioLivreV1:true}),j=e.jogadores[0];
  assert.ok(aplicarEquipamentoLocalWilddraw(j,i,new Map(),CONTEXTO_FICHA_WILDDRAW));aplicarReliquiaWilddraw(j,tier);
  assert.equal(f.vida,j.teto);assert.equal(f.vida-base.vida,BONUS_RELIQUIAS_WILDDRAW[tier].vida);assert.equal(f.dano,potênciaLimiar(j,0,true));assert.equal(f.defesa,base.defesa);assert.equal(f.critico,base.critico);assert.equal(f.familiar,base.familiar);
 }
 assert.equal(JSON.stringify(i),antes);assert.equal(fichaAtributosCampanhaWilddraw(i,new Map()).vida,base.vida);
});
test("13 slots físicos permanecem independentes e nenhum ID de relíquia pode contaminar o inventário",()=>{
 assert.equal(SLOTS_EQUIPAMENTO.length,13);assert.equal(new Set(SLOTS_EQUIPAMENTO.map(([k])=>k)).size,13);
 assert.ok(encaixaEquipamento("anel","anel1"));assert.ok(encaixaEquipamento("anel","anel2"));assert.ok(!encaixaEquipamento("anel","amuleto"));assert.ok(!encaixaEquipamento("familiarEquip","arco"));
 const i=inventarioInicialWilddraw(),inv=interpretarInventarioWilddraw({...i,equipados:{...i.equipados,reliquia:"evento-1"}});assert.equal(inv,null);assert.ok(interpretarInventarioWilddraw(i));
});
