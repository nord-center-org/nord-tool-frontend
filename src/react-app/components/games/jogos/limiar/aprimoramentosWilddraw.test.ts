import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar} from "../../../../utils/games/limiar.ts";
import {GEMAS_WILDDRAW,MAX_GEMA_WILDDRAW,gemaDoSaqueWilddraw,encaixesLiberadosWilddraw,custoEncantoWilddraw,type GemaIdWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {registrarGemaSaqueWilddraw,executarAprimoramentoWilddraw,consultarAprimoramentosWilddraw,lerAprimoramentosDaContaWilddraw,aparenciaAprimoramentosWilddraw,chaveAprimoramentosWilddraw,type PedidoAprimoramentoWilddraw} from "./aprimoramentosWilddraw.ts";
import {registrarLootProtegidoWilddraw,lerInventarioWilddraw,lerInventarioValidadoWilddraw,chaveInventarioWilddraw,fichaEquipamento,itemDeLootWilddraw,idLootWilddraw,executarAcaoInventarioProtegidaWilddraw,type OrigemLootWilddraw,type ItemInventario} from "./dadosInventarioWilddraw.ts";
import {executarReforcoWilddraw,niveisReforcosWilddraw,saldoDisponivelAposReforcosWilddraw,atributosPecaAprimoradaWilddraw} from "./reforcosWilddraw.ts";
import {executarForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw,danoAposEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {executarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
const conta=1,partida="a".repeat(32),ctx={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,humano:true};
const op=(n:number)=>n.toString(16).padStart(32,"0");
function fixture(moedas=3000){
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);},removeItem:(k:string)=>{dados.delete(k);},get length(){return dados.size;},key:(i:number)=>[...dados.keys()][i]??null};
 let fila:Promise<unknown>=Promise.resolve();
 const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(conta));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas,diamantes:7}));
 return {dados,storage,lock,amb:{storage,lock}};
}
const origem=(evento:number,bioma="jardim",fonte:"chefe"|"elite"="chefe"):OrigemLootWilddraw=>({partida,vaga:0,capitulo:1,evento,bioma,fonte});
async function receber(f:ReturnType<typeof fixture>,o:OrigemLootWilddraw){
 assert.ok((await registrarLootProtegidoWilddraw(conta,o,ctx,f.storage,f.lock)).ok);
 const r=await registrarGemaSaqueWilddraw(conta,o,ctx,f.amb);assert.ok(r.ok);return r;
}
async function reforcar(f:ReturnType<typeof fixture>,itemId:string,ate:number,base=100){
 for(let n=0;n<ate;n++){const r=await executarReforcoWilddraw(conta,{operacaoId:op(base+n),itemId,nivelEsperado:n},f.amb);assert.ok(r.ok);}
}
const encantar=(f:ReturnType<typeof fixture>,itemId:string,encantoId:"predador"|"bastiao"|"vitalidade"|"passo",n:number)=>executarAprimoramentoWilddraw(conta,{operacaoId:op(n),tipo:"encantar",itemId,encantoId},f.amb);
const encaixar=(f:ReturnType<typeof fixture>,itemId:string,gemaId:GemaIdWilddraw,indice:number,n:number)=>executarAprimoramentoWilddraw(conta,{operacaoId:op(n),tipo:"encaixar",itemId,gemaId,indice},f.amb);
test("gemas no baú de chefe são determinísticas, elites 35% dos baús, conta e modo verificados",async()=>{
 const f=fixture(),o=origem(1),g=gemaDoSaqueWilddraw(o)!;
 assert.equal((await registrarGemaSaqueWilddraw(conta,o,ctx,f.amb)).ok,false);
 const r=await receber(f,o);assert.equal(r.status,"recebida");assert.equal(r.gemaId,g);
 const duplicado=await registrarGemaSaqueWilddraw(conta,o,ctx,f.amb);assert.ok(duplicado.ok&&duplicado.status==="duplicado");
 assert.equal(consultarAprimoramentosWilddraw(conta,undefined,f.storage).gemas[g],1);
 assert.equal((await registrarGemaSaqueWilddraw(conta,{...o,bioma:"geada"},ctx,f.amb)).ok,false);
 assert.equal((await registrarGemaSaqueWilddraw(conta,o,{...ctx,ranqueado:true},f.amb)).ok,false);
 assert.equal((await registrarGemaSaqueWilddraw(conta,o,{...ctx,evento:true},f.amb)).ok,false);
 const outro=await registrarGemaSaqueWilddraw(2,o,ctx,{storage:f.storage,lock:async(_,fn)=>fn()});assert.equal(outro.ok,false);
 let baus=0,gemas=0;for(let n=0;n<1500;n++){const e=origem(n,"jardim","elite");if(itemDeLootWilddraw(e)){baus++;if(gemaDoSaqueWilddraw(e))gemas++;}}
 assert.ok(gemas/baus>.22&&gemas/baus<.48);assert.equal(GEMAS_WILDDRAW.length,6);
 assert.equal(consultarAprimoramentosWilddraw(conta,undefined,f.storage).saldo.diamantes,7);
});
test("encanto +1 e encaixe +2/+4/+5 conforme raridade, troca consome sem reembolso",async()=>{
 const f=fixture(),id="inicio:gibao-couro",o=origem(2),g=gemaDoSaqueWilddraw(o)!;
 await receber(f,o);assert.equal((await encantar(f,id,"bastiao",1)).ok,false);
 assert.equal((await encaixar(f,id,g,0,2)).ok,false);
 await reforcar(f,id,1);
 const c=await encantar(f,id,"bastiao",1);assert.ok(c.ok);assert.equal(c.saldo.moedas,2820);
 const rep=await encantar(f,id,"bastiao",1);assert.ok(rep.ok&&rep.status==="duplicado");
 assert.equal((await encantar(f,id,"bastiao",3)).ok,false);
 assert.ok((await encantar(f,id,"vitalidade",4)).ok);assert.equal(consultarAprimoramentosWilddraw(conta,id,f.storage).encanto,"vitalidade");
 const n2=await executarReforcoWilddraw(conta,{operacaoId:op(102),itemId:id,nivelEsperado:1},f.amb);assert.ok(n2.ok);
 assert.ok((await encaixar(f,id,g,0,5)).ok);assert.equal((await encaixar(f,id,g,0,6)).ok,false);assert.equal((await encaixar(f,id,g,1,7)).ok,false);
 const o2=Array.from({length:100},(_,i)=>origem(40+i)).find(o=>gemaDoSaqueWilddraw(o)!==g)!;
 await receber(f,o2);const g2=gemaDoSaqueWilddraw(o2)!;assert.ok((await encaixar(f,id,g2,0,8)).ok);
 const q=consultarAprimoramentosWilddraw(conta,id,f.storage);assert.equal(q.gemas[g],0);assert.equal(q.gemas[g2],0);assert.equal(q.encaixes[0].gema,g2);
 assert.equal(q.saldo.moedas,3000-80-140-2*custoEncantoWilddraw(fichaEquipamento("gibao-couro")!));
 assert.equal(encaixesLiberadosWilddraw(fichaEquipamento("arco-freixo")!,5),1);
 assert.equal(encaixesLiberadosWilddraw(fichaEquipamento("arco-raiz-antiga")!,4),2);
 assert.equal(encaixesLiberadosWilddraw(fichaEquipamento("gibao-eclipse")!,5),3);
});
test("carteira única: compras/reforços/encanto concorrentes não duplicam gasto",async()=>{
 const f=fixture(180),id="inicio:gibao-couro";await reforcar(f,id,1);
 const agora=new Date("2026-12-15T15:00:00Z"),pr={operacaoId:op(10),tipo:"compra" as const,produto:"arco-freixo",dia:periodoLojaWilddraw(agora)};
 const [a,b]=await Promise.all([encantar(f,id,"bastiao",1),executarLojaWilddraw(conta,pr,{...f.amb,agora:()=>agora})]);
 assert.equal(Number(a.ok)+Number(b.ok),1);const saldo=saldoDisponivelAposReforcosWilddraw(conta,f.storage);assert.ok(saldo.ok&&saldo.saldo.moedas===0);
 assert.equal((await executarReforcoWilddraw(conta,{operacaoId:op(11),itemId:id,nivelEsperado:1},f.amb)).ok,false);
});
test("bônus real na próxima campanha, snapshot visual sem IDs, ranking não recebe efeito",async()=>{
 const f=fixture(),id="inicio:gibao-couro",o=origem(5),g=gemaDoSaqueWilddraw(o)!;
 await receber(f,o);await reforcar(f,id,2);assert.ok((await encantar(f,id,"vitalidade",1)).ok);assert.ok((await encaixar(f,id,g,0,2)).ok);
 const inv=lerInventarioWilddraw(conta,f.storage),ler=lerAprimoramentosDaContaWilddraw(conta,f.storage),n=niveisReforcosWilddraw(conta,f.storage);assert.ok(ler.ok&&n.ok);
 const visual=aparenciaAprimoramentosWilddraw(conta,inv,f.storage);assert.deepEqual(visual.torso,{nivel:2,encanto:"vitalidade",gemas:[g]});
 assert.ok(!JSON.stringify(visual).includes(id));assert.ok(!JSON.stringify(visual).includes(partida));
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:4,bots:[null],combateV3:true}),j=e.jogadores[0];
 const base=criarLimiar({modo:"expedicao",bioma:"jardim",semente:4,bots:[null],combateV3:true});
 assert.ok(aplicarEquipamentoLocalWilddraw(j,inv,n.niveis,ctx,undefined,ler.bonus,visual));
 assert.ok(aplicarEquipamentoLocalWilddraw(base.jogadores[0],inv,n.niveis,ctx));
 assert.ok(j.teto>=base.jogadores[0].teto+4);
 assert.ok(danoAposEquipamentoWilddraw(j,100,true,ctx)<danoAposEquipamentoWilddraw(base.jogadores[0],100,true,ctx));
 const ranked=criarLimiar({modo:"expedicao",bioma:"jardim",semente:4,bots:[null],combateV3:true});
 assert.equal(aplicarEquipamentoLocalWilddraw(ranked.jogadores[0],inv,n.niveis,{...ctx,ranqueado:true},undefined,ler.bonus,visual),false);
 assert.equal(ranked.jogadores[0].teto,100);
 assert.equal(aplicarEquipamentoLocalWilddraw(j,inv,n.niveis,ctx,undefined,ler.bonus,visual),false);
 const a=atributosPecaAprimoradaWilddraw(fichaEquipamento("gibao-couro")!,2,ler.bonus.get(id));assert.ok(a.vida!>=16);
});
test("desmontagem destrói encanto/gema da peça, preserva gasto e não ressuscita com checkpoint antigo",async()=>{
 const f=fixture(),o=Array.from({length:300},(_,i)=>origem(i,"jardim","elite")).find(o=>itemDeLootWilddraw(o)&&gemaDoSaqueWilddraw(o))!;
 const g=gemaDoSaqueWilddraw(o)!,id=idLootWilddraw(o);await receber(f,o);await reforcar(f,id,2);
 assert.ok((await encantar(f,id,"bastiao",1)).ok);assert.ok((await encaixar(f,id,g,0,2)).ok);
 const velho=lerInventarioWilddraw(conta,f.storage);f.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(velho));
 const saldo=saldoDisponivelAposReforcosWilddraw(conta,f.storage);
 const des=await executarForjaRegionalWilddraw(conta,{operacaoId:op(3),tipo:"desmontar",itemId:id},f.amb);assert.ok(des.ok);
 f.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(velho));
 const a=lerAprimoramentosDaContaWilddraw(conta,f.storage);assert.ok(a.ok&&!a.bonus.has(id)&&!a.visuais.has(id));assert.equal(a.gemas[g],0);
 assert.deepEqual(saldoDisponivelAposReforcosWilddraw(conta,f.storage),saldo);
 assert.ok((await registrarLootProtegidoWilddraw(conta,o,ctx,f.storage,f.lock)).ok);
 const dup=await registrarGemaSaqueWilddraw(conta,o,ctx,f.amb);assert.ok(dup.ok&&dup.status==="duplicado");
 assert.ok(!lerInventarioWilddraw(conta,f.storage).itens.some(i=>i.id===id));
});
test("capacidade: 99 gemas por tipo; baú cheio não duplica e gema exige equipamento coletado",async()=>{
 const f=fixture(),g="rubi",origens:OrigemLootWilddraw[]=[];
 for(let i=0;origens.length<100;i++){const o=origem(i);if(gemaDoSaqueWilddraw(o)===g)origens.push(o);}
 for(let i=0;i<origens.length;i++){
  const a=await receber(f,origens[i]);assert.equal(a.status,i<99?"recebida":"cheio");
 }
 assert.equal(consultarAprimoramentosWilddraw(conta,undefined,f.storage).gemas[g],MAX_GEMA_WILDDRAW);
 const rep=await registrarGemaSaqueWilddraw(conta,origens[99],ctx,f.amb);assert.ok(rep.ok&&rep.status==="duplicado");
 const estado=lerInventarioWilddraw(conta,f.storage);
 for(let n=estado.itens.length;n<480;n++){
  const o={...origem(n),partida:"b".repeat(32)};
  const i:ItemInventario={id:idLootWilddraw(o),ficha:itemDeLootWilddraw(o)!.id,local:n<120?"bolsa":"deposito",favorito:false,origem:o};estado.itens.push(i);
 }
 f.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(estado));
 const novo={...origem(600),partida:"c".repeat(32)};const loot=await registrarLootProtegidoWilddraw(conta,novo,ctx,f.storage,f.lock);assert.ok(!loot.ok&&loot.status==="cheio");
 assert.equal((await registrarGemaSaqueWilddraw(conta,novo,ctx,f.amb)).ok,false);
});
test("falha de escrita, retorno perdido, dois slots concorrentes e manipulação",async()=>{
 const f=fixture(),id="inicio:gibao-couro",o=origem(3),g=gemaDoSaqueWilddraw(o)!;
 await receber(f,o);await reforcar(f,id,2);
 let falha:"antes"|"depois"|null="antes";
 const s={...f.storage,setItem(k:string,v:string){if(k===chaveAprimoramentosWilddraw(conta)&&falha==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveAprimoramentosWilddraw(conta)&&falha==="depois")throw Error("resposta perdida");}};
 const p:PedidoAprimoramentoWilddraw={operacaoId:op(1),tipo:"encaixar",itemId:id,gemaId:g,indice:0};
 assert.equal((await executarAprimoramentoWilddraw(conta,p,{storage:s,lock:f.lock})).ok,false);assert.equal(consultarAprimoramentosWilddraw(conta,id,f.storage).gemas[g],1);
 falha="depois";assert.ok((await executarAprimoramentoWilddraw(conta,p,{storage:s,lock:f.lock})).ok);falha=null;
 const re=await executarAprimoramentoWilddraw(conta,p,{storage:s,lock:f.lock});assert.ok(re.ok&&re.status==="duplicado");
 assert.equal(consultarAprimoramentosWilddraw(conta,id,f.storage).gemas[g],0);
 const raw=f.storage.getItem(chaveAprimoramentosWilddraw(conta))!,bad=JSON.parse(raw);bad.operacoes.at(-1).nivel=5;f.storage.setItem(chaveAprimoramentosWilddraw(conta),JSON.stringify(bad));
 assert.equal(lerAprimoramentosDaContaWilddraw(conta,f.storage).ok,false);
 assert.equal(saldoDisponivelAposReforcosWilddraw(conta,f.storage).ok,false);assert.ok(lerInventarioValidadoWilddraw(conta,f.storage));
});

