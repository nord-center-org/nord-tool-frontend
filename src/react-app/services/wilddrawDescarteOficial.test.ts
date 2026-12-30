import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaDescarteWilddraw,mesmoPedidoDescarteOficial,type IntencaoDescarteOficialWilddraw,type RepoIntencaoDescarteOficialWilddraw} from "./wilddrawDescarteOficialFila.ts";
import {validarCotacaoDescarteWilddraw,validarReciboDescarteWilddraw,type PedidoDescarteWilddraw} from "./wilddrawDescarteOficialContrato.ts";
import {criarTransporteEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
const id="12345678-1234-1234-1234-123456789abc",item="compra:00000000-0000-0000-0000-000000000001";
const oferta={item,ficha:"manto-viajante",local:"BOLSA",favorito:false,protegida:false,credito:28,material:"sucata-comum",quantidade:2};
const cot={versao:"descarte-v1",revisaoCarteira:3,moedas:100,diamantes:7,liberada:true,itens:[oferta],materiais:{"sucata-comum":2}};
const venda={acao:"VENDER",item} as const,desmontagem={acao:"DESMONTAR",item} as const;
function recibo(p:PedidoDescarteWilddraw,abandonada=false){
 const base={operacao:p.idOperacao,versao:p.versao,acao:p.acao,item:p.item,revisaoBase:p.revisaoBase,idempotente:false};
 if(abandonada)return {...base,abandonada:true,ficha:null,revisaoCarteira:null,moedas:null,diamantes:null,credito:null,material:null,quantidade:null};
 return {...base,abandonada:false,ficha:"manto-viajante",revisaoCarteira:p.revisaoBase+1,moedas:p.acao==="VENDER"?128:100,diamantes:7,credito:p.acao==="VENDER"?28:0,material:p.acao==="VENDER"?null:"sucata-comum",quantidade:p.acao==="VENDER"?null:3};
}
function memoria(){const m=new Map<number,IntencaoDescarteOficialWilddraw>();const repo:RepoIntencaoDescarteOficialWilddraw={
 async ler(c){return m.get(c)??null;},async reservar(i){if(m.has(i.conta))return false;m.set(i.conta,structuredClone(i));return true;},
 async marcarAbandono(i){const r=m.get(i.conta);if(!r||!mesmoPedidoDescarteOficial(r.pedido,i.pedido))return false;m.set(i.conta,{...r,acao:"abandonar"});return true;},
 async limpar(c,p){const r=m.get(c);if(!r||!mesmoPedidoDescarteOficial(r.pedido,p))return false;return m.delete(c);},
 };return {repo,m};}
test("descarte: cotacao e materiais fechados, nao aceita inicial, chefe, favorito ou preco adulterado",()=>{
 assert.ok(validarCotacaoDescarteWilddraw(cot));
 for(const patch of [{item:"inicio:manto-viajante"},{ficha:"arco-raiz-antiga"},{favorito:true},{credito:999},{quantidade:3},{material:"fio-linho"},{local:"PENDENTE"}])assert.equal(validarCotacaoDescarteWilddraw({...cot,itens:[{...oferta,...patch}]}),undefined);
 assert.equal(validarCotacaoDescarteWilddraw({...cot,itens:[oferta,oferta]}),undefined);
 assert.equal(validarCotacaoDescarteWilddraw({...cot,materiais:{fantasma:1}}),undefined);
});
test("descarte: resposta perdida e reload recuperam a mesma venda",async()=>{
 const {repo}=memoria();let registro:unknown=null,posts=0;
 const api={cotacaoDescarte:async()=>cot,reciboDescarte:async()=>registro,executarDescarte:async(p:PedidoDescarteWilddraw)=>{posts++;registro=recibo(p);throw Error("resposta perdida");},abandonarDescarte:async(p:PedidoDescarteWilddraw)=>recibo(p,true)};
 const f=criarFilaDescarteWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir(cot,venda)).situacao,"pendente");assert.equal((await f.ler())?.pedido.idOperacao,id);
 const f2=criarFilaDescarteWilddraw({conta:7,repo,api,sessaoAtiva:()=>true});
 const r=await f2.retomar();assert.equal(r.situacao,"executada");if(r.situacao==="executada")assert.equal(r.recibo.moedas,128);
 assert.equal(posts,1);assert.equal(await f.ler(),null);
});
test("descarte: diferente quantidade ou saldo preserva o pedido, isolamento e abandono terminal",async()=>{
 const {repo}=memoria();let registro:unknown=null,abandono=0,ativo=true;
 const api={cotacaoDescarte:async()=>cot,reciboDescarte:async()=>registro,executarDescarte:async(p:PedidoDescarteWilddraw)=>({...recibo(p),quantidade:4}),abandonarDescarte:async(p:PedidoDescarteWilddraw)=>{abandono++;registro=recibo(p,true);throw Error("resposta perdida");}};
 const f=criarFilaDescarteWilddraw({conta:7,repo,api,sessaoAtiva:()=>ativo,novoId:()=>id});
 assert.equal((await f.pedir(cot,desmontagem)).situacao,"conflito");assert.ok(await f.ler());
 const outro=criarFilaDescarteWilddraw({conta:8,repo,api,sessaoAtiva:()=>true});assert.equal(await outro.ler(),null);
 ativo=false;assert.equal((await f.retomar()).situacao,"sessao");ativo=true;
 assert.equal((await f.abandonar()).situacao,"pendente");assert.equal((await f.ler())?.acao,"abandonar");assert.equal((await f.retomar()).situacao,"abandonada");assert.equal(abandono,1);assert.equal(await f.ler(),null);
});
test("descarte: limite de material e protecao impedem POST, venda valida continua",async()=>{
 const {repo}=memoria();let posts=0;
 const api={cotacaoDescarte:async()=>cot,reciboDescarte:async()=>null,executarDescarte:async(p:PedidoDescarteWilddraw)=>{posts++;return recibo(p);},abandonarDescarte:async(p:PedidoDescarteWilddraw)=>recibo(p,true)};
 const f=criarFilaDescarteWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 const protegido={...cot,itens:[{...oferta,favorito:true,protegida:true,credito:0,material:null,quantidade:0}]};
 assert.equal((await f.pedir(protegido,venda)).situacao,"conflito");
 const cheio={...cot,itens:[{...oferta,quantidade:99}],materiais:{"sucata-comum":99}};
 assert.equal((await f.pedir(cheio,desmontagem)).situacao,"conflito");
 assert.equal((await f.pedir(cheio,venda)).situacao,"executada");assert.equal(posts,1);
});
test("descarte: transporte envia identificadores e revisao apenas; rejeita recibo adulterado",async()=>{
 const p={idOperacao:id,versao:"descarte-v1",revisaoBase:3,...venda} as const;let body:unknown,path="";
 const fetcher=async(url:RequestInfo|URL,init?:RequestInit)=>{path=String(url);body=JSON.parse(String(init?.body));return new Response(JSON.stringify({nrStatus:200,body:recibo(p)}),{status:200,headers:{"Content-Type":"application/json"}});};
 const api=criarTransporteEconomiaV2Wilddraw({base:"https://qa.invalid/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher});
 assert.equal((await api.executarDescarte(p)).credito,28);assert.equal(path,"https://qa.invalid/api/games/wilddraw-progressao/descarte/operacoes");assert.deepEqual(body,p);
 assert.equal(validarReciboDescarteWilddraw({...recibo(p),credito:1000},id,p),undefined);
});
