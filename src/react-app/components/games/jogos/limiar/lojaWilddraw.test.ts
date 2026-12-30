import {EQUIPAMENTOS_LOOT_BIOMAS} from "./catalogoLootBiomasWilddraw.ts";
import {FICHAS_BESTIARIO,type BiomaBestiario} from "./catalogosBestiario.ts";
import {mercadoresWilddraw} from "./mercadoresWilddraw.ts";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {executarLojaWilddraw,consultarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {chaveLojaWilddraw,lerLedgerLojaWilddraw,interpretarLedgerLojaWilddraw,reciboLojaValido,type ReciboLojaWilddraw} from "./ledgerLojaWilddraw.ts";
import {periodoLojaWilddraw,ofertaAtivaLojaWilddraw,ofertasEventoLojaWilddraw,OFERTAS_LOJA_WILDDRAW,OFERTAS_REGIONAIS_NOVAS_WILDDRAW,TODAS_OFERTAS_LOJA_WILDDRAW,ofertaLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {chaveInventarioWilddraw,lerInventarioWilddraw,inventarioInicialWilddraw,executarAcaoInventarioWilddraw,concederLootWilddraw,idLootWilddraw} from "./dadosInventarioWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw,executarReforcoWilddraw,type LockReforcoWilddraw} from "./reforcosWilddraw.ts";
import {saldoWilddraw} from "./saldoWilddraw.ts";
class Memoria{m=new Map<string,string>();falha:"antes"|"depois"|null=null;
  get length(){return this.m.size;}key(i:number){return [...this.m.keys()][i]??null;}getItem(k:string){return this.m.get(k)??null;}
  setItem(k:string,v:string){if(this.falha==="antes")throw Error("quota");this.m.set(k,v);if(this.falha==="depois")throw Error("retorno");}}
function fixture(moedas=1000){
  const storage=new Memoria(),filas=new Map<string,Promise<unknown>>();
  const lock:LockReforcoWilddraw=<T>(k:string,fn:()=>T|Promise<T>)=>{const p=(filas.get(k)??Promise.resolve()).then(fn);filas.set(k,p.catch(()=>undefined));return p;};
  storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas,diamantes:7}));storage.setItem(chaveInventarioWilddraw(1),JSON.stringify(inventarioInicialWilddraw()));
  let agora=new Date("2026-12-23T22:00:00Z");
  const amb={storage,lock,agora:()=>agora};const dia=()=>periodoLojaWilddraw(agora);
  const id=(n:number)=>n.toString(16).padStart(32,"0");
  const comprar=(n:number,produto:string,tipo:"compra"|"forja"="compra",d=dia())=>executarLojaWilddraw(1,{operacaoId:id(n),tipo,produto,dia:d},amb);
  function saldo(){const r=saldoDisponivelAposReforcosWilddraw(1,storage);assert.ok(r.ok);return r.saldo;}
  return {storage,amb,dia,id,comprar,saldo,avancar:()=>agora=new Date(agora.getTime()+86400000),definirAgora:(d:Date)=>agora=d};
}
test("Uma compra concede item e débito juntos; replay e alterações na mochila não duplicam",async()=>{
  const f=fixture(),r=await f.comprar(1,"arco-freixo");assert.ok(r.ok&&r.status==="comprado");
  const dup=await f.comprar(1,"arco-freixo");assert.ok(dup.ok&&dup.status==="duplicado");
  assert.deepEqual(f.saldo(),{moedas:910,diamantes:7});assert.equal(saldoWilddraw(1,f.storage).moedas,1000);
  const itemId="loja:"+f.id(1),inv=lerInventarioWilddraw(1,f.storage);assert.equal(inv.itens.filter(i=>i.id===itemId).length,1);
  assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"equipar",slot:"arco",id:itemId},f.storage).ok);
  assert.equal(lerInventarioWilddraw(1,f.storage).equipados.arco,itemId);
  const reforco=await executarReforcoWilddraw(1,{operacaoId:f.id(80),itemId,nivelEsperado:0},f.amb);assert.ok(reforco.ok);
  assert.equal(f.saldo().moedas,830);
  assert.equal(lerInventarioWilddraw(2,f.storage).itens.length,7);
});
test("Abas concorrentes: loja e reforço disputam saldo no mesmo lock",async()=>{
  const f=fixture(100);const resultados=await Promise.all([f.comprar(1,"arco-freixo"),executarReforcoWilddraw(1,{operacaoId:f.id(2),itemId:"inicio:arco-freixo",nivelEsperado:0},f.amb)]);
  assert.equal(resultados.filter(x=>x.ok).length,1);assert.ok([10,20].includes(f.saldo().moedas));
});
test("Falhas antes/depois de gravar, retry e sobrescrita de inventário por aba antiga preservam compra",async()=>{
  const f=fixture();const antigo=f.storage.getItem(chaveInventarioWilddraw(1))!;
  f.storage.falha="antes";assert.equal((await f.comprar(1,"arco-freixo")).ok,false);assert.equal(f.saldo().moedas,1000);
  f.storage.falha="depois";assert.ok((await f.comprar(1,"arco-freixo")).ok);
  f.storage.falha=null;f.storage.setItem(chaveInventarioWilddraw(1),antigo);
  assert.equal(lerInventarioWilddraw(1,f.storage).itens.filter(i=>i.id==="loja:"+f.id(1)).length,1);
  assert.ok((await f.comprar(1,"arco-freixo")).ok);assert.equal(f.saldo().moedas,910);
  assert.equal((await f.comprar(1,"capuz-linho")).ok,false);assert.equal(f.saldo().moedas,910);
});
test("Estoque por dia, rotação, bioma real descoberto e nenhuma peça de chefe vendida",async()=>{
  const f=fixture(),dia=f.dia();
  await Promise.all([f.comprar(1,"capuz-linho"),f.comprar(2,"capuz-linho"),f.comprar(3,"capuz-linho"),f.comprar(4,"capuz-linho")]).then(rs=>assert.equal(rs.filter(r=>r.ok).length,3));
  assert.equal((await f.comprar(5,"arco-raiz-antiga")).ok,false);
  const rot=OFERTAS_LOJA_WILDDRAW.find(o=>"bioma" in o&&ofertaAtivaLojaWilddraw(o,dia))!;
  assert.ok("bioma" in rot);assert.equal((await f.comprar(6,rot.id)).ok,false);
  f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:"+rot.bioma,"1");assert.equal((await f.comprar(6,rot.id)).ok,false);
  for(const mob of FICHAS_BESTIARIO[rot.bioma as BiomaBestiario].slice(0,3))f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:"+rot.bioma+":"+mob.id,"1");
  assert.ok((await f.comprar(6,rot.id)).ok);
  f.avancar();assert.equal((await f.comprar(7,"capuz-linho","compra",dia)).ok,false);assert.ok((await f.comprar(7,"capuz-linho")).ok);
});
test("Compra de materiais e receita real consomem insumos uma vez, sem cobrança adicional",async()=>{
  const f=fixture();
  assert.equal((await f.comprar(5,"arco-freixo","forja")).ok,false);
  for(const [n,m]of [[1,"madeira-freixo"],[2,"madeira-freixo"],[3,"fio-linho"]] as const)assert.ok((await f.comprar(n,m)).ok);
  assert.equal(f.saldo().moedas,910);const r=await f.comprar(5,"arco-freixo","forja");assert.ok(r.ok&&r.status==="fabricado");
  assert.ok((await f.comprar(5,"arco-freixo","forja")).ok);assert.equal(f.saldo().moedas,910);
  const l=lerLedgerLojaWilddraw(1,f.storage);assert.ok(l.ok);assert.deepEqual(l.materiais,{"madeira-freixo":0,"fio-linho":0});
  assert.ok(lerInventarioWilddraw(1,f.storage).itens.some(i=>i.compra?.tipo==="forja"));
  assert.equal((await f.comprar(6,"arco-freixo","forja")).ok,false);
});
test("Ledger inválido fecha loja e reforço, não oculta kit e preserva loot casual",async()=>{
  const f=fixture();const ctx={modo:"sentinela",ranqueado:false,evento:false,combateV3:true,humano:true};
  const origem={partida:"e".repeat(32),vaga:0,capitulo:1,evento:1,bioma:"jardim",fonte:"chefe" as const};
  assert.ok(concederLootWilddraw(inventarioInicialWilddraw(),origem,ctx).ok);
  assert.equal(concederLootWilddraw(inventarioInicialWilddraw(),origem,{...ctx,ranqueado:true}).ok,false);
  assert.equal(concederLootWilddraw(inventarioInicialWilddraw(),origem,{...ctx,modo:"cerco"}).ok,false);
  f.storage.setItem(chaveLojaWilddraw(1),"{");
  assert.equal(consultarLojaWilddraw(1,new Date(),f.storage).ok,false);assert.equal((await f.comprar(1,"arco-freixo")).ok,false);
  assert.equal((await executarReforcoWilddraw(1,{operacaoId:f.id(2),itemId:"inicio:arco-freixo",nivelEsperado:0},f.amb)).ok,false);
  assert.equal(lerInventarioWilddraw(1,f.storage).itens.length,7);
});

