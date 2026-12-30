import {criarTransporteEconomiaVersoesWilddraw,criarTransporteEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaAprimoramentoWilddraw,mesmoPedidoAprimoramentoOficial,type IntencaoAprimoramentoOficialWilddraw,type RepoIntencaoAprimoramentoOficialWilddraw} from "./wilddrawAprimoramentoOficialFila.ts";
import {validarCotacaoAprimoramentoOficial,validarReciboAprimoramentoOficial,precoAprimoramentoOficial,type PedidoAprimoramentoOficial} from "./wilddrawAprimoramentoOficialContrato.ts";
const id="12345678-1234-1234-1234-123456789abc",item="inicio:gibao-couro",ficha="gibao-couro";
const oferta={item,ficha,nivel:2,encanto:null,gemas:[null],encantos:["bastiao","vitalidade"],moedas:100,diamantes:3,disponivel:true};
const cot={versao:"aprimoramento-v1",revisaoCarteira:4,moedas:500,diamantes:20,liberada:true,estoque:{rubi:0,safira:0,esmeralda:1,ambar:0,ametista:0,onix:0},itens:[oferta]};
const pedido={idOperacao:id,versao:"aprimoramento-v1",item,encaixe:0,efeito:"esmeralda",moeda:"GEMA",nivelBase:2,revisaoBase:4} as const;
function recibo(p:PedidoAprimoramentoOficial,abandonada=false){
 const b={operacao:p.idOperacao,versao:p.versao,item:p.item,encaixe:p.encaixe,efeito:p.efeito,moeda:p.moeda,nivelBase:p.nivelBase,revisaoBase:p.revisaoBase,idempotente:false};
 if(abandonada)return {...b,abandonada:true,ficha:null,preco:null,revisaoCarteira:null,moedas:null,diamantes:null,gemas:null};
 const preco=precoAprimoramentoOficial(ficha,p,p.nivelBase)!;
 return {...b,abandonada:false,ficha,preco,revisaoCarteira:p.revisaoBase+1,moedas:500-(p.moeda==="MOEDAS"?preco:0),diamantes:20-(p.moeda==="DIAMANTES"?preco:0),gemas:p.moeda==="GEMA"?0:null};
}
function memoria(){const map=new Map<number,IntencaoAprimoramentoOficialWilddraw>();const repo:RepoIntencaoAprimoramentoOficialWilddraw={
 async ler(c){return map.get(c)??null;},async reservar(i){if(map.has(i.conta))return false;map.set(i.conta,structuredClone(i));return true;},
 async marcarAbandono(i){const r=map.get(i.conta);if(!r||!mesmoPedidoAprimoramentoOficial(r.pedido,i.pedido))return false;map.set(i.conta,{...r,acao:"abandonar"});return true;},
 async limpar(c,p){const r=map.get(c);if(!r||!mesmoPedidoAprimoramentoOficial(r.pedido,p))return false;return map.delete(c);},
 };return repo;}
