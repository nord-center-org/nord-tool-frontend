import {test} from "node:test";
import assert from "node:assert/strict";
import {cotarWilddraw,baseCotacaoWilddraw,cotacaoHistoricaValidaWilddraw} from "./cotacoesWilddraw.ts";
import {consultarLojaWilddraw,executarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {consultarBazarCristalinoWilddraw,executarCompraCristalinaWilddraw} from "./bazarCristalinoWilddraw.ts";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {consultarFamiliaresPermanentesWilddraw,executarCompraFamiliarPermanenteWilddraw} from "./familiaresPermanentesWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {lerLedgerLojaWilddraw,chaveLojaWilddraw,reciboLojaValido} from "./ledgerLojaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {registrarRecompensaCapituloWilddraw,lerInventarioWilddraw} from "./dadosInventarioWilddraw.ts";
import {TICKS_CHEFE} from "../../../../utils/games/combateWilddraw.ts";
const conta=1,id=(n:number)=>n.toString(16).padStart(32,"0"),agora=new Date("2026-12-24T02:58:00Z");
function fixture(moedas=1000,diamantes=40){
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem(k:string,v:string){dados.set(k,v);},removeItem(k:string){dados.delete(k);},key:(i:number)=>[...dados.keys()][i]??null,get length(){return dados.size;}};
 let fila:Promise<unknown>=Promise.resolve();const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(conta));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas,diamantes}));
 let instante=agora;const amb={storage,lock,agora:()=>instante};
 const reputacao=(marcas:number)=>{storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:jardim","1");for(const m of FICHAS_BESTIARIO.jardim.slice(0,marcas))storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:jardim:"+m.id,"1");};
 const saldo=()=>{const s=saldoDisponivelAposReforcosWilddraw(1,storage);assert.ok(s.ok);return s.saldo;};
 return {dados,storage,amb,lock,reputacao,saldo,data:(d:Date)=>{instante=d;}};
}
test("base fixa por raridade, faixa reputação, promoção rotativa determinística e cap efetivo",()=>{
 const f=fixture();
 assert.equal(baseCotacaoWilddraw("arco-freixo","moedas")?.valor,90);assert.equal(baseCotacaoWilddraw("capuz-linho","moedas")?.valor,55);
 assert.equal(baseCotacaoWilddraw("manto-espinheiro","moedas")?.valor,185);assert.equal(baseCotacaoWilddraw("amuleto-orvalho-cristalino","diamantes")?.valor,8);
 assert.equal(baseCotacaoWilddraw("arco-raiz-antiga","moedas"),undefined);assert.equal(baseCotacaoWilddraw("capuz-linho","diamantes"),undefined);
 assert.equal(cotarWilddraw(1,"arco-freixo","moedas",agora,f.storage)?.tier,0);
 for(const [marcas,tier] of [[3,1],[6,2],[9,3]] as const){f.reputacao(marcas);assert.equal(cotarWilddraw(1,"arco-freixo","moedas",agora,f.storage)?.tier,tier);}
 assert.equal(cotarWilddraw(1,"fragmento:geada","moedas",agora,f.storage)?.tier,0);assert.equal(cotarWilddraw(1,"fragmento:jardim","moedas",agora,f.storage)?.tier,3);
 const promos=new Set<string>();for(let n=0;n<10;n++){
  const date=new Date(agora.getTime()+n*86400000),loja=consultarLojaWilddraw(1,date,f.storage),diarias=loja.todos.filter(o=>o.cotacao?.especial);
  assert.equal(diarias.length,1);const q=diarias[0].cotacao!;assert.equal(q.percentual,25);assert.ok(q.final>=q.base*.75);promos.add(q.produto);
  const raros=consultarBazarCristalinoWilddraw(1,date,f.storage);for(const o of raros.ofertas){const q=o.cotacao!;assert.ok(q.final>=q.base*.75&&q.final>=1);}
 }
 assert.ok(promos.size>5);
});
test("cotação alterada por reputação ou dia é recusada, retry gravado funciona após virada",async()=>{
 const f=fixture(),dia=periodoLojaWilddraw(agora);f.reputacao(3);const q=consultarLojaWilddraw(1,agora,f.storage).todos.find(o=>o.oferta.id==="arco-freixo")!.cotacao!;
 f.reputacao(9);const p={operacaoId:id(1),tipo:"compra" as const,produto:q.produto,dia,cotacao:q};const antigo=await executarLojaWilddraw(1,p,f.amb);
 assert.ok(!antigo.ok&&antigo.status==="conflito");assert.equal(f.saldo().moedas,1000);
 const atual=consultarLojaWilddraw(1,agora,f.storage).todos.find(o=>o.oferta.id==="arco-freixo")!.cotacao!;
 const adulterado=await executarLojaWilddraw(1,{...p,cotacao:{...atual,final:1}},f.amb);assert.ok(!adulterado.ok&&adulterado.status==="conflito");
 const comprou=await executarLojaWilddraw(1,{...p,cotacao:atual},f.amb);assert.ok(comprou.ok);assert.equal(comprou.recibo.moedas,atual.final);assert.deepEqual(comprou.recibo.cotacao,atual);
 f.data(new Date("2026-12-24T03:01:00Z"));assert.ok((await executarLojaWilddraw(1,{...p,cotacao:atual},f.amb)).ok);
 assert.equal((await executarLojaWilddraw(1,{...p,operacaoId:id(2),cotacao:atual},f.amb)).ok,false);assert.equal(f.saldo().moedas,1000-atual.final);
 assert.ok(lerLedgerLojaWilddraw(1,f.storage).ok);
 const raw=JSON.parse(f.storage.getItem(chaveLojaWilddraw(1))!);raw.operacoes[0].cotacao.percentual=99;f.storage.setItem(chaveLojaWilddraw(1),JSON.stringify(raw));assert.equal(lerLedgerLojaWilddraw(1,f.storage).ok,false);
});
test("evento oficial prevê desconto real, não aceita edição inventada; cristal tem cotação na moeda certa",async()=>{
 const f=fixture(),dia=periodoLojaWilddraw(agora);f.reputacao(9);
 const o=consultarLojaWilddraw(1,agora,f.storage).eventos[0],q=o.cotacao!;assert.equal(q.percentual,25);assert.equal(q.especial,o.edicao);assert.equal(q.final,23);
 const p={operacaoId:id(1),tipo:"compra" as const,produto:o.produto,dia,evento:o.edicao,cotacao:q};
 assert.equal((await executarLojaWilddraw(1,{...p,evento:"inventado"},f.amb)).ok,false);
 assert.ok((await executarLojaWilddraw(1,p,f.amb)).ok);assert.equal(f.saldo().moedas,977);
 const raros=consultarBazarCristalinoWilddraw(1,agora,f.storage),item=raros.ofertas.find(x=>x.produto.id==="amuleto-orvalho-cristalino")!,c=item.cotacao!;
 assert.equal(c.moeda,"diamantes");assert.ok(c.final<c.base);
 const compra=await executarCompraCristalinaWilddraw(1,{operacaoId:id(2),produto:item.produto.id,dia,cotacao:c},f.amb);assert.ok(compra.ok);assert.equal(compra.recibo.diamantes,c.final);
 assert.equal(f.saldo().diamantes,40-c.final);
 assert.ok((await executarCompraCristalinaWilddraw(1,{operacaoId:id(2),produto:item.produto.id,dia,cotacao:c},f.amb)).ok);
});
test("oficina e familiars aplicam cotação de região ao débito real e estoque/idempotência continuam",async()=>{
 const f=fixture();f.reputacao(9);const material="fragmento:jardim" as const,o=consultarForjaRegionalWilddraw(1,f.storage,agora).recursos.find(x=>x.material===material)!;
 const p={operacaoId:id(1),tipo:"comprar-material" as const,material,cotacao:o.cotacao};
 assert.equal((await executarForjaRegionalWilddraw(1,{...p,cotacao:{...o.cotacao!,final:1}},{...f.amb,agora})).ok,false);
 assert.ok((await executarForjaRegionalWilddraw(1,p,{...f.amb,agora})).ok);
 assert.ok((await executarForjaRegionalWilddraw(1,{...p,operacaoId:id(2),moeda:"diamantes",cotacao:o.cotacaoDiamantes},{...f.amb,agora})).ok);
 const sal=f.saldo();assert.equal(sal.moedas,1000-o.preco);assert.equal(sal.diamantes,40-o.precoDiamantes);
 const prova={conta,partida:"a".repeat(32),capitulo:1,vaga:0,bioma:"jardim",tempo:TICKS_CHEFE,passo:TICKS_CHEFE} as const;
 assert.equal(await registrarRecompensaCapituloWilddraw(1,prova,f.storage,f.lock),"recebido");
 const famili=consultarFamiliaresPermanentesWilddraw(1,f.storage,agora).familiares[0],c=famili.cotacao!;
 assert.equal(c.tier,3);assert.ok(c.final<c.base);
 const r=await executarCompraFamiliarPermanenteWilddraw(1,{operacaoId:id(3),produtoId:famili.familiar.id,cotacao:c},{...f.amb,agora});assert.ok(r.ok);
 assert.equal(f.saldo().moedas,sal.moedas-c.final);assert.ok(lerInventarioWilddraw(1,f.storage).itens.some(i=>i.ficha===famili.familiar.id));
});
test("recibo legado sem cotação permanece no preço original, compra atual sempre grava cotação e falha de retorno recupera",async()=>{
 const f=fixture(),dia=periodoLojaWilddraw(agora),r={id:id(1),tipo:"compra" as const,produto:"arco-freixo",dia,moedas:90};
 assert.ok(reciboLojaValido(r));f.storage.setItem(chaveLojaWilddraw(1),JSON.stringify({v:1,operacoes:[r]}));
 f.reputacao(9);const q=consultarLojaWilddraw(1,agora,f.storage).todos.find(o=>o.oferta.id===r.produto)!.cotacao!;
 const dup=await executarLojaWilddraw(1,{operacaoId:r.id,tipo:r.tipo,produto:r.produto,dia,cotacao:q},f.amb);assert.ok(dup.ok&&dup.status==="duplicado");assert.equal(f.saldo().moedas,910);
 let fase:"antes"|"depois"|null="antes";
 const storage={...f.storage,setItem(k:string,v:string){if(k===chaveLojaWilddraw(1)&&fase==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveLojaWilddraw(1)&&fase==="depois")throw Error("retorno");}};
 const p={operacaoId:id(2),tipo:r.tipo,produto:r.produto,dia};
 assert.equal((await executarLojaWilddraw(1,p,{...f.amb,storage})).ok,false);assert.equal(f.saldo().moedas,910);
 fase="depois";const novo=await executarLojaWilddraw(1,p,{...f.amb,storage});assert.ok(novo.ok&&novo.recibo.cotacao);fase=null;
 assert.ok((await executarLojaWilddraw(1,p,f.amb)).ok);assert.equal(f.saldo().moedas,910-q.final);
 assert.ok(cotacaoHistoricaValidaWilddraw(novo.recibo.cotacao,1,r.produto,"moedas",dia));assert.equal(cotacaoHistoricaValidaWilddraw(novo.recibo.cotacao,2,r.produto,"moedas",dia),false);
});
