import test from "node:test";
import assert from "node:assert/strict";
import {validarVisaoReliquiaOficialWilddraw} from "./wilddrawReliquiaOficialContrato.ts";
import {validarTicketEconomiaV4Wilddraw,validarTicketEconomiaCampanhaWilddraw,mesmaCargaOficialWilddraw,regrasDoTicketEconomiaV4Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
const p={id:"wilddraw-v2-1-1",nome:"Coroa do Guardiao",raridade:"lendaria",edicao:"mensal-2026-12",tipo:"ranking",posicao:1};
const q={id:"wilddraw-v2-1-participacao",nome:"Medalhao da Jornada",raridade:"incomum",edicao:"mensal-2026-12",tipo:"participacao",posicao:null};
const visao={premios:[p,q],equipada:p.id,partidaAberta:false};
test("lista oficial rejeita premio duplicado, raridade/posicao falsificada e selecao inexistente",()=>{
 assert.ok(validarVisaoReliquiaOficialWilddraw(visao));
 assert.equal(validarVisaoReliquiaOficialWilddraw({...visao,premios:[p,p]}),undefined);
 assert.equal(validarVisaoReliquiaOficialWilddraw({...visao,equipada:"wilddraw-v2-2-1"}),undefined);
 assert.equal(validarVisaoReliquiaOficialWilddraw({...visao,premios:[{...p,raridade:"comum"}]}),undefined);
 assert.equal(validarVisaoReliquiaOficialWilddraw({...visao,premios:[{...p,id:"wilddraw-v2-1-5",posicao:5,raridade:"comum"}]}),undefined);
 assert.equal(validarVisaoReliquiaOficialWilddraw({...visao,premios:[{...q,raridade:"lendaria"}],equipada:null}),undefined);
});
test("ticket V4 congela premio exato, nao aceita tier/ID trocado no outro aparelho",()=>{
 const base={idPartida:"12345678-90ab-cdef-1234-000000000002",raiz:99,sementeCombate:102,capitulo:1,bioma:"jardim",repeticao:false,vagasLoot:473,estado:"ABERTA",epoch:1,carga:{arco:{ficha:"arco-freixo",nivel:5,encanto:null,gemas:[null]}}};
 const a=validarTicketEconomiaV4Wilddraw({...base,versao:"campanha-reliquia-v4",reliquia:{id:p.id,raridade:p.raridade}})!;
 const b=validarTicketEconomiaV4Wilddraw({...a,reliquia:{id:q.id,raridade:q.raridade}})!;
 assert.ok(a);assert.ok(b);assert.equal(regrasDoTicketEconomiaV4Wilddraw(a).reliquia?.id,p.id);
 assert.equal(mesmaCargaOficialWilddraw(a,b),false);assert.equal(mesmaCargaOficialWilddraw(a,structuredClone(a)),true);
 assert.equal(validarTicketEconomiaV4Wilddraw({...a,reliquia:null}),undefined);
 assert.equal(validarTicketEconomiaCampanhaWilddraw({...a,versao:"campanha-aprimorada-v3"}),undefined);
});
