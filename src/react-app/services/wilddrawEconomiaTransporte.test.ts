import test from "node:test";
import assert from "node:assert/strict";
import {criarTransporteEconomiaWilddraw,regrasDoTicketEconomiaWilddraw} from "./wilddrawEconomiaTransporte.ts";
import {ErroTransporteSaveWilddraw} from "./wilddrawSaveTransporte.ts";
const id="12345678-90ab-cdef-1234-567890abcdef",lease="00000000-0000-4000-8000-000000000001";
const ticket={idPartida:id,versao:"campanha-inicial-v1",raiz:99,sementeCombate:102,estado:"ABERTA",epoch:1} as const;
const saldo={revisao:1,moedas:742,diamantes:4};
const r=(status:number,body:unknown)=>new Response(JSON.stringify({nrStatus:status,body}),{status});
test("contrato de carteira/ticket/recibo sem saldo, usuário ou seed enviados",async()=>{
 let resposta=r(200,ticket),path="",body:unknown;
 const api=criarTransporteEconomiaWilddraw({base:"/api/v1/nord-tool",conta:7,credencial:()=>({conta:7,token:"qa-only"}),fetcher:async(u,i)=>{path=String(u);body=i?.body?JSON.parse(String(i.body)):null;return resposta;}});
 const t=await api.emitir(id,{idLease:lease,epoch:1});
 assert.deepEqual(body,{idOperacao:id,idLease:lease,epoch:1});assert.ok(path.endsWith("/partidas"));assert.equal(regrasDoTicketEconomiaWilddraw(t).idPartida,id.replaceAll("-",""));
 resposta=r(200,{recibo:{partida:id,revisao:1,ticks:27525,moedas:742,diamantes:4,abates:192,capituloConcluido:false},carteira:saldo,idempotente:false});
 const q:[[number,number,number,number,null,boolean]]=[[1,0,0,0,null,false]];
 assert.deepEqual((await api.liquidar(id,{idLease:lease,epoch:1},q)).carteira,saldo);
 assert.deepEqual(body,{idLease:lease,epoch:1,quadros:q});assert.ok(path.endsWith("/liquidar"));
});
test("sem confirmação não transfere/cancela; conflito e carteira desativada não fingem sucesso",async()=>{
 let chamadas=0,resposta=r(409,null);
 const api=criarTransporteEconomiaWilddraw({base:"",conta:7,credencial:()=>({conta:7,token:"t"}),fetcher:async()=>{chamadas++;return resposta;}});
 assert.throws(()=>api.transferir(id,{idLease:lease,epoch:1},false as true));assert.throws(()=>api.cancelar(id,{idLease:lease,epoch:1},false as true));assert.equal(chamadas,0);
 await assert.rejects(api.transferir(id,{idLease:lease,epoch:1},true),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.status===409);
 resposta=r(404,null);await assert.rejects(api.carteira(),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="indisponivel");
 resposta=r(200,null);assert.equal(await api.aberta(),null);
});
test("rejeita recibo de outra tentativa e resposta atrasada de conta diferente",async()=>{
 let conta=7,resposta=r(200,{recibo:{partida:lease,revisao:1,ticks:1,moedas:1,diamantes:0,abates:0,capituloConcluido:false},carteira:saldo,idempotente:true});
 const api=criarTransporteEconomiaWilddraw({base:"",conta:7,credencial:()=>({conta,token:"t"}),fetcher:async()=>resposta});
 await assert.rejects(api.recibo(id));resposta=r(200,saldo);const p=api.carteira();conta=8;await assert.rejects(p,(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="sessao");
});