test("duas abas disputam a mesma gema em encaixes distintos e preservam lugar vazio",async()=>{
 const f=fixture(),o=origem(20),g=gemaDoSaqueWilddraw(o)!,id=idLootWilddraw(o);await receber(f,o);await reforcar(f,id,4);
 const [a,b]=await Promise.all([encaixar(f,id,g,1,1),encaixar(f,id,g,0,2)]);
 assert.ok(a.ok);assert.equal(b.ok,false);assert.equal(consultarAprimoramentosWilddraw(conta,id,f.storage).gemas[g],0);
 assert.ok((await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"equipar",slot:"arco",id},f.storage,f.lock)).ok);
 const vis=aparenciaAprimoramentosWilddraw(conta,undefined,f.storage);assert.deepEqual(vis.arco,{nivel:4,gemas:[null,g]});
 const inv=lerInventarioWilddraw(conta,f.storage),n=niveisReforcosWilddraw(conta,f.storage),ap=lerAprimoramentosDaContaWilddraw(conta,f.storage);assert.ok(n.ok&&ap.ok);
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:4,bots:[null],combateV3:true});
 assert.ok(aplicarEquipamentoLocalWilddraw(e.jogadores[0],inv,n.niveis,ctx,undefined,ap.bonus,vis));
 const snap=(e.jogadores[0] as import("./atributosPermanentesWilddraw.ts").JogadorComEquipamentoWilddraw).equipamentoPermanenteV1!;
 assert.deepEqual(snap.aprimoramentos?.arco,{nivel:4,gemas:[null,g]});
});
test("falha de entrega da gema deixa direito no baú já coletado e retry confirma uma única unidade",async()=>{
 const f=fixture(),o=origem(22),g=gemaDoSaqueWilddraw(o)!;
 assert.ok((await registrarLootProtegidoWilddraw(conta,o,ctx,f.storage,f.lock)).ok);
 let falha:"antes"|"depois"|null="antes";const s={...f.storage,setItem(k:string,v:string){if(k===chaveAprimoramentosWilddraw(conta)&&falha==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveAprimoramentosWilddraw(conta)&&falha==="depois")throw Error("resposta perdida");}};
 assert.equal((await registrarGemaSaqueWilddraw(conta,o,ctx,{storage:s,lock:f.lock})).ok,false);
 assert.equal(consultarAprimoramentosWilddraw(conta,undefined,f.storage).gemas[g],0);
 const loot=await registrarLootProtegidoWilddraw(conta,o,ctx,f.storage,f.lock);assert.ok(loot.ok&&loot.status==="duplicado");
 falha="depois";const r=await registrarGemaSaqueWilddraw(conta,o,ctx,{storage:s,lock:f.lock});assert.ok(r.ok&&r.status==="recebida");
 falha=null;const re=await registrarGemaSaqueWilddraw(conta,o,ctx,{storage:s,lock:f.lock});assert.ok(re.ok&&re.status==="duplicado");
 assert.equal(consultarAprimoramentosWilddraw(conta,undefined,f.storage).gemas[g],1);
});