test("aprimoramento: cotacao valida encaixes, compatibilidade, estoque e recibo",()=>{
 assert.ok(validarCotacaoAprimoramentoOficial(cot));assert.ok(validarReciboAprimoramentoOficial(recibo(pedido),id,pedido));
 for(const patch of [{moedas:101},{nivel:1},{gemas:[null,null]},{encantos:["predador","vitalidade"]},{encanto:"predador"},{ficha:"forjado-inexistente"}])assert.equal(validarCotacaoAprimoramentoOficial({...cot,itens:[{...oferta,...patch}]}),undefined);
 assert.equal(validarCotacaoAprimoramentoOficial({...cot,estoque:{...cot.estoque,rubi:100}}),undefined);
 for(const patch of [{preco:1},{encaixe:2},{gemas:99},{revisaoCarteira:6},{moeda:"DIAMANTES"},{operacao:crypto.randomUUID()}])assert.equal(validarReciboAprimoramentoOficial({...recibo(pedido),...patch},id,pedido),undefined);
});
test("aprimoramento: perda da resposta preserva UUID e recupera encaixe",async()=>{
 const repo=memoria();let registro:unknown=null,posts=0;
 const api={cotacaoAprimoramento:async()=>cot,reciboAprimoramento:async()=>registro,executarAprimoramento:async(p:PedidoAprimoramentoOficial)=>{posts++;registro=recibo(p);throw Error("resposta perdida");},abandonarAprimoramento:async(p:PedidoAprimoramentoOficial)=>recibo(p,true)};
 const op={conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id},f=criarFilaAprimoramentoWilddraw(op);
 assert.equal((await f.pedir(cot,pedido)).situacao,"pendente");assert.equal((await f.ler())?.pedido.idOperacao,id);
 assert.equal((await criarFilaAprimoramentoWilddraw(op).retomar()).situacao,"executada");assert.equal(posts,1);assert.equal(await f.ler(),null);
});
test("aprimoramento: rejeita efeito incompativel, gemas inexistentes, nivel e saldo; moeda e diamante",async()=>{
 const repo=memoria();let posts=0;
 const api={cotacaoAprimoramento:async()=>cot,reciboAprimoramento:async()=>null,executarAprimoramento:async(p:PedidoAprimoramentoOficial)=>{posts++;return recibo(p);},abandonarAprimoramento:async(p:PedidoAprimoramentoOficial)=>recibo(p,true)};
 const f=criarFilaAprimoramentoWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir(cot,{...pedido,efeito:"rubi"})).situacao,"conflito");
 assert.equal((await f.pedir(cot,{...pedido,encaixe:1})).situacao,"conflito");
 assert.equal((await f.pedir(cot,{item,encaixe:-1,efeito:"predador",moeda:"MOEDAS"})).situacao,"conflito");
 assert.equal((await f.pedir({...cot,moedas:99},{item,encaixe:-1,efeito:"vitalidade",moeda:"MOEDAS"})).situacao,"conflito");assert.equal(posts,0);
 assert.equal((await f.pedir(cot,{item,encaixe:-1,efeito:"vitalidade",moeda:"MOEDAS"})).situacao,"executada");
 assert.equal((await f.pedir(cot,{item,encaixe:-1,efeito:"bastiao",moeda:"DIAMANTES"})).situacao,"executada");
 assert.equal(posts,2);
});
test("aprimoramento: divergencia de estoque nao perde pedido; isolamento e abandono",async()=>{
 const repo=memoria();let ativo=true,registro:unknown=null;
 const api={cotacaoAprimoramento:async()=>cot,reciboAprimoramento:async()=>registro,executarAprimoramento:async(p:PedidoAprimoramentoOficial)=>({...recibo(p),gemas:1}),abandonarAprimoramento:async(p:PedidoAprimoramentoOficial)=>{registro=recibo(p,true);throw Error("perda");}};
 const op={conta:7,repo,api,sessaoAtiva:()=>ativo,novoId:()=>id},f=criarFilaAprimoramentoWilddraw(op);
 assert.equal((await f.pedir(cot,pedido)).situacao,"conflito");
 assert.equal(await criarFilaAprimoramentoWilddraw({...op,conta:8}).ler(),null);ativo=false;assert.equal((await f.retomar()).situacao,"sessao");ativo=true;
 assert.equal((await f.abandonar()).situacao,"pendente");assert.equal((await f.ler())?.acao,"abandonar");assert.equal((await f.retomar()).situacao,"abandonada");assert.equal(await f.ler(),null);
});

test("aprimoramento: rota exclusiva V3, somente pedido sem saldo ou atributos",async()=>{
 const op={base:"https://example.invalid/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher:async(url:RequestInfo|URL,init?:RequestInit)=>{
  assert.equal(String(url),"https://example.invalid/api/games/wilddraw-progressao-v3/aprimoramentos/operacoes");assert.equal(init?.method,"POST");assert.deepEqual(JSON.parse(String(init?.body)),pedido);
  return new Response(JSON.stringify({nrStatus:200,body:recibo(pedido)}),{status:200});
 }};
 assert.equal((await criarTransporteEconomiaVersoesWilddraw(op).executarAprimoramento(pedido)).gemas,0);
 assert.throws(()=>criarTransporteEconomiaV2Wilddraw(op).executarAprimoramento(pedido));
});