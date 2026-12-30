import type {QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import type {JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {criarCampanhaEconomiaV2,passoCampanhaEconomiaV2,cargaInicialEconomiaV2,type RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
import {criarCampanhaEconomiaV3,passoCampanhaEconomiaV3,regrasCampanhaEconomiaV3Validas,verificarReplayCampanhaEconomiaV3,type RegrasCampanhaEconomiaV3} from "./replayCampanhaEconomiaV3Wilddraw.ts";
import type {CargaOficialV3Wilddraw} from "./cargaEconomiaV3Wilddraw.ts";
const v2:RegrasCampanhaEconomiaV2={versao:"campanha-loot-v2",idPartida:"1234567890abcdef1234567890ab0002",raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1,repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:480};
const carga:CargaOficialV3Wilddraw=Object.fromEntries(Object.entries(v2.carga).map(([s,ficha])=>[s,{ficha,nivel:0,encanto:null,gemas:[]}]));
const v3:RegrasCampanhaEconomiaV3={...v2,versao:"campanha-aprimorada-v3",carga};
test("V3 sem melhorias reproduz estado V2, mesma carga, dano, dificuldade e entradas",()=>{
 const a=criarCampanhaEconomiaV2(v2),b=criarCampanhaEconomiaV3(v3);
 const s=(x:typeof a)=>({jogadores:x.estado.jogadores,monstros:x.estado.monstros,passo:x.estado.passo,eventos:x.estado.eventos,loot:x.loot});
 assert.deepEqual(s(a),s(b.exec));
 for(let i=0;i<120;i++){const carta=a.estado.ofertas[0]?.cartas[0]??null;const q:QuadroCampanhaEconomiaWilddraw=[1,0,0,0,carta,false];passoCampanhaEconomiaV2(a,q);passoCampanhaEconomiaV3(b,q);}
 assert.deepEqual(s(a),s(b.exec));
});
test("V3 usa reforco real antes de fixar dificuldade, diferente do V2 antigo",()=>{
 const a=criarCampanhaEconomiaV3(v3),c=criarCampanhaEconomiaV3({...v3,carga:{...carga,arco:{ficha:"arco-freixo",nivel:5,encanto:"predador",gemas:["rubi"]},torso:{ficha:"gibao-couro",nivel:3,encanto:"vitalidade",gemas:["esmeralda"]}}});
 const j:JogadorComEquipamentoWilddraw=a.exec.estado.jogadores[0],k:JogadorComEquipamentoWilddraw=c.exec.estado.jogadores[0];assert.ok(k.teto>j.teto);assert.ok((k.a.arma??0)>(j.a.arma??0));assert.equal(k.equipamentoPermanenteV1?.aprimoramentos?.arco?.nivel,5);
 assert.equal(j.equipamentoPermanenteV1?.aprimoramentos,undefined);assert.ok(k.equipamentoPermanenteV1&&j.equipamentoPermanenteV1);assert.ok(k.equipamentoPermanenteV1.bonus.vida>j.equipamentoPermanenteV1.bonus.vida);
});
test("V3 rejeita versao antiga, bonus declarado, carta e entrada ilegais",()=>{
 assert.equal(regrasCampanhaEconomiaV3Validas(v2),false);
 assert.equal(regrasCampanhaEconomiaV3Validas({...v3,carga:{...carga,arco:{...carga.arco,bonus:999}}}),false);
 assert.throws(()=>verificarReplayCampanhaEconomiaV3(v3,[[1,128,0,0,null,false]]));
 assert.throws(()=>verificarReplayCampanhaEconomiaV3(v3,[[1,0,0,0,"nao-existe",false]]));
});