test("Inventário cheio bloqueia nova compra; aquisição antiga pendente segue no ledger até liberar espaço",async()=>{
  const f=fixture();
  assert.ok((await f.comprar(1,"arco-freixo")).ok);
  const cheio=inventarioInicialWilddraw();
  for(let n=0;n<473;n++){
    const origem={partida:"b".repeat(32),vaga:0,capitulo:1,evento:n,bioma:"jardim",fonte:"chefe" as const};
    cheio.itens.push({id:idLootWilddraw(origem),ficha:"arco-raiz-antiga",favorito:false,local:n<113?"bolsa":"deposito",origem});
  }
  f.storage.setItem(chaveInventarioWilddraw(1),JSON.stringify(cheio));
  assert.equal(consultarLojaWilddraw(1,new Date(),f.storage).pendentes,1);
  assert.equal((await f.comprar(2,"capuz-linho")).ok,false);assert.equal(f.saldo().moedas,910);
  cheio.itens.pop();f.storage.setItem(chaveInventarioWilddraw(1),JSON.stringify(cheio));
  assert.equal(consultarLojaWilddraw(1,new Date(),f.storage).pendentes,0);
  assert.ok(lerInventarioWilddraw(1,f.storage).itens.some(i=>i.id==="loja:"+f.id(1)));
});
test("Rotação de seis biomas mantém ofertas exclusivas de chefe fora do mercador",()=>{
  const dias=Array.from({length:6},(_,n)=>periodoLojaWilddraw(new Date(Date.UTC(2026,11,1+n,12))));
  const vistos=new Set<string>();
  for(const dia of dias){const of=OFERTAS_LOJA_WILDDRAW.filter(o=>"bioma" in o&&ofertaAtivaLojaWilddraw(o,dia));assert.equal(of.length,3);for(const o of of){vistos.add(o.id);assert.equal("bioma" in o&&o.preco,185);}}
  assert.equal(vistos.size,6);assert.ok(vistos.has("manto-barqueiro")&&vistos.has("gibao-lastro")&&vistos.has("luvas-escoria"));
});
test("Mercadores regionais usam somente evidências reais de campanha ou três espécies registradas",()=>{
  const f=fixture(),ler=(bioma:string)=>mercadoresWilddraw(1,f.storage).find(m=>m.bioma===bioma)!;
  assert.equal(mercadoresWilddraw(1,f.storage).length,6+new Set(OFERTAS_REGIONAIS_NOVAS_WILDDRAW.map(o=>o.bioma)).size);assert.equal(ler("jardim").liberado,false);
  f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:jardim","1");assert.equal(ler("jardim").liberado,false);
  const inicio=inicioCampanhaWilddraw(4);salvarCapituloWilddraw(f.storage,"1",inicio);assert.equal(ler("jardim").capitulos,0);
  salvarCapituloWilddraw(f.storage,"1",{...inicio,capitulo:2,bioma:"geada"});assert.equal(ler("jardim").liberado,true);assert.equal(ler("jardim").capitulos,1);
  f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:brejo-sinos","1");
  for(const mob of FICHAS_BESTIARIO["brejo-sinos"].slice(0,2))f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:brejo-sinos:"+mob.id,"1");
  f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:brejo-sinos:inventado","1");assert.equal(ler("brejo-sinos").marcas,2);assert.equal(ler("brejo-sinos").liberado,false);
  f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:brejo-sinos:"+FICHAS_BESTIARIO["brejo-sinos"][2].id,"1");assert.equal(ler("brejo-sinos").marcas,3);assert.equal(ler("brejo-sinos").liberado,true);
  assert.ok(mercadoresWilddraw(2,f.storage).every(m=>!m.liberado));
});
test("Oferta festiva obedece calendário real de Brasília, mantém estoque separado e recibo histórico",async()=>{
  const f=fixture(),antes=new Date("2026-12-15T02:59:59Z"),depois=new Date("2026-12-15T03:00:00Z");
  assert.equal(periodoLojaWilddraw(antes),"2026-12-14");assert.equal(periodoLojaWilddraw(depois),"2026-12-15");
  assert.equal(ofertasEventoLojaWilddraw(periodoLojaWilddraw(antes)).length,1);
  assert.equal(ofertasEventoLojaWilddraw(periodoLojaWilddraw(depois)).length,2);
  f.definirAgora(depois);const dia=f.dia(),evento=ofertasEventoLojaWilddraw(dia).find(o=>o.edicao.startsWith("festival-"))!;
  const comprar=(n:number,p=evento.produto,ed=evento.edicao,d=dia)=>executarLojaWilddraw(1,{operacaoId:f.id(n),tipo:"compra",produto:p,dia:d,evento:ed},f.amb);
  assert.equal((await comprar(1,"arco-freixo")).ok,false);
  assert.equal((await comprar(1,evento.produto,"festival-inventado")).ok,false);
  const r=await comprar(1);assert.ok(r.ok&&r.recibo.evento===evento.edicao);
  assert.ok((await comprar(1)).ok);assert.ok((await comprar(2)).ok);
  assert.equal((await comprar(3)).ok,false);
  assert.ok((await f.comprar(3,evento.produto)).ok);assert.equal(r.recibo.cotacao?.percentual,10);assert.equal(r.recibo.moedas,27);assert.equal(f.saldo().moedas,916);
  f.definirAgora(new Date("2027-01-07T03:00:00Z"));assert.equal(ofertasEventoLojaWilddraw(f.dia()).length,1);
  assert.equal((await comprar(4,evento.produto,evento.edicao,f.dia())).ok,false);
  assert.ok((await comprar(1)).ok);assert.equal(f.saldo().moedas,916);
});
test("Recursos do evento respeitam limite de materiais e não debitam diamantes ou saldo extra",async()=>{
  const f=fixture(5000);f.definirAgora(new Date("2026-12-01T15:00:00Z"));
  let n=100;for(let d=0;d<12;d++){for(let j=0;j<8;j++)assert.ok((await f.comprar(n++,"madeira-freixo")).ok);f.avancar();}
  for(let j=0;j<3;j++)assert.ok((await f.comprar(n++,"madeira-freixo")).ok);
  const dia=f.dia(),evento=ofertasEventoLojaWilddraw(dia).find(v=>v.produto==="madeira-freixo")!;
  const antes=f.saldo();const r=await executarLojaWilddraw(1,{operacaoId:f.id(n),tipo:"compra",produto:evento.produto,dia,evento:evento.edicao},f.amb);
  assert.equal(r.ok,false);assert.deepEqual(f.saldo(),antes);assert.equal(antes.diamantes,7);
});

