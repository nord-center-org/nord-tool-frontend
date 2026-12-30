import {criarLimiar} from "../../../../utils/games/limiar.ts";
import {aplicarEquipamentoLocalWilddraw,danoAposEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw,chaveForjaRegionalWilddraw,type PedidoForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW,materialDoBiomaWilddraw,nomeMaterialForjaWilddraw,materialDeDesmontagemWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
import {idItemForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
import {chaveInventarioWilddraw,lerInventarioValidadoWilddraw,lerInventarioWilddraw,executarAcaoInventarioProtegidaWilddraw,registrarLootProtegidoWilddraw,registrarLootWilddraw,itemDeLootWilddraw,idLootWilddraw,fichaEquipamento,registrarRecompensaCapituloWilddraw,type OrigemLootWilddraw,type ItemInventario} from "./dadosInventarioWilddraw.ts";
import {executarReforcoWilddraw,niveisReforcosWilddraw,atributosEquipadosComReforcosWilddraw,saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {executarLojaWilddraw,consultarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {TICKS_CHEFE} from "../../../../utils/games/combateWilddraw.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
const conta=1,partida="a".repeat(32),contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,humano:true};
const receita="regional-v1:jardim",regional=materialDoBiomaWilddraw("jardim");
const op=(n:number)=>n.toString(16).padStart(32,"0");
const fixture=()=>{
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>dados.set(k,v) as unknown as void,removeItem:(k:string)=>{dados.delete(k);},key:(i:number)=>[...dados.keys()][i]??null,get length(){return dados.size;}};
 let fila:Promise<unknown>=Promise.resolve();
 const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(conta));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:1000,diamantes:2}));
 return {dados,storage,lock,amb:{storage,lock},desmontar:(n:number,itemId:string)=>executarForjaRegionalWilddraw(conta,{operacaoId:op(n),tipo:"desmontar",itemId},{storage,lock}),fabricar:(n:number)=>executarForjaRegionalWilddraw(conta,{operacaoId:op(n),tipo:"fabricar",receitaId:receita},{storage,lock})};
};
function desbloquear(f:ReturnType<typeof fixture>){
 f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:jardim","1");
 for(const mob of FICHAS_BESTIARIO.jardim.slice(0,3))f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:jardim:"+mob.id,"1");
}
function elites(f:ReturnType<typeof fixture>,n=2){
 const origens:OrigemLootWilddraw[]=[];
 for(let evento=0;origens.length<n;evento++){
  const o:OrigemLootWilddraw={partida,vaga:0,capitulo:1,evento,bioma:"jardim",fonte:"elite"};
  if(itemDeLootWilddraw(o)){const r=registrarLootWilddraw(conta,o,contexto,f.storage);assert.ok(r.ok);origens.push(o);}
 }
 return origens;
}
async function recompensa(f:ReturnType<typeof fixture>){
 const r={conta,partida,capitulo:1,vaga:0,bioma:"jardim",tempo:TICKS_CHEFE,passo:TICKS_CHEFE};
 assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,f.storage,f.lock),"recebido");return "recompensa:capitulo:1";
}
async function materiais(f:ReturnType<typeof fixture>){
 const es=elites(f);const comum=await recompensa(f);
 for(let i=0;i<es.length;i++)assert.ok((await f.desmontar(i+1,idLootWilddraw(es[i]))).ok);
 assert.ok((await f.desmontar(3,comum)).ok);
 return {es,comum};
}
test("20 receitas distintas e insumos regionais, nenhum item de chefe/elite copiado ou ciclo de reciclagem",()=>{
 const ids=new Set<string>();for(const r of RECEITAS_FORJA_REGIONAIS_WILDDRAW){
  assert.equal(r.produto.bioma,r.bioma);assert.equal(r.produto.raridade,"incomum");assert.equal(r.produto.fonte,undefined);
  assert.equal(fichaEquipamento(r.produto.id)?.nome,r.produto.nome);ids.add(r.produto.id);const m=materialDoBiomaWilddraw(r.bioma);
  assert.equal(r.materiais[m],2);assert.equal(r.materiais["sucata-comum"],1);assert.ok(nomeMaterialForjaWilddraw(m));
  assert.deepEqual(materialDeDesmontagemWilddraw(r.produto),{material:m,quantidade:1});
 }
 assert.equal(ids.size,20);
});
test("desmontagem conserva tombstone, receita exige confiança, materiais e prova de origem",async()=>{
 const f=fixture(),{es}=await materiais(f),antes=consultarForjaRegionalWilddraw(conta,f.storage);
 assert.equal(antes.materiais[regional],2);assert.equal(antes.materiais["sucata-comum"],1);
 assert.equal((await f.fabricar(4)).ok,false);desbloquear(f);
 const produziu=await f.fabricar(4);assert.ok(produziu.ok&&produziu.recibo.tipo==="fabricar");const id=idItemForjaRegionalWilddraw(produziu.recibo);
 assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais[regional],0);
 assert.equal(lerInventarioWilddraw(conta,f.storage).itens.filter(i=>i.id===id).length,1);
 const duplicada=await f.fabricar(4);assert.ok(duplicada.ok&&duplicada.status==="duplicado");
 const repetido=await registrarLootProtegidoWilddraw(conta,es[0],contexto,f.storage,f.lock);assert.ok(repetido.ok&&repetido.status==="duplicado");
 assert.ok(!lerInventarioWilddraw(conta,f.storage).itens.some(i=>i.id===idLootWilddraw(es[0])));
 assert.ok((await f.desmontar(5,id)).ok);assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais[regional],1);
 assert.equal((await f.fabricar(6)).ok,false);
 const re=await f.fabricar(4);assert.ok(re.ok&&re.status==="duplicado"&&!re.pendente);assert.ok(!lerInventarioWilddraw(conta,f.storage).itens.some(i=>i.id===id));
});
test("kit, favorito, equipado e chefe são protegidos; equipar/desmontar simultâneos usam a mesma trava",async()=>{
 const f=fixture(),[o]=elites(f,1),id=idLootWilddraw(o);assert.equal((await f.desmontar(1,"inicio:arco-freixo")).ok,false);
 const chefe:OrigemLootWilddraw={...o,evento:999,fonte:"chefe"};assert.ok(registrarLootWilddraw(conta,chefe,contexto,f.storage).ok);assert.equal((await f.desmontar(2,idLootWilddraw(chefe))).ok,false);
 assert.ok((await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"favoritar",id,favorito:true},f.storage,f.lock)).ok);
 assert.equal((await f.desmontar(3,id)).ok,false);
 assert.ok((await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"favoritar",id,favorito:false},f.storage,f.lock)).ok);
 const [equip,desmont]=await Promise.all([executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"equipar",id,slot:"manto"},f.storage,f.lock),f.desmontar(4,id)]);
 assert.ok(equip.ok);assert.equal(desmont.ok,false);
 await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"desequipar",slot:"manto"},f.storage,f.lock);
 const [a,b]=await Promise.all([f.desmontar(5,id),f.desmontar(6,id)]);assert.equal(Number(a.ok)+Number(b.ok),1);
 assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais[regional],1);
});
test("equipamento da recompensa e regional reforçam atributos reais e reciclar não devolve moeda",async()=>{
 const f=fixture(),[a,b]=elites(f),comum=await recompensa(f);
 const ref=await executarReforcoWilddraw(conta,{operacaoId:op(50),itemId:comum,nivelEsperado:0},f.amb);assert.ok(ref.ok);
 for(const [n,id] of [[1,idLootWilddraw(a)],[2,idLootWilddraw(b)],[3,comum]] as const)assert.ok((await f.desmontar(n,id)).ok);
 desbloquear(f);const fabricado=await f.fabricar(4);assert.ok(fabricado.ok&&fabricado.recibo.tipo==="fabricar");const id=idItemForjaRegionalWilddraw(fabricado.recibo);
 assert.ok((await executarReforcoWilddraw(conta,{operacaoId:op(51),itemId:id,nivelEsperado:0},f.amb)).ok);
 const n=niveisReforcosWilddraw(conta,f.storage);assert.ok(n.ok&&n.niveis.get(id)===1&&n.niveis.get(comum)===1);
 assert.ok((await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"equipar",id,slot:"amuleto"},f.storage,f.lock)).ok);
 const equipado=lerInventarioWilddraw(conta,f.storage),aEquip=atributosEquipadosComReforcosWilddraw(equipado,n.niveis);assert.ok(aEquip.vida!>=16);
 const jogo=criarLimiar({modo:"expedicao",bioma:"jardim",semente:41,bots:[null],combateV3:true}),j=jogo.jogadores[0];
 assert.ok(aplicarEquipamentoLocalWilddraw(j,equipado,n.niveis,contexto));assert.equal(j.teto,100+aEquip.vida!);assert.ok(danoAposEquipamentoWilddraw(j,100,true,contexto)<97);
 const rank=criarLimiar({modo:"expedicao",bioma:"jardim",semente:41,bots:[null],combateV3:true});
 assert.equal(aplicarEquipamentoLocalWilddraw(rank.jogadores[0],equipado,n.niveis,{...contexto,ranqueado:true}),false);assert.equal(rank.jogadores[0].teto,100);
 await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"desequipar",slot:"amuleto"},f.storage,f.lock);
 const saldo=saldoDisponivelAposReforcosWilddraw(conta,f.storage);assert.ok(saldo.ok);assert.ok((await f.desmontar(5,id)).ok);
 assert.deepEqual(saldoDisponivelAposReforcosWilddraw(conta,f.storage),saldo);
 assert.ok(niveisReforcosWilddraw(conta,f.storage).ok);
});
test("compra desmontada permanece recibo, retry não recria e cópia antiga do inventário não ressuscita",async()=>{
 const f=fixture(),agora=new Date("2026-12-15T15:00:00Z"),p={operacaoId:op(70),tipo:"compra" as const,produto:"arco-freixo",dia:periodoLojaWilddraw(agora)},amb={...f.amb,agora:()=>agora};
 const comprado=await executarLojaWilddraw(conta,p,amb);assert.ok(comprado.ok);
 const id="loja:"+p.operacaoId,estado=lerInventarioWilddraw(conta,f.storage);
 f.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(estado));const velho=f.storage.getItem(chaveInventarioWilddraw(conta))!;
 assert.ok((await f.desmontar(1,id)).ok);
 f.storage.setItem(chaveInventarioWilddraw(conta),velho);
 assert.ok(!lerInventarioWilddraw(conta,f.storage).itens.some(i=>i.id===id));
 const re=await executarLojaWilddraw(conta,p,amb);assert.ok(re.ok&&re.status==="duplicado"&&!re.pendente);
 assert.equal(consultarLojaWilddraw(conta,agora,f.storage).pendentes,0);assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais["sucata-comum"],1);
});
test("falha antes/depois do append, reenvio, adulteração e conta alheia falham de modo fechado",async()=>{
 const f=fixture();await materiais(f);desbloquear(f);let falha:"antes"|"depois"|null="antes";
 const s={...f.storage,setItem(k:string,v:string){if(k===chaveForjaRegionalWilddraw(conta)&&falha==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveForjaRegionalWilddraw(conta)&&falha==="depois")throw Error("resposta perdida");}};
 const p:PedidoForjaRegionalWilddraw={operacaoId:op(8),tipo:"fabricar",receitaId:receita};assert.equal((await executarForjaRegionalWilddraw(conta,p,{storage:s,lock:f.lock})).ok,false);
 assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais[regional],2);
 falha="depois";assert.ok((await executarForjaRegionalWilddraw(conta,p,{storage:s,lock:f.lock})).ok);falha=null;
 const re=await executarForjaRegionalWilddraw(conta,p,{storage:s,lock:f.lock});assert.ok(re.ok&&re.status==="duplicado");
 const raw=f.storage.getItem(chaveForjaRegionalWilddraw(conta))!;f.storage.setItem(chaveForjaRegionalWilddraw(2),raw);
 assert.equal(consultarForjaRegionalWilddraw(2,f.storage).ok,false);
 const adulterado=JSON.parse(raw);adulterado.operacoes.push({id:op(9),conta,tipo:"fabricar",receitaId:receita});f.storage.setItem(chaveForjaRegionalWilddraw(conta),JSON.stringify(adulterado));
 assert.equal(lerInventarioValidadoWilddraw(conta,f.storage),null);assert.equal((await f.fabricar(10)).ok,false);
});
test("capacidade cheia impede débito de insumos; estoque e equipamentos antigos ficam intactos",async()=>{
 const f=fixture();await materiais(f);desbloquear(f);const estado=lerInventarioWilddraw(conta,f.storage);
 // Preencher com recibos legítimos de chefe; o fixture não modifica conta real.
 for(let n=estado.itens.length;n<480;n++){
  const origem:OrigemLootWilddraw={partida:"b".repeat(32),vaga:0,capitulo:1,evento:n,bioma:"jardim",fonte:"chefe"};
  const item:ItemInventario={id:idLootWilddraw(origem),ficha:itemDeLootWilddraw(origem)!.id,local:n<120?"bolsa":"deposito",favorito:false,origem};estado.itens.push(item);
 }
 f.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(estado));
 const r=await f.fabricar(6);assert.ok(!r.ok&&r.status==="cheio");assert.equal(consultarForjaRegionalWilddraw(conta,f.storage).materiais[regional],2);
 assert.equal(lerInventarioWilddraw(conta,f.storage).itens.length,480);
});

test("recibos forjados de reforço e desmontagem não são aceitos só pelo prefixo",()=>{
 const f=fixture(),ficha="forjado-jardim";
 f.storage.setItem(chaveEconomiaWilddraw(conta),JSON.stringify({v:1,operacoes:[{id:op(80),itemId:"forja-regional:"+op(12),ficha,de:0,para:1,moedas:100}]}));
 assert.equal(niveisReforcosWilddraw(conta,f.storage).ok,false);
 f.storage.setItem(chaveEconomiaWilddraw(conta),JSON.stringify({v:1,operacoes:[{id:op(81),itemId:"recompensa:capitulo:1",ficha:"amuleto-travessia",de:0,para:1,moedas:80}]}));
 assert.equal(niveisReforcosWilddraw(conta,f.storage).ok,false);
 const [origem]=elites(f,1),item={id:idLootWilddraw(origem),ficha:"luvas-cristal",local:"bolsa",favorito:false,origem};
 f.storage.setItem(chaveForjaRegionalWilddraw(conta),JSON.stringify({v:1,operacoes:[{id:op(82),conta,tipo:"desmontar",item}]}));
 assert.equal(lerInventarioValidadoWilddraw(conta,f.storage),null);
});