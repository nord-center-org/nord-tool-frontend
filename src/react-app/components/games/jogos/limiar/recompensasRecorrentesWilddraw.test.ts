import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar} from "../../../../utils/games/limiar.ts";
import {simularTreino} from "./treinoFichasWilddraw.fixture.ts";
import {SENTINELA_WILDDRAW} from "./eventosWilddraw.ts";
import {consultarRecorrentesWilddraw,registrarVisitaRecorrentesWilddraw,configurarRecorrentesWilddraw,registrarPartidaRecorrentesWilddraw,cancelarRecorrentesWilddraw,recuperarRecorrentesWilddraw,lerLedgerRecorrentesWilddraw,chaveRecorrentesWilddraw,diaRecorrentesWilddraw,semanaRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
import {cotarWilddraw} from "./cotacoesWilddraw.ts";
import {executarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {type LockEconomiaWilddraw,chaveEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
const dia=(s:string)=>new Date(s+"T16:00Z"),id=(n:number)=>n.toString(16).padStart(32,"0");
function fixture(){const m=new Map<string,string>();const storage={getItem:(k:string)=>m.get(k)??null,setItem(k:string,v:string){m.set(k,v);},removeItem(k:string){m.delete(k);},key:(i:number)=>[...m.keys()][i]??null,get length(){return m.size;}};let fila:Promise<unknown>=Promise.resolve();const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.ok([chaveEconomiaWilddraw(1),chaveEconomiaWilddraw(2)].includes(nome));const p=fila.then(fn);fila=p.catch(()=>{});return p;};storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:100,diamantes:7}));return {storage,lock,m};}
const contexto={conta:1,local:0,previa:false,ranqueado:false,privada:false,evento:true,sentinela:true};
function criar(n:number,bioma="jardim"){const e=criarLimiar({modo:"surto",bioma:bioma as "jardim",semente:n,sementeCombate:n,evento:SENTINELA_WILDDRAW,bots:[null],fluxoV2:true,combateV3:true,sentinelaDefesaV1:true,terrenoProcedural:true,campoNovo:true});e.idPartidaSaldo=id(n);return e;}
function partida(n:number,quando:Date,bioma="jardim"){const e=criar(n,bioma);assert.ok(configurarRecorrentesWilddraw(e,contexto,()=>quando));simularTreino(e,8000);assert.ok((e.jogadores[0].abates??0)>=1&&e.passo>=1200,`run ${n}: ${e.passo} ticks, ${e.jogadores[0].abates} abates`);return e;}
test("Brasilia vira no horario certo, entrada e premios diurnos/ausencias sem multa",async()=>{const f=fixture();assert.equal(diaRecorrentesWilddraw(new Date("2026-12-24T02:59Z")),"2026-12-23");assert.equal(diaRecorrentesWilddraw(new Date("2026-12-24T03:00Z")),"2026-12-24");assert.equal(semanaRecorrentesWilddraw("2026-12-27"),"2026-12-21");assert.equal(semanaRecorrentesWilddraw("2026-12-28"),"2026-12-28");const a={...f,agora:()=>dia("2026-12-23")};await Promise.all([registrarVisitaRecorrentesWilddraw(1,a),registrarVisitaRecorrentesWilddraw(1,a)]);assert.equal(consultarRecorrentesWilddraw(1,dia("2026-12-23"),f.storage).moedas,10);await registrarVisitaRecorrentesWilddraw(1,{...f,agora:()=>dia("2027-01-07")});const q=consultarRecorrentesWilddraw(1,dia("2027-01-07"),f.storage);assert.equal(q.moedas,20);assert.ok(q.visita&&q.diarias.every(m=>m.atual===0));const s=saldoDisponivelAposReforcosWilddraw(1,f.storage);assert.ok(s.ok&&s.saldo.moedas===120&&s.saldo.diamantes===7);assert.equal(consultarRecorrentesWilddraw(2,dia("2027-01-07"),f.storage).moedas,0);});
test("marcos de combate solo reais geram progresso real e recompensas diarias, semanais e conquistas",async()=>{const f=fixture();const d=dia("2026-12-23");for(const [n,b] of [[101,"jardim"],[102,"geada"],[103,"eclipse"]] as const){const e=partida(n,d,b);const a=await registrarPartidaRecorrentesWilddraw(1,e,f);assert.equal(a,"recebida");assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"recebida");}const q=consultarRecorrentesWilddraw(1,d,f.storage);assert.ok(q.diarias[0].recebida&&q.semanais[0].recebida&&q.conquistas[2].recebida);assert.equal(q.conquistas[1].atual,3);assert.ok(q.moedas>=80);const saldo=saldoDisponivelAposReforcosWilddraw(1,f.storage);assert.ok(saldo.ok&&saldo.saldo.moedas===100+q.moedas&&saldo.saldo.diamantes===7);assert.equal(consultarRecorrentesWilddraw(1,dia("2026-12-28"),f.storage).semanais[0].atual,0);assert.equal(consultarRecorrentesWilddraw(1,dia("2026-12-28"),f.storage).conquistas[2].recebida,true);});
test("nenhuma prova para previa, evento, ranking, clone, bot ou abandono",async()=>{const f=fixture();for(const extra of [{previa:true},{ranqueado:true},{privada:true},{sentinela:false},{local:1}]){const e=criar(11);assert.equal(configurarRecorrentesWilddraw(e,{...contexto,...extra}),false);assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"sem-prova");}const e=criar(12);assert.ok(configurarRecorrentesWilddraw(e,contexto));cancelarRecorrentesWilddraw(e);simularTreino(e,20000);assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"sem-prova");assert.equal(consultarRecorrentesWilddraw(1,new Date(),f.storage).moedas,0);});
test("falha antes da escrita recupera pendencia uma vez e resposta perdida nao duplica",async()=>{const f=fixture(),d=dia("2026-12-23"),e=partida(104,d);let falha=true;const storage={...f.storage,get length(){return f.storage.length;},setItem(k:string,v:string){if(k===chaveRecorrentesWilddraw(1)&&falha)throw Error("quota");f.storage.setItem(k,v);}};assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,{...f,storage}),"falha");assert.equal(consultarRecorrentesWilddraw(1,d,f.storage).moedas,0);falha=false;await recuperarRecorrentesWilddraw(1,{...f,storage});const n=consultarRecorrentesWilddraw(1,d,f.storage).moedas;assert.ok(n>0);await recuperarRecorrentesWilddraw(1,{...f,storage});assert.equal(consultarRecorrentesWilddraw(1,d,f.storage).moedas,n);});