test("expansão regional é dinâmica, somente elite existente, com preço e estoque estáveis; seis legados permanecem iguais",()=>{
 const legacy=OFERTAS_LOJA_WILDDRAW.filter(o=>"bioma" in o);assert.equal(legacy.length,6);
 const ids=new Set(TODAS_OFERTAS_LOJA_WILDDRAW.map(o=>o.id));assert.equal(ids.size,TODAS_OFERTAS_LOJA_WILDDRAW.length);
 const candidatos=EQUIPAMENTOS_LOOT_BIOMAS.filter(f=>f.fonte==="elite"&&!legacy.some(o=>o.bioma===f.bioma));
 assert.deepEqual(OFERTAS_REGIONAIS_NOVAS_WILDDRAW.map(o=>o.id),candidatos.map(f=>f.id));
 assert.ok(OFERTAS_REGIONAIS_NOVAS_WILDDRAW.length>=11);
 for(const f of EQUIPAMENTOS_LOOT_BIOMAS.filter(f=>f.fonte==="chefe"))assert.equal(ofertaLojaWilddraw(f.id),undefined,f.id);
 for(const of of OFERTAS_REGIONAIS_NOVAS_WILDDRAW){assert.equal(of.preco,185);assert.equal(of.estoque,1);assert.equal(ofertaLojaWilddraw(of.id),of);}
 const vistos=new Set<string>(),operacoes:ReciboLojaWilddraw[]=[];
 for(let i=0;i<12;i++){
   const data=new Date(Date.UTC(2026,11,1+i,12)),dia=periodoLojaWilddraw(data),d=Math.floor(Date.parse(dia+"T00:00:00Z")/86400000),ausente=((d%6)+6)%6;
   const esperado=legacy.filter((_,i)=>(i-ausente+6)%6<3).map(o=>o.id);
   assert.deepEqual(legacy.filter(o=>ofertaAtivaLojaWilddraw(o,dia)).map(o=>o.id),esperado);
   for(const id of esperado){const r={id:(operacoes.length+1).toString(16).padStart(32,"0"),tipo:"compra" as const,produto:id,dia,moedas:185};assert.ok(reciboLojaValido(r));operacoes.push(r);}
   for(const o of OFERTAS_REGIONAIS_NOVAS_WILDDRAW.filter(o=>ofertaAtivaLojaWilddraw(o,dia)))vistos.add(o.id);
 }
 assert.equal(vistos.size,OFERTAS_REGIONAIS_NOVAS_WILDDRAW.length);
 assert.ok(interpretarLedgerLojaWilddraw(JSON.stringify({v:1,operacoes})).ok);
});

