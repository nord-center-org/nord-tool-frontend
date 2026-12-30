import test from "node:test";
import assert from "node:assert/strict";
import {validarCotacaoOficinaWilddraw,validarPedidoOficinaWilddraw,validarReciboOficinaWilddraw} from "./wilddrawOficinaOficialContrato.ts";
const id="12345678-1234-1234-1234-123456789abc",versao="oficina-base-v1",dia="2026-12-28";
const compra={idOperacao:id,versao,dia,acao:"COMPRAR",produto:"madeira-freixo",revisaoBase:3} as const;
const forja={...compra,acao:"FORJAR",produto:"arco-freixo"} as const;
const base={operacao:id,versao,dia,revisaoBase:3,idempotente:false};
test("oficina oficial: somente identidade, acao, produto, data e revisao",()=>{
 assert.ok(validarPedidoOficinaWilddraw(compra));assert.ok(validarPedidoOficinaWilddraw(forja));
 for(const p of [{...compra,preco:0},{...compra,usuario:7},{...compra,produto:"arco-freixo"},{...forja,produto:"arco-raiz-antiga"},{...forja,dia:"2026-02-30"},{...compra,revisaoBase:-1}])assert.equal(validarPedidoOficinaWilddraw(p),false);
});
test("oficina oficial: cotacao respeita quantidade, estoque e veredicto de receita",()=>{
 const c={versao,dia,revisaoCarteira:3,moedas:100,diamantes:7,liberada:true,espaco:true,materiais:[{produto:"madeira-freixo",preco:30,restante:6,quantidade:2},{produto:"fio-linho",preco:30,restante:7,quantidade:1}],podeForjar:true};
 assert.ok(validarCotacaoOficinaWilddraw(c));
 assert.equal(validarCotacaoOficinaWilddraw({...c,podeForjar:false}),undefined);
 assert.equal(validarCotacaoOficinaWilddraw({...c,materiais:[c.materiais[0],c.materiais[0]]}),undefined);
 assert.equal(validarCotacaoOficinaWilddraw({...c,materiais:[{...c.materiais[0],quantidade:100},c.materiais[1]]}),undefined);
 assert.ok(validarCotacaoOficinaWilddraw({...c,espaco:false,podeForjar:false}));
});
test("oficina oficial: recibos historicos, itens apenas em forja e abandono sem debito",()=>{
 const comprado={...base,acao:compra.acao,produto:compra.produto,abandonada:false,revisaoCarteira:4,moedas:70,diamantes:7,madeira:3,linho:1,preco:30,restante:5,item:null,local:null};
 const fabricado={...base,acao:forja.acao,produto:forja.produto,abandonada:false,revisaoCarteira:4,moedas:100,diamantes:7,madeira:0,linho:0,preco:0,restante:null,item:"forja:"+id,local:"BOLSA"};
 const abandonado={...base,acao:compra.acao,produto:compra.produto,abandonada:true,revisaoCarteira:null,moedas:null,diamantes:null,madeira:null,linho:null,preco:null,restante:null,item:null,local:null};
 for(const [r,p] of [[comprado,compra],[fabricado,forja],[abandonado,compra]] as const)assert.ok(validarReciboOficinaWilddraw(r,id,p));
 assert.equal(validarReciboOficinaWilddraw({...comprado,item:"forja:"+id},id,compra),undefined);
 assert.equal(validarReciboOficinaWilddraw({...fabricado,preco:30},id,forja),undefined);
 assert.equal(validarReciboOficinaWilddraw({...fabricado,local:"PENDENTE"},id,forja),undefined);
 assert.equal(validarReciboOficinaWilddraw({...abandonado,moedas:100},id,compra),undefined);
 assert.equal(validarReciboOficinaWilddraw(comprado,id,forja),undefined);
});