test("a mesma partida infinita atualiza o marco sem criar nova partida e chefe real vale vitoria",async()=>{const f=fixture(),d=dia("2026-12-23"),e=partida(105,d);assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"recebida");const antes=consultarRecorrentesWilddraw(1,d,f.storage);simularTreino(e,24000);assert.ok(e.chefes>0,`chefes reais: ${e.chefes}`);assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"recebida");const depois=consultarRecorrentesWilddraw(1,d,f.storage);assert.equal(depois.conquistas[1].atual,1);assert.ok(depois.semanais[2].recebida&&depois.moedas>=antes.moedas);assert.equal(lerLedgerRecorrentesWilddraw(1,f.storage)?.registros.length,1);});
test("recompensa paga compra verdadeira com saldo comum; ledger corrompido nao cria moedas",async()=>{const f=fixture(),d=dia("2026-12-23"),q=cotarWilddraw(1,"arco-freixo","moedas",d,f.storage)!;f.storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:q.final-10,diamantes:7}));const amb={...f,agora:()=>d};const p={operacaoId:id(555),tipo:"compra" as const,produto:"arco-freixo",dia:"2026-12-23",cotacao:q};assert.equal((await executarLojaWilddraw(1,p,amb)).ok,false);await registrarVisitaRecorrentesWilddraw(1,amb);assert.ok((await executarLojaWilddraw(1,p,amb)).ok);const s=saldoDisponivelAposReforcosWilddraw(1,f.storage);assert.ok(s.ok&&s.saldo.moedas===0&&s.saldo.diamantes===7);const l=lerLedgerRecorrentesWilddraw(1,f.storage)!;f.storage.setItem(chaveRecorrentesWilddraw(1),JSON.stringify({v:1,registros:[...l.registros,...l.registros]}));assert.equal(consultarRecorrentesWilddraw(1,d,f.storage).ok,false);assert.equal(consultarRecorrentesWilddraw(1,d,f.storage).moedas,0);});
test("retorno após semanas conserva progresso acumulado, recompensas e metas sem prazo",async()=>{
 const f=fixture(),inicio=dia("2026-12-23"),retorno=dia("2027-01-07");
 await registrarVisitaRecorrentesWilddraw(1,{...f,agora:()=>inicio});
 const e=partida(106,inicio);assert.equal(await registrarPartidaRecorrentesWilddraw(1,e,f),"recebida");
 const antes=consultarRecorrentesWilddraw(1,inicio,f.storage);
 assert.equal(antes.retorno.deVolta,false);assert.equal(antes.retorno.partidas,1);assert.ok(antes.retorno.abates>0);
 const ausente=consultarRecorrentesWilddraw(1,retorno,f.storage);
 assert.ok(ausente.retorno.deVolta);assert.equal(ausente.moedas,antes.moedas);
 assert.deepEqual(ausente.conquistas,antes.conquistas);assert.ok(ausente.diarias.every(m=>m.atual===0));
 await Promise.all(Array.from({length:3},()=>registrarVisitaRecorrentesWilddraw(1,{...f,agora:()=>retorno})));
 const depois=consultarRecorrentesWilddraw(1,retorno,f.storage);
 assert.ok(depois.retorno.deVolta&&depois.visita);assert.equal(depois.moedas,antes.moedas+10);
 assert.equal(depois.retorno.visitas,2);assert.equal(depois.retorno.partidas,1);assert.equal(depois.retorno.abates,antes.retorno.abates);
 assert.deepEqual(depois.conquistas,antes.conquistas);
 const novo=partida(107,retorno);assert.equal(await registrarPartidaRecorrentesWilddraw(1,novo,f),"recebida");
 const final=consultarRecorrentesWilddraw(1,retorno,f.storage);
 assert.equal(final.retorno.partidas,2);assert.ok(final.retorno.abates>antes.retorno.abates);assert.equal(final.conquistas[1].atual,2);
 assert.equal(consultarRecorrentesWilddraw(2,retorno,f.storage).retorno.partidas,0);
});
test("uma jornada ontem, primeira visita ou data futura não dispararam retorno após ausência",async()=>{
 const f=fixture(),hoje=dia("2027-01-07");
 assert.equal(consultarRecorrentesWilddraw(1,hoje,f.storage).retorno.deVolta,false);
 for(const d of ["2027-01-06","2027-02-01"])await registrarVisitaRecorrentesWilddraw(1,{...f,agora:()=>dia(d)});
 assert.equal(consultarRecorrentesWilddraw(1,hoje,f.storage).retorno.deVolta,false);
 assert.equal(consultarRecorrentesWilddraw(undefined,hoje,f.storage).ok,false);
});