test("oferta regional nova: reputação real, estoque separado, retry antigo, sem compra de chefe/forja de elite",async()=>{
 const f=fixture(),o=OFERTAS_REGIONAIS_NOVAS_WILDDRAW.find(o=>o.bioma==="desfiladeiro-sal")!;assert.ok(o);
 while(!ofertaAtivaLojaWilddraw(o,f.dia()))f.avancar();const dia=f.dia();
 const consultar=()=>consultarLojaWilddraw(1,f.amb.agora(),f.storage).todos.find(v=>v.oferta.id===o.id)!;
 assert.equal(consultar().liberada,false);assert.equal((await f.comprar(1,o.id)).ok,false);
 f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:"+o.bioma,"1");assert.equal(consultar().liberada,false);
 for(const mob of FICHAS_BESTIARIO[o.bioma as BiomaBestiario].slice(0,3))f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:"+o.bioma+":"+mob.id,"1");
 assert.equal(consultar().liberada,true);assert.equal(consultar().restante,1);
 const rs=await Promise.all([f.comprar(1,o.id),f.comprar(2,o.id)]);assert.equal(rs.filter(r=>r.ok).length,1);
 const vencedor=rs[0].ok?1:2;assert.equal(consultar().restante,0);assert.equal(consultar().cotacao?.tier,1);assert.equal(consultar().cotacao?.final,176);assert.equal(f.saldo().moedas,824);assert.equal(f.saldo().diamantes,7);
 const chefe=EQUIPAMENTOS_LOOT_BIOMAS.find(x=>x.bioma===o.bioma&&x.fonte==="chefe")!;assert.equal((await f.comprar(3,chefe.id)).ok,false);assert.equal((await f.comprar(3,o.id,"forja")).ok,false);
 assert.equal((await executarLojaWilddraw(1,{tipo:"compra",produto:o.id,dia,operacaoId:f.id(3),evento:"inexistente"},f.amb)).ok,false);
 const id="loja:"+f.id(vencedor);assert.equal(lerInventarioWilddraw(1,f.storage).itens.filter(i=>i.id===id&&i.ficha===o.id).length,1);
 f.avancar();assert.ok((await f.comprar(vencedor,o.id,"compra",dia)).ok);assert.equal(f.saldo().moedas,824);
 assert.ok(lerLedgerLojaWilddraw(1,f.storage).ok);assert.equal(lerInventarioWilddraw(2,f.storage).itens.some(i=>i.ficha===o.id),false);
 while(!ofertaAtivaLojaWilddraw(o,f.dia()))f.avancar();assert.equal(consultar().restante,1);assert.ok((await f.comprar(4,o.id)).ok);assert.equal(f.saldo().moedas,648);
});