import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaReforcoWilddraw,mesmoPedidoReforcoOficial,type IntencaoReforcoOficialWilddraw,type RepoIntencaoReforcoOficialWilddraw} from "./wilddrawReforcoOficialFila.ts";
import {validarCotacaoReforcoOficial,validarReciboReforcoOficial,precoReforcoOficial,type PedidoReforcoOficial} from "./wilddrawReforcoOficialContrato.ts";
import {criarTransporteEconomiaVersoesWilddraw,criarTransporteEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
const id="12345678-1234-1234-1234-123456789abc",item="inicio:arco-freixo",ficha="arco-freixo";
const m=precoReforcoOficial(ficha,0,"MOEDAS")!,d=precoReforcoOficial(ficha,0,"DIAMANTES")!;
const oferta={item,ficha,nivel:0,moedas:m,diamantes:d,disponivel:true};
const cot={versao:"reforco-v1",revisaoCarteira:4,moedas:500,diamantes:20,liberada:true,itens:[oferta]};
const pedido={idOperacao:id,versao:"reforco-v1",item,moeda:"MOEDAS",nivelBase:0,revisaoBase:4} as const;
function recibo(p:PedidoReforcoOficial,abandonada=false){
 const b={operacao:p.idOperacao,versao:p.versao,item:p.item,moeda:p.moeda,nivelBase:p.nivelBase,revisaoBase:p.revisaoBase,idempotente:false};
 if(abandonada)return {...b,abandonada:true,ficha:null,nivel:null,preco:null,revisaoCarteira:null,moedas:null,diamantes:null};
 return {...b,abandonada:false,ficha,nivel:p.nivelBase+1,preco:p.moeda==="MOEDAS"?m:d,revisaoCarteira:p.revisaoBase+1,moedas:500-(p.moeda==="MOEDAS"?m:0),diamantes:20-(p.moeda==="DIAMANTES"?d:0)};
}
function memoria(){const map=new Map<number,IntencaoReforcoOficialWilddraw>();const repo:RepoIntencaoReforcoOficialWilddraw={
 async ler(c){return map.get(c)??null;},async reservar(i){if(map.has(i.conta))return false;map.set(i.conta,structuredClone(i));return true;},
 async marcarAbandono(i){const r=map.get(i.conta);if(!r||!mesmoPedidoReforcoOficial(r.pedido,i.pedido))return false;map.set(i.conta,{...r,acao:"abandonar"});return true;},
 async limpar(c,p){const r=map.get(c);if(!r||!mesmoPedidoReforcoOficial(r.pedido,p))return false;return map.delete(c);},
 };return repo;}
test("reforco oficial: cotacao fechada, custo exato e recibo por UUID/nivel/revisao",()=>{
 assert.ok(validarCotacaoReforcoOficial(cot));assert.ok(validarReciboReforcoOficial(recibo(pedido),id,pedido));
 for(const patch of [{moedas:m+1},{diamantes:d+1},{nivel:6},{ficha:"inexistente"},{nivel:5,moedas:null,diamantes:null}])assert.equal(validarCotacaoReforcoOficial({...cot,itens:[{...oferta,...patch}]}),undefined);
 assert.equal(validarCotacaoReforcoOficial({...cot,itens:[oferta,oferta]}),undefined);
 for(const patch of [{preco:m+1},{nivel:2},{revisaoCarteira:6},{moeda:"DIAMANTES"},{operacao:crypto.randomUUID()}])assert.equal(validarReciboReforcoOficial({...recibo(pedido),...patch},id,pedido),undefined);
});
test("reforco: perda da resposta preserva UUID, reload consulta e nao debita duas vezes",async()=>{
 const repo=memoria();let registro:unknown=null,posts=0;
 const api={cotacaoReforco:async()=>cot,reciboReforco:async()=>registro,executarReforco:async(p:PedidoReforcoOficial)=>{posts++;registro=recibo(p);throw Error("resposta perdida");},abandonarReforco:async(p:PedidoReforcoOficial)=>recibo(p,true)};
 const op={conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id},f=criarFilaReforcoWilddraw(op);
 assert.equal((await f.pedir(cot,{item,moeda:"MOEDAS"})).situacao,"pendente");assert.equal((await f.ler())?.pedido.idOperacao,id);
 const r=await criarFilaReforcoWilddraw(op).retomar();assert.equal(r.situacao,"executada");assert.equal(posts,1);assert.equal(await f.ler(),null);
});
test("reforco: saldo divergente preserva intencao, sessao isolada e abandono recuperavel",async()=>{
 const repo=memoria();let ativo=true,registro:unknown=null;
 const api={cotacaoReforco:async()=>cot,reciboReforco:async()=>registro,executarReforco:async(p:PedidoReforcoOficial)=>({...recibo(p),diamantes:99}),abandonarReforco:async(p:PedidoReforcoOficial)=>{registro=recibo(p,true);throw Error("perda");}};
 const op={conta:7,repo,api,sessaoAtiva:()=>ativo,novoId:()=>id},f=criarFilaReforcoWilddraw(op);
 assert.equal((await f.pedir(cot,{item,moeda:"DIAMANTES"})).situacao,"conflito");
 assert.equal(await criarFilaReforcoWilddraw({...op,conta:8}).ler(),null);ativo=false;assert.equal((await f.retomar()).situacao,"sessao");ativo=true;
 assert.equal((await f.abandonar()).situacao,"pendente");assert.equal((await f.ler())?.acao,"abandonar");assert.equal((await f.retomar()).situacao,"abandonada");assert.equal(await f.ler(),null);
});
test("reforco: rota exclusiva V3 e recusa saldo insuficiente ou tentativa aberta",async()=>{
 const repo=memoria();let posts=0;
 const api={cotacaoReforco:async()=>cot,reciboReforco:async()=>null,executarReforco:async(p:PedidoReforcoOficial)=>{posts++;return recibo(p);},abandonarReforco:async(p:PedidoReforcoOficial)=>recibo(p,true)};
 const f=criarFilaReforcoWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir({...cot,moedas:m-1},{item,moeda:"MOEDAS"})).situacao,"conflito");
 assert.equal((await f.pedir({...cot,liberada:false,itens:[{...oferta,disponivel:false}]},{item,moeda:"MOEDAS"})).situacao,"conflito");assert.equal(posts,0);
 const op={base:"https://example.invalid/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher:async(url:RequestInfo|URL,init?:RequestInit)=>{
  assert.equal(String(url),"https://example.invalid/api/games/wilddraw-progressao-v3/reforco/operacoes");assert.equal(init?.method,"POST");assert.deepEqual(JSON.parse(String(init?.body)),pedido);
  return new Response(JSON.stringify({nrStatus:200,body:recibo(pedido)}),{status:200});
 }};
 assert.equal((await criarTransporteEconomiaVersoesWilddraw(op).executarReforco(pedido)).nivel,1);
 assert.throws(()=>criarTransporteEconomiaV2Wilddraw(op).executarReforco(pedido));
});
