import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaForjaRegionalWilddraw,mesmoPedidoForjaRegionalOficial,type IntencaoForjaRegionalOficialWilddraw,type RepoIntencaoForjaRegionalOficialWilddraw} from "./wilddrawForjaRegionalOficialFila.ts";
import {validarCotacaoForjaRegionalOficial,validarReciboForjaRegionalOficial,type PedidoForjaRegionalOficial} from "./wilddrawForjaRegionalOficialContrato.ts";
import {criarTransporteEconomiaVersoesWilddraw,criarTransporteEconomiaV2Wilddraw,validarPerfilEconomiaV2Wilddraw,validarPerfilEconomiaV3Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW} from "../components/games/jogos/limiar/catalogoForjaRegionalWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
const id="12345678-1234-1234-1234-123456789abc",bioma="jardim",ficha="forjado-jardim",item="forja-regional:"+id;
const receitas=RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(r=>({bioma:r.bioma,ficha:r.produto.id,descoberta:r.bioma===bioma,fragmentos:r.bioma===bioma?2:0,sucata:1,disponivel:r.bioma===bioma}));
const cot={versao:"forja-regional-v1",revisaoCarteira:4,moedas:500,diamantes:20,liberada:true,receitas};
const pedido={idOperacao:id,versao:"forja-regional-v1",bioma,revisaoBase:4} as const;
function recibo(p:PedidoForjaRegionalOficial,abandonada=false){
 const b={operacao:p.idOperacao,versao:p.versao,bioma:p.bioma,revisaoBase:p.revisaoBase,idempotente:false};
 if(abandonada)return {...b,abandonada:true,ficha:null,item:null,local:null,fragmentos:null,sucata:null,revisaoCarteira:null,moedas:null,diamantes:null};
 return {...b,abandonada:false,ficha,item,local:"BOLSA",fragmentos:0,sucata:0,revisaoCarteira:p.revisaoBase+1,moedas:500,diamantes:20};
}
function memoria(){const map=new Map<number,IntencaoForjaRegionalOficialWilddraw>();const repo:RepoIntencaoForjaRegionalOficialWilddraw={
 async ler(c){return map.get(c)??null;},async reservar(i){if(map.has(i.conta))return false;map.set(i.conta,structuredClone(i));return true;},
 async marcarAbandono(i){const r=map.get(i.conta);if(!r||!mesmoPedidoForjaRegionalOficial(r.pedido,i.pedido))return false;map.set(i.conta,{...r,acao:"abandonar"});return true;},
 async limpar(c,p){const r=map.get(c);if(!r||!mesmoPedidoForjaRegionalOficial(r.pedido,p))return false;return map.delete(c);},
 };return repo;}
