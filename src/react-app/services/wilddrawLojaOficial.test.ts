import {TODAS_OFERTAS_LOJA_WILDDRAW,ofertaAtivaLojaWilddraw} from "../components/games/jogos/limiar/catalogoLojaWilddraw.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaLojaOficialWilddraw,mesmoPedidoLojaOficial,type RepoIntencaoLojaOficialWilddraw,type IntencaoLojaOficialWilddraw} from "./wilddrawLojaOficialFila.ts";
import {PRECOS_LOJA_OFICIAL_WILDDRAW,VERSAO_LOJA_OFICIAL_WILDDRAW,validarCotacaoLojaOficial,validarPedidoLojaOficial,validarReciboLojaOficial,type CotacaoLojaOficialWilddraw,type PedidoLojaOficialWilddraw,type ReciboLojaOficialWilddraw,type ProdutoLojaBaseOficialWilddraw, type ProdutoMercadorOficialWilddraw, type CotacaoMercadorOficialWilddraw, MERCADORES_OFICIAIS_WILDDRAW,VERSAO_MERCADORES_OFICIAIS_WILDDRAW,validarCotacaoMercadorOficial,mercadorOficialAtivo,precoMercadorOficial,produtoMercadorOficial} from "./wilddrawLojaOficialContrato.ts";
import {baseCotacaoWilddraw} from "../components/games/jogos/limiar/cotacoesWilddraw.ts";
import {criarTransporteEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
const id=(n:number)=>"00000000-0000-4000-8000-"+n.toString().padStart(12,"0");
const cot:CotacaoLojaOficialWilddraw={versao:VERSAO_LOJA_OFICIAL_WILDDRAW,dia:"2026-12-28",revisaoCarteira:0,moedas:500,diamantes:7,liberada:true,espaco:true,ofertas:Object.entries(PRECOS_LOJA_OFICIAL_WILDDRAW).map(([produto,preco])=>({produto:produto as ProdutoLojaBaseOficialWilddraw,preco,restante:3}))};
class Repo implements RepoIntencaoLojaOficialWilddraw{
 dados=new Map<number,IntencaoLojaOficialWilddraw>();falhar=false;
 async ler(c:number){return structuredClone(this.dados.get(c)??null);}
 async reservar(i:IntencaoLojaOficialWilddraw){if(this.falhar||this.dados.has(i.conta))return false;this.dados.set(i.conta,structuredClone(i));return true;}
 async marcarAbandono(i:IntencaoLojaOficialWilddraw){const r=this.dados.get(i.conta);if(!r||!mesmoPedidoLojaOficial(r.pedido,i.pedido))return false;this.dados.set(i.conta,{...r,acao:"abandonar"});return true;}
 async limpar(c:number,p:PedidoLojaOficialWilddraw){const r=this.dados.get(c);if(!r||!mesmoPedidoLojaOficial(r.pedido,p))return false;this.dados.delete(c);return true;}
}
function ambiente(){const repo=new Repo(),recibos=new Map<string,ReciboLojaOficialWilddraw>(),cancelados=new Set<string>();let n=0,moedas=500,rev=0,conta=7,perder:"antes"|"depois"|null=null,perderAbandono=false;const posts:string[]=[];
 const api={cotacaoLoja:async()=>({...cot,moedas,revisaoCarteira:rev}),reciboLoja:async(i:string)=>recibos.get(i)??null,comprarLoja:async(p:PedidoLojaOficialWilddraw)=>{
  posts.push(p.idOperacao);assert.ok(validarPedidoLojaOficial(p));if(perder==="antes"){perder=null;throw Error("lost before");}if(cancelados.has(p.idOperacao))throw Error("fenced");const anterior=recibos.get(p.idOperacao);if(anterior)return {...anterior,idempotente:true};if(p.revisaoBase!==rev)throw Error("CAS");
  const preco=produtoMercadorOficial(p.produto)?176:PRECOS_LOJA_OFICIAL_WILDDRAW[p.produto];moedas-=preco;const r:ReciboLojaOficialWilddraw={operacao:p.idOperacao,versao:p.versao,dia:p.dia,produto:p.produto,item:"compra:"+p.idOperacao,local:"BOLSA",preco,revisaoBase:p.revisaoBase,revisaoCarteira:++rev,moedas,diamantes:7,restante:produtoMercadorOficial(p.produto)?0:2,idempotente:false};recibos.set(p.idOperacao,r);if(perder==="depois"){perder=null;throw Error("lost after");}return r;
 },abandonarLoja:async(p:PedidoLojaOficialWilddraw)=>{const r=recibos.get(p.idOperacao)??null;if(!r)cancelados.add(p.idOperacao);if(perderAbandono){perderAbandono=false;throw Error("lost abandonment");}return {operacao:p.idOperacao,versao:p.versao,dia:p.dia,produto:p.produto,revisaoBase:p.revisaoBase,recibo:r};}};
 return {repo,api,posts,recibos,cancelados,nova:(c=7)=>criarFilaLojaOficialWilddraw({conta:c,repo,api,sessaoAtiva:()=>conta===c,novoId:()=>id(++n)}),moedas:()=>moedas,perder:(m:"antes"|"depois")=>{perder=m;},perderAbandono:()=>{perderAbandono=true;},trocar:()=>{conta=8;}};
}
test("catalogo oficial base coincide com sete precos existentes, sem campos autoritativos no pedido",()=>{
 for(const o of cot.ofertas)assert.equal(baseCotacaoWilddraw(o.produto,"moedas")?.valor,o.preco);
 assert.deepEqual(validarCotacaoLojaOficial(cot),cot);assert.equal(validarCotacaoLojaOficial({...cot,ofertas:cot.ofertas.map((o,i)=>i===0?{...o,preco:1}:o)}),undefined);assert.equal(validarCotacaoLojaOficial({...cot,ofertas:[...cot.ofertas.slice(1),cot.ofertas[1]]}),undefined);
 const p={idOperacao:id(1),versao:cot.versao,dia:cot.dia,produto:"arco-freixo",revisaoBase:0};assert.ok(validarPedidoLojaOficial(p));assert.equal(validarPedidoLojaOficial({...p,preco:1}),false);assert.equal(validarPedidoLojaOficial({...p,dia:"2026-02-30"}),false);
});
test("perda de resposta apos debito recupera recibo exato no reload e nao compra duas vezes",async()=>{
 const e=ambiente();e.perder("depois");assert.equal((await e.nova().comprar(cot,"arco-freixo")).situacao,"pendente");const i=await e.nova().ler();assert.ok(i);assert.equal(e.moedas(),410);assert.equal((await e.nova().comprar(cot,"capuz-linho")).situacao,"pendente");
 const r=await e.nova().retomar();assert.equal(r.situacao,"comprada");assert.deepEqual(e.posts,[i.pedido.idOperacao]);assert.equal(e.moedas(),410);assert.equal(await e.nova().ler(),null);
});
test("pedido nao recebido repete exatamente o UUID; falha IDB nao envia POST",async()=>{
 const e=ambiente();e.repo.falhar=true;assert.equal((await e.nova().comprar(cot,"arco-freixo")).situacao,"falha_local");assert.equal(e.posts.length,0);e.repo.falhar=false;e.perder("antes");await e.nova().comprar(cot,"arco-freixo");const i=await e.nova().ler();assert.ok(i);
 assert.equal((await e.nova().retomar()).situacao,"comprada");assert.deepEqual(e.posts,[i.pedido.idOperacao,i.pedido.idOperacao]);assert.equal(e.moedas(),410);
});
test("abandono perdido persiste a decisao, nao reenvia compra, e servidor cerca POST atrasado",async()=>{
 const e=ambiente();e.perder("antes");await e.nova().comprar(cot,"arco-freixo");const i=await e.nova().ler();assert.ok(i);e.perderAbandono();assert.equal((await e.nova().abandonar()).situacao,"pendente");assert.equal((await e.nova().ler())?.acao,"abandonar");assert.ok(e.cancelados.has(i.pedido.idOperacao));
 assert.equal((await e.nova().retomar()).situacao,"abandonada");assert.equal(await e.nova().ler(),null);assert.equal(e.moedas(),500);await assert.rejects(e.api.comprarLoja(i.pedido));assert.equal(e.moedas(),500);
});
test("cancelar depois do debito informa compra, conta diferente nao recebe nem apaga pedido",async()=>{
 const e=ambiente();e.perder("depois");await e.nova().comprar(cot,"arco-freixo");const i=await e.nova().ler();assert.ok(i);e.trocar();assert.equal((await e.nova().retomar()).situacao,"sessao");assert.equal(await e.nova(8).ler(),null);assert.deepEqual(await e.nova().ler(),i);
 const b=criarFilaLojaOficialWilddraw({conta:7,repo:e.repo,api:e.api,sessaoAtiva:()=>true});assert.equal((await b.abandonar()).situacao,"comprada");assert.equal(e.cancelados.size,0);assert.equal(e.moedas(),410);
});
test("resposta de outra operacao ou preco modificado nunca confirma nem remove a intencao",async()=>{
 const e=ambiente();e.perder("depois");await e.nova().comprar(cot,"arco-freixo");const i=await e.nova().ler();assert.ok(i);const r=e.recibos.get(i.pedido.idOperacao)!;assert.equal(validarReciboLojaOficial({...r,preco:1},r.operacao,i.pedido),undefined);
 const ruim={...e.api,reciboLoja:async()=>({...r,produto:"capuz-linho" as const})};const b=criarFilaLojaOficialWilddraw({conta:7,repo:e.repo,api:ruim,sessaoAtiva:()=>true});assert.equal((await b.retomar()).situacao,"conflito");assert.deepEqual(await b.ler(),i);
});
test("transporte de loja apenas consulta/compra/abandona com contrato privado e sessao cercada",async()=>{
 const e=ambiente(),p:PedidoLojaOficialWilddraw={idOperacao:id(11),versao:cot.versao,dia:cot.dia,produto:"arco-freixo",revisaoBase:0};const r=await e.api.comprarLoja(p);const chamadas:{url:string;body:unknown;method:string}[]=[];let conta=7;
 const t=criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta,token:"qa"}),fetcher:async(u,init)=>{const url=String(u);chamadas.push({url,body:init?.body?JSON.parse(String(init.body)):null,method:init?.method??"GET"});assert.equal(init?.cache,"no-store");return new Response(JSON.stringify({nrStatus:200,body:url.endsWith("cotacao")?cot:url.endsWith("abandonos")?{operacao:p.idOperacao,versao:p.versao,dia:p.dia,produto:p.produto,revisaoBase:p.revisaoBase,recibo:r}:r}),{status:200});}});
 assert.deepEqual(await t.cotacaoLoja(),cot);assert.deepEqual(await t.comprarLoja(p),r);assert.deepEqual(await t.reciboLoja(p.idOperacao),r);assert.equal((await t.abandonarLoja(p)).recibo?.operacao,p.idOperacao);assert.deepEqual(chamadas[1].body,p);assert.deepEqual(chamadas[3].body,p);assert.equal(chamadas[2].method,"GET");assert.equal(chamadas[2].body,null);assert.throws(()=>t.comprarLoja({...p,preco:1} as PedidoLojaOficialWilddraw));conta=8;await assert.rejects(t.cotacaoLoja());assert.equal(chamadas.length,4);
});
function cotMercador():CotacaoMercadorOficialWilddraw{
 let data=new Date("2026-12-28T00:00:00Z");while(!mercadorOficialAtivo("manto-espinheiro",data.toISOString().slice(0,10)))data=new Date(data.getTime()+86400000);
 const dia=data.toISOString().slice(0,10);return {versao:VERSAO_MERCADORES_OFICIAIS_WILDDRAW,dia,revisaoCarteira:0,moedas:500,diamantes:7,liberada:true,espaco:true,ofertas:Object.entries(MERCADORES_OFICIAIS_WILDDRAW).map(([produto,bioma])=>{const p=produto as ProdutoMercadorOficialWilddraw,tier=p==="manto-espinheiro"?1:0;return {produto:p,bioma,preco:precoMercadorOficial(tier),restante:1,tier,liberada:tier>0,ativa:mercadorOficialAtivo(p,dia)};})};
}
test("mercadores oficiais reproduzem 20 ofertas regionais, rotacao e descontos congelados",()=>{
 const locais=TODAS_OFERTAS_LOJA_WILDDRAW.filter(o=>"bioma" in o);assert.equal(locais.length,20);
 assert.deepEqual(Object.entries(MERCADORES_OFICIAIS_WILDDRAW),locais.map(o=>[o.id,"bioma" in o?o.bioma:null]));
 for(const o of locais)for(let n=0;n<12;n++){const dia=new Date(Date.UTC(2026,11,20+n)).toISOString().slice(0,10);assert.equal(mercadorOficialAtivo(o.id as ProdutoMercadorOficialWilddraw,dia),ofertaAtivaLojaWilddraw(o,dia),o.id+" "+dia);}
 const c=cotMercador();assert.deepEqual(validarCotacaoMercadorOficial(c),c);assert.equal(validarCotacaoMercadorOficial({...c,ofertas:c.ofertas.map((o,i)=>i===0?{...o,preco:1}:o)}),undefined);
 assert.equal(validarCotacaoMercadorOficial({...c,ofertas:c.ofertas.map((o,i)=>i===0?{...o,ativa:!o.ativa}:o)}),undefined);
});
test("mercador oficial: fila compartilha a reserva com loja base e recupera recibo historico",async()=>{
 const e=ambiente(),c=cotMercador();const f=e.nova();
 assert.equal((await f.comprar(c,"luvas-cristal")).situacao,"conflito");
 e.perder("depois");assert.equal((await f.comprar(c,"manto-espinheiro")).situacao,"pendente");const i=await f.ler();assert.ok(i);assert.equal(i.pedido.versao,VERSAO_MERCADORES_OFICIAIS_WILDDRAW);
 assert.equal((await e.nova().comprar(cot,"arco-freixo")).situacao,"pendente");assert.equal(e.moedas(),324);
 assert.equal((await e.nova().retomar()).situacao,"comprada");assert.equal(e.posts.length,1);
 const r=e.recibos.get(i.pedido.idOperacao)!;assert.ok(validarReciboLojaOficial(r,r.operacao,i.pedido));
 assert.equal(validarReciboLojaOficial({...r,preco:185},r.operacao,i.pedido),undefined);assert.equal(validarReciboLojaOficial({...r,restante:1},r.operacao,i.pedido),undefined);
 assert.equal(validarPedidoLojaOficial({...i.pedido,produto:"arco-raiz-antiga"}),false);assert.equal(validarPedidoLojaOficial({...i.pedido,versao:VERSAO_LOJA_OFICIAL_WILDDRAW}),false);
});
test("cotacao regional usa endpoint oficial sem cache nem campos autoritativos do cliente",async()=>{
 const c=cotMercador(),chamadas:string[]=[];let conta=7;
 const t=criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta,token:"qa"}),fetcher:async(u,init)=>{chamadas.push(String(u));assert.equal(init?.cache,"no-store");assert.equal(init?.method,"GET");assert.equal(init?.body,undefined);return new Response(JSON.stringify({nrStatus:200,body:c}),{status:200});}});
 assert.deepEqual(await t.cotacaoMercadores(),c);assert.ok(chamadas[0].endsWith("/loja/regionais/cotacao"));conta=8;await assert.rejects(t.cotacaoMercadores());assert.equal(chamadas.length,1);
});
test("mercador oficial: preço esperado persistido nunca é enviado como autoridade nem aceita recibo divergente",async()=>{
 const e=ambiente(),c=cotMercador();e.perder("depois");const f=e.nova();await f.comprar(c,"manto-espinheiro");const i=await f.ler();assert.ok(i&&i.v===2);assert.equal(i.precoEsperado,176);assert.equal(Object.keys(i.pedido).length,5);
 const r=e.recibos.get(i.pedido.idOperacao)!;const ruim={...e.api,reciboLoja:async()=>({...r,preco:167})};const b=criarFilaLojaOficialWilddraw({conta:7,repo:e.repo,api:ruim,sessaoAtiva:()=>true});assert.equal((await b.retomar()).situacao,"conflito");assert.deepEqual(await b.ler(),i);
 assert.equal((await e.nova().retomar()).situacao,"comprada");
});
