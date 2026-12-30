import {test} from "node:test";
import assert from "node:assert/strict";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {adquirirEvolucaoWilddraw,lerEvolucaoWilddraw,bonusEvolucaoCampanhaWilddraw,chaveEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";
import {consultarRedistribuicaoWilddraw,executarRedistribuicaoWilddraw,adquirirEvolucaoProtegidaWilddraw} from "./redistribuicaoWilddraw.ts";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw,chaveForjaRegionalWilddraw,type PedidoForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {idItemForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {lerInventarioWilddraw,lerInventarioValidadoWilddraw} from "./dadosInventarioWilddraw.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw,type JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {criarLimiar} from "../../../../utils/games/limiar.ts";
const conta=1,op=(n:number)=>n.toString(16).padStart(32,"0"),agora=new Date("2026-12-24T02:58:00Z"),c={modo:"expedicao",ranqueado:false,evento:false,combateV3:true};
function fixture(moedas=1000){
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);},removeItem:(k:string)=>{dados.delete(k);},key:(i:number)=>[...dados.keys()][i]??null,get length(){return dados.size;}};
 let fila:Promise<unknown>=Promise.resolve();const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(conta));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas,diamantes:3}));
 salvarCapituloWilddraw(storage,"1",{...inicioCampanhaWilddraw(conta),capitulo:6});
 const amb={storage,lock,agora};
 const investir=()=>{assert.equal(adquirirEvolucaoWilddraw(conta,"corda",1,storage),"adquirido");assert.equal(adquirirEvolucaoWilddraw(conta,"vigor",1,storage),"adquirido");};
 const liberar=()=>{storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:jardim","1");for(const mob of FICHAS_BESTIARIO.jardim.slice(0,3))storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:jardim:"+mob.id,"1");};
 const reset=(n:number,epochEsperado=0)=>executarRedistribuicaoWilddraw(conta,{operacaoId:op(n),epochEsperado},amb);
 const forja=(p:PedidoForjaRegionalWilddraw)=>executarForjaRegionalWilddraw(conta,p,amb);
 const saldo=()=>{const s=saldoDisponivelAposReforcosWilddraw(conta,storage);assert.ok(s.ok);return s.saldo.moedas;};
 return {dados,storage,amb,investir,liberar,reset,forja,saldo};
}
test("mentor retorna todos os pontos, mantém snapshot atual e novo combate recebe só os novos bônus",async()=>{
 const f=fixture();f.investir();const antes=lerEvolucaoWilddraw(1,f.storage);assert.equal(antes.pontos,5);assert.equal(antes.restantes,3);
 const partida=()=>criarLimiar({modo:"expedicao",bioma:"jardim",semente:41,bots:[null],fluxoV2:true,combateV3:true});
 const jogo=partida(),j:JogadorComEquipamentoWilddraw=jogo.jogadores[0],inv=lerInventarioWilddraw(conta,f.storage);
 assert.ok(aplicarEquipamentoLocalWilddraw(j,inv,new Map(),c,bonusEvolucaoCampanhaWilddraw(conta,c,f.storage)));
 assert.equal((await f.reset(1)).ok,true);const depois=lerEvolucaoWilddraw(1,f.storage);
 assert.equal(depois.restantes,5);assert.equal(depois.epoch,1);assert.equal(depois.bonus.arma,0);assert.equal(f.saldo(),940);
 assert.ok(j.equipamentoPermanenteV1!.bonus.arma>0);assert.equal((await f.reset(1)).ok,true);
 assert.equal((await f.reset(2,1)).ok,false);assert.equal(f.saldo(),940);
 assert.equal(await adquirirEvolucaoProtegidaWilddraw(1,"corda",1,0,f.amb),"conflito");
 assert.equal(await adquirirEvolucaoProtegidaWilddraw(1,"vigor",1,1,f.amb),"adquirido");
 const j2:JogadorComEquipamentoWilddraw=partida().jogadores[0];assert.ok(aplicarEquipamentoLocalWilddraw(j2,inv,new Map(),c,bonusEvolucaoCampanhaWilddraw(1,c,f.storage)));
 assert.ok(j2.equipamentoPermanenteV1!.bonus.arma<j.equipamentoPermanenteV1!.bonus.arma);assert.equal(j2.equipamentoPermanenteV1!.bonus.vida,j.equipamentoPermanenteV1!.bonus.vida);
 assert.equal(bonusEvolucaoCampanhaWilddraw(1,{...c,ranqueado:true},f.storage),undefined);
 assert.equal(consultarRedistribuicaoWilddraw(1,f.storage).historico.length,1);
});
test("reset concorrente e falhas antes/depois não perdem pontos nem cobram duas vezes",async()=>{
 const f=fixture();f.investir();let momento:"antes"|"depois"|null="antes";
 const storage={...f.storage,setItem(k:string,v:string){if(k===chaveEvolucaoWilddraw(1)&&momento==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveEvolucaoWilddraw(1)&&momento==="depois")throw Error("resposta");}};
 const p={operacaoId:op(1),epochEsperado:0};
 assert.equal((await executarRedistribuicaoWilddraw(1,p,{...f.amb,storage})).ok,false);assert.equal(f.saldo(),1000);assert.equal(lerEvolucaoWilddraw(1,f.storage).restantes,3);
 momento="depois";const [a,b]=await Promise.all([executarRedistribuicaoWilddraw(1,p,{...f.amb,storage}),f.reset(2)]);
 assert.ok(a.ok&&!b.ok);momento=null;assert.equal((await f.reset(1)).ok,true);assert.equal(f.saldo(),940);
 assert.equal(lerEvolucaoWilddraw(1,f.storage).restantes,5);
 const raw=f.storage.getItem(chaveEvolucaoWilddraw(1))!;f.storage.setItem(chaveEvolucaoWilddraw(2),raw);assert.equal(saldoDisponivelAposReforcosWilddraw(2,f.storage).ok,false);
});
test("recursos entram no ledger, fabricação consome e desmontagem não devolve moeda",async()=>{
 const f=fixture(),m="fragmento:jardim" as const,comprar=(n:number,material:typeof m|"sucata-comum")=>f.forja({operacaoId:op(n),tipo:"comprar-material",material});
 assert.equal((await comprar(1,m)).ok,false);assert.equal((await comprar(2,"sucata-comum")).ok,false);
 f.liberar();const q=consultarForjaRegionalWilddraw(1,f.storage,agora);assert.equal(q.recursos.find(x=>x.material===m)?.cotacao?.tier,1);assert.equal(q.recursos.find(x=>x.material===m)?.preco,38);assert.ok((await comprar(1,m)).ok);assert.ok((await comprar(1,m)).ok);assert.ok((await comprar(2,m)).ok);assert.ok((await comprar(3,"sucata-comum")).ok);
 assert.equal(f.saldo(),901);const r=await f.forja({operacaoId:op(4),tipo:"fabricar",receitaId:"regional-v1:jardim"});assert.ok(r.ok&&r.recibo.tipo==="fabricar");
 const id=idItemForjaRegionalWilddraw(r.recibo);assert.ok(lerInventarioWilddraw(1,f.storage).itens.some(i=>i.id===id));assert.equal(consultarForjaRegionalWilddraw(1,f.storage,agora).materiais[m],0);
 assert.ok((await f.forja({operacaoId:op(5),tipo:"desmontar",itemId:id})).ok);
 assert.equal(consultarForjaRegionalWilddraw(1,f.storage,agora).materiais[m],1);assert.equal(f.saldo(),901);
 assert.ok((await f.forja({operacaoId:op(4),tipo:"fabricar",receitaId:"regional-v1:jardim"})).ok);assert.ok(!lerInventarioWilddraw(1,f.storage).itens.some(i=>i.id===id));
});
test("estoque real por dia de Brasília e conta, lock da carteira impede gastos concorrentes",async()=>{
 const f=fixture(1000);f.liberar();const pedido=(n:number)=>({operacaoId:op(n),tipo:"comprar-material",material:"fragmento:jardim"} as const);
 const rs=await Promise.all([1,2,3,4,5].map(n=>f.forja(pedido(n))));assert.equal(rs.filter(r=>r.ok).length,4);assert.equal(f.saldo(),848);
 assert.equal(consultarForjaRegionalWilddraw(1,f.storage,agora).recursos.find(r=>r.material==="fragmento:jardim")?.disponiveis,0);
 assert.ok((await executarForjaRegionalWilddraw(1,pedido(6),{...f.amb,agora:new Date("2026-12-24T03:01:00Z")})).ok);assert.equal(f.saldo(),810);
 const pobre=fixture(60);pobre.investir();pobre.liberar();const [a,b]=await Promise.all([pobre.reset(1),pobre.forja(pedido(2))]);assert.ok(a.ok&&!b.ok);assert.equal(pobre.saldo(),0);
});
test("compra material confirma resposta perdida e não concede sem gravação",async()=>{
 const f=fixture();f.liberar();let momento:"antes"|"depois"|null="antes";const material="fragmento:jardim";
 const storage={...f.storage,setItem(k:string,v:string){if(k===chaveForjaRegionalWilddraw(1)&&momento==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveForjaRegionalWilddraw(1)&&momento==="depois")throw Error("resposta");}};
 const p={operacaoId:op(1),tipo:"comprar-material",material} as const;
 assert.equal((await executarForjaRegionalWilddraw(1,p,{...f.amb,storage})).ok,false);assert.equal(f.saldo(),1000);
 momento="depois";assert.ok((await executarForjaRegionalWilddraw(1,p,{...f.amb,storage})).ok);momento=null;assert.ok((await f.forja(p)).ok);
 assert.equal(f.saldo(),962);assert.equal(consultarForjaRegionalWilddraw(1,f.storage,agora).materiais[material],1);
 const raw=f.storage.getItem(chaveForjaRegionalWilddraw(1))!;f.storage.setItem(chaveForjaRegionalWilddraw(2),raw);assert.equal(lerInventarioValidadoWilddraw(2,f.storage),null);
});