test("20 receitas unicas, descoberta, custo e recibo estritos",()=>{
 assert.ok(validarCotacaoForjaRegionalOficial(cot));assert.ok(validarReciboForjaRegionalOficial(recibo(pedido),id,pedido));
 const i=receitas.findIndex(r=>r.bioma===bioma);
 for(const patch of [{ficha:"forjado-geada"},{fragmentos:1},{sucata:2},{descoberta:false},{bioma:"inexistente"}]){
  const r=receitas.map((v,j)=>i===j?{...v,...patch}:v);assert.equal(validarCotacaoForjaRegionalOficial({...cot,receitas:r}),undefined);
 }
 assert.equal(validarCotacaoForjaRegionalOficial({...cot,receitas:[...receitas.slice(1),receitas[1]]}),undefined);
 for(const patch of [{ficha:"forjado-geada"},{item:"forja:"+id},{fragmentos:98},{sucata:99},{revisaoCarteira:6},{operacao:crypto.randomUUID()}])assert.equal(validarReciboForjaRegionalOficial({...recibo(pedido),...patch},id,pedido),undefined);
});
test("forja: resposta perdida preserva UUID e recupera recibo sem consumir novamente",async()=>{
 const repo=memoria();let registro:unknown=null,posts=0;
 const api={cotacaoForjaRegional:async()=>cot,reciboForjaRegional:async()=>registro,executarForjaRegional:async(p:PedidoForjaRegionalOficial)=>{posts++;registro=recibo(p);throw Error("resposta perdida");},abandonarForjaRegional:async(p:PedidoForjaRegionalOficial)=>recibo(p,true)};
 const op={conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id},f=criarFilaForjaRegionalWilddraw(op);
 assert.equal((await f.pedir(cot,bioma)).situacao,"pendente");assert.equal((await f.ler())?.pedido.idOperacao,id);
 const r=await criarFilaForjaRegionalWilddraw(op).retomar();assert.equal(r.situacao,"executada");assert.equal(posts,1);assert.equal(await f.ler(),null);
});
test("forja: materiais divergentes preservam intencao, sessao isolada, abandono recuperavel",async()=>{
 const repo=memoria();let ativo=true,registro:unknown=null;
 const api={cotacaoForjaRegional:async()=>cot,reciboForjaRegional:async()=>registro,executarForjaRegional:async(p:PedidoForjaRegionalOficial)=>({...recibo(p),fragmentos:1}),abandonarForjaRegional:async(p:PedidoForjaRegionalOficial)=>{registro=recibo(p,true);throw Error("perda");}};
 const op={conta:7,repo,api,sessaoAtiva:()=>ativo,novoId:()=>id},f=criarFilaForjaRegionalWilddraw(op);
 assert.equal((await f.pedir(cot,bioma)).situacao,"conflito");
 assert.equal(await criarFilaForjaRegionalWilddraw({...op,conta:8}).ler(),null);ativo=false;assert.equal((await f.retomar()).situacao,"sessao");ativo=true;
 assert.equal((await f.abandonar()).situacao,"pendente");assert.equal((await f.ler())?.acao,"abandonar");assert.equal((await f.retomar()).situacao,"abandonada");assert.equal(await f.ler(),null);
});
test("forja: perfil V3 admite posse regional canonica, V2 e item adulterado recusados",()=>{
 const itens=EQUIPAMENTOS_INICIAIS.map(f=>({id:"inicio:"+f.id,ficha:f.id,origem:"INICIO",local:"BOLSA"}));
 const regional={id:item,ficha,origem:"FORJA",local:"BOLSA"};
 const p={iniciada:true,raiz:99,capituloLiberado:2,xpJornada:6,revisaoCarteira:5,moedas:500,diamantes:20,capitulos:[{numero:1,bioma:"jardim",concluido:true},{numero:2,bioma:"bosque-invertido",concluido:false}],itens:[...itens,regional],equipados:{...Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,"inicio:"+f.id])),amuleto:item}};
 assert.ok(validarPerfilEconomiaV3Wilddraw(p));assert.equal(validarPerfilEconomiaV2Wilddraw(p),undefined);
 for(const patch of [{ficha:"forjado-inexistente"},{local:"PENDENTE"},{id:"forja:"+id},{origem:"COMPRA"}])assert.equal(validarPerfilEconomiaV3Wilddraw({...p,itens:[...itens,{...regional,...patch}]}),undefined);
});
test("forja: rota exclusiva V3 e nao manda materiais ou saldo",async()=>{
 const repo=memoria();let posts=0;
 const api={cotacaoForjaRegional:async()=>cot,reciboForjaRegional:async()=>null,executarForjaRegional:async(p:PedidoForjaRegionalOficial)=>{posts++;return recibo(p);},abandonarForjaRegional:async(p:PedidoForjaRegionalOficial)=>recibo(p,true)};
 const f=criarFilaForjaRegionalWilddraw({conta:7,repo,api,sessaoAtiva:()=>true,novoId:()=>id});
 assert.equal((await f.pedir(cot,"geada")).situacao,"conflito");
 assert.equal((await f.pedir({...cot,liberada:false,receitas:receitas.map(r=>({...r,disponivel:false}))},bioma)).situacao,"conflito");assert.equal(posts,0);
 const op={base:"https://example.invalid/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher:async(url:RequestInfo|URL,init?:RequestInit)=>{
  assert.equal(String(url),"https://example.invalid/api/games/wilddraw-progressao-v3/forja-regional/operacoes");assert.equal(init?.method,"POST");assert.deepEqual(JSON.parse(String(init?.body)),pedido);
  return new Response(JSON.stringify({nrStatus:200,body:recibo(pedido)}),{status:200});
 }};
 assert.equal((await criarTransporteEconomiaVersoesWilddraw(op).executarForjaRegional(pedido)).item,item);
 assert.throws(()=>criarTransporteEconomiaV2Wilddraw(op).executarForjaRegional(pedido));
});
