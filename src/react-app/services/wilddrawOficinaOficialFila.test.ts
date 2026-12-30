import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaOficinaWilddraw,mesmoPedidoOficinaOficial,type IntencaoOficinaOficialWilddraw,type RepoIntencaoOficinaOficialWilddraw} from "./wilddrawOficinaOficialFila.ts";
import type {PedidoOficinaWilddraw} from "./wilddrawOficinaOficialContrato.ts";
const id="12345678-1234-1234-1234-123456789abc";
const cot={versao:"oficina-base-v1",dia:"2026-12-28",revisaoCarteira:3,moedas:100,diamantes:7,liberada:true,espaco:true,materiais:[{produto:"madeira-freixo",preco:30,restante:6,quantidade:2},{produto:"fio-linho",preco:30,restante:7,quantidade:1}],podeForjar:true};
const forjar={acao:"FORJAR",produto:"arco-freixo"} as const;
function recibo(p:PedidoOficinaWilddraw,abandonada=false){
 const base={operacao:p.idOperacao,versao:p.versao,dia:p.dia,acao:p.acao,produto:p.produto,revisaoBase:p.revisaoBase,idempotente:false};
 if(abandonada)return {...base,abandonada:true,revisaoCarteira:null,moedas:null,diamantes:null,madeira:null,linho:null,preco:null,restante:null,item:null,local:null};
 return {...base,abandonada:false,revisaoCarteira:p.revisaoBase+1,moedas:p.acao==="FORJAR"?100:70,diamantes:7,madeira:p.acao==="FORJAR"?0:3,linho:p.acao==="FORJAR"?0:1,preco:p.acao==="FORJAR"?0:30,restante:p.acao==="FORJAR"?null:5,item:p.acao==="FORJAR"?"forja:"+p.idOperacao:null,local:p.acao==="FORJAR"?"BOLSA":null};
}
function memoria(){const m=new Map<number,IntencaoOficinaOficialWilddraw>();const repo:RepoIntencaoOficinaOficialWilddraw={
 async ler(c){return m.get(c)??null;},
 async reservar(i){if(m.has(i.conta))return false;m.set(i.conta,structuredClone(i));return true;},
 async marcarAbandono(i){const r=m.get(i.conta);if(!r||!mesmoPedidoOficinaOficial(r.pedido,i.pedido))return false;m.set(i.conta,{...r,acao:"abandonar"});return true;},
 async limpar(c,p){const r=m.get(c);if(!r||!mesmoPedidoOficinaOficial(r.pedido,p))return false;return m.delete(c);},
 };return {repo,m};}
test("oficina: perda de resposta apos fabricar, reload confirma mesmo UUID sem nova receita",async()=>{
 const {repo}=memoria();let registro:unknown=null,posts=0;
 const api={cotacaoOficina:async()=>cot,reciboOficina:async()=>registro,executarOficina:async(p:PedidoOficinaWilddraw)=>{posts++;registro=recibo(p);throw Error("resposta perdida");},abandonarOficina:async(p:PedidoOficinaWilddraw)=>recibo(p,true)};
 const f=criarFilaOficinaWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir(cot,forjar)).situacao,"pendente");assert.equal((await f.ler())?.pedido.idOperacao,id);
 const f2=criarFilaOficinaWilddraw({conta:7,repo,api,sessaoAtiva:()=>true});
 const r=await f2.retomar();assert.equal(r.situacao,"executada");if(r.situacao==="executada")assert.equal(r.recibo.item,"forja:"+id);
 assert.equal(posts,1);assert.equal(await f.ler(),null);
});
test("oficina: abandono persistente sem limpar na perda de resposta; consulta terminal",async()=>{
 const {repo}=memoria();let registro:unknown=null,abandono=0;
 const api={cotacaoOficina:async()=>cot,reciboOficina:async()=>registro,executarOficina:async()=>{throw Error("rede");},abandonarOficina:async(p:PedidoOficinaWilddraw)=>{abandono++;registro=recibo(p,true);throw Error("resposta perdida");}};
 const f=criarFilaOficinaWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir(cot,forjar)).situacao,"pendente");assert.equal((await f.abandonar()).situacao,"pendente");assert.equal((await f.ler())?.acao,"abandonar");
 assert.equal((await f.retomar()).situacao,"abandonada");assert.equal(abandono,1);assert.equal(await f.ler(),null);
});
test("oficina: conta e comprovante divergentes nunca limpam a intencao",async()=>{
 const {repo}=memoria();let ativo=true;
 const api={cotacaoOficina:async()=>cot,reciboOficina:async()=>null,executarOficina:async(p:PedidoOficinaWilddraw)=>({...recibo(p),produto:"arco-raiz-antiga"}),abandonarOficina:async(p:PedidoOficinaWilddraw)=>recibo(p,true)};
 const f=criarFilaOficinaWilddraw({conta:7,repo,api,sessaoAtiva:()=>ativo,novoId:()=>id});const outro=criarFilaOficinaWilddraw({conta:8,repo,api,sessaoAtiva:()=>true});
 assert.equal((await f.pedir(cot,forjar)).situacao,"conflito");assert.equal(await outro.ler(),null);ativo=false;assert.equal((await f.retomar()).situacao,"sessao");assert.equal((await f.ler())?.pedido.idOperacao,id);
});
test("oficina: cotacao sem materiais nao fabrica, compra material mesmo bolsa de equipamentos cheia",async()=>{
 const {repo}=memoria();let posts=0;
 const api={cotacaoOficina:async()=>cot,reciboOficina:async()=>null,executarOficina:async(p:PedidoOficinaWilddraw)=>{posts++;return recibo(p);},abandonarOficina:async(p:PedidoOficinaWilddraw)=>recibo(p,true)};
 const f=criarFilaOficinaWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 const cheio={...cot,espaco:false,podeForjar:false};
 assert.equal((await f.pedir(cheio,forjar)).situacao,"conflito");
 assert.equal((await f.pedir(cheio,{acao:"COMPRAR",produto:"madeira-freixo"})).situacao,"executada");assert.equal(posts,1);
});
