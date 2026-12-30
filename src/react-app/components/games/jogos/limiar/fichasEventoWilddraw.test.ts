import {test} from "node:test";
import assert from "node:assert/strict";
import {iniciarFixtureTreinoFicha,simularTreino} from "./treinoFichasWilddraw.fixture.ts";
import {configurarTreinoFichasWilddraw,provaTreinoFichasWilddraw,cancelarTreinoFichasWilddraw} from "./treinoFichasMotorWilddraw.ts";
import {gerarPedidoTreinoEventoWilddraw} from "./eventosWilddraw.ts";
import {registrarFichaTreinoWilddraw,recuperarFichasPendentesWilddraw,consultarFichasEventoWilddraw,executarTrocaFichaEventoWilddraw,chaveFichasEventoWilddraw} from "./fichasEventoWilddraw.ts";
import {lerLedgerFichasEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw,chaveForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {lerCosmeticoCristalinoWilddraw,equiparCosmeticoCristalinoWilddraw} from "./bazarCristalinoWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {atributosEquipadosWilddraw,lerInventarioWilddraw,lerInventarioValidadoWilddraw} from "./dadosInventarioWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {criarLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
const mensal="mensal-2026-12",festival="festival-lanternas-2026",id=(n:number)=>n.toString(16).padStart(32,"0"),data=(d:number)=>new Date("2026-12-"+String(d).padStart(2,"0")+"T12:00:00Z");
function fixture(){
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem(k:string,v:string){dados.set(k,v);},removeItem(k:string){dados.delete(k);},key:(i:number)=>[...dados.keys()][i]??null,get length(){return dados.size;}};
 let fila:Promise<unknown>=Promise.resolve();const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(1));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:100,diamantes:7}));
 const amb={storage,lock};
 const ganhar=async (edicao:string,d:number,n:number)=>registrarFichaTreinoWilddraw(1,simularTreino(iniciarFixtureTreinoFicha(edicao,data(d),id(n))),amb);
 const saldo=(edicao:string,d=23)=>consultarFichasEventoWilddraw(1,data(d),storage).edicoes.find(e=>e.edicao===edicao)?.saldo;
 const troca=(edicao:string,produtoId:string,d:number,n:number)=>executarTrocaFichaEventoWilddraw(1,{operacaoId:id(n),edicao,produtoId,dia:"2026-12-"+String(d).padStart(2,"0")},{...amb,agora:()=>data(d)});
 return {dados,storage,amb,ganhar,saldo,troca};
}
test("calendário oficial Brasília, seed sazonal e treino solo real com dois resultados naturais",async()=>{
 const f=fixture();assert.equal(gerarPedidoTreinoEventoWilddraw(mensal,new Date("2027-01-01T03:00:00Z")),undefined);
 const p=gerarPedidoTreinoEventoWilddraw(festival,new Date("2027-01-06T12:00:00Z"))!;assert.equal(p.evento?.semente,3274318860);assert.equal(p.evento?.limite,5);
 assert.equal(gerarPedidoTreinoEventoWilddraw(festival,new Date("2027-01-07T03:00:00Z")),undefined);
 const a=simularTreino(iniciarFixtureTreinoFicha(mensal,data(23),id(1))),b=simularTreino(iniciarFixtureTreinoFicha(festival,data(23),id(2)));
 const provaA=provaTreinoFichasWilddraw(a)!,provaB=provaTreinoFichasWilddraw(b)!;assert.ok(provaA.fases>=2&&provaA.abates>=12&&!provaA.vitoria&&a.jogadores[0].hp===0);assert.ok(provaB.vitoria&&provaB.fases===5&&b.jogadores[0].hp>0);
 assert.equal(await registrarFichaTreinoWilddraw(1,a,f.amb),"recebida");assert.equal(await registrarFichaTreinoWilddraw(1,b,f.amb),"recebida");assert.equal(f.saldo(mensal),1);assert.equal(f.saldo(festival),1);
 const c=saldoDisponivelAposReforcosWilddraw(1,f.storage);assert.ok(c.ok);assert.deepEqual(c.saldo,{moedas:100,diamantes:7});
 assert.ok(consultarFichasEventoWilddraw(1,data(23),f.storage).edicoes.every(e=>e.recebeuHoje));
});
test("uma por edição/dia e abas concorrentes, repetição de prova não concede de novo",async()=>{
 const f=fixture(),a=simularTreino(iniciarFixtureTreinoFicha(mensal,data(22),id(1))),b=simularTreino(iniciarFixtureTreinoFicha(mensal,data(22),id(2)));
 const r=await Promise.all([registrarFichaTreinoWilddraw(1,a,f.amb),registrarFichaTreinoWilddraw(1,b,f.amb)]);
 assert.equal(r.filter(s=>s==="recebida").length,1);assert.equal(r.filter(s=>s==="duplicada").length,1);
 assert.equal(await registrarFichaTreinoWilddraw(1,a,f.amb),"duplicada");assert.equal(f.saldo(mensal,22),1);
 assert.equal(await f.ganhar(mensal,23,3),"recebida");assert.equal(f.saldo(mensal),2);
 const raw=JSON.parse(f.storage.getItem(chaveFichasEventoWilddraw(1))!);raw.operacoes.push({...raw.operacoes[0],id:id(9)});f.storage.setItem(chaveFichasEventoWilddraw(1),JSON.stringify(raw));assert.equal(lerLedgerFichasEventoWilddraw(1,f.storage).ok,false);
});
test("cancelamento, clone/save, preview, bot, ranking e fim fora do dia não emitem ficha",async()=>{
 const f=fixture(),a=iniciarFixtureTreinoFicha(mensal,data(23),id(1));assert.equal(await registrarFichaTreinoWilddraw(1,a,f.amb),"invalida");cancelarTreinoFichasWilddraw(a);simularTreino(a);assert.equal(provaTreinoFichasWilddraw(a),undefined);
 const p=gerarPedidoTreinoEventoWilddraw(mensal,data(23))!;
 for(const kind of ["previa","rank","bot","espelho","oficial"]){
  const e=criarLimiar({modo:p.modo,bioma:p.bioma!,semente:p.evento!.semente!,sementeCombate:p.evento!.semente!,evento:p.evento,bots:[kind==="bot"?"medio":null],fluxoV2:true,combateV3:true});
  const ctx={conta:1,partida:id(2),local:0,previa:kind==="previa",ranqueado:kind==="rank",privada:kind==="espelho"};
  assert.equal(configurarTreinoFichasWilddraw(e,kind==="oficial"?{...p.evento!,treinoEvento:undefined}:p.evento,ctx,()=>data(23)),false);
 }
 let corrente=data(23);const b=iniciarFixtureTreinoFicha(mensal,corrente,id(3),()=>corrente);corrente=data(24);simularTreino(b);assert.equal(provaTreinoFichasWilddraw(b),undefined);
 const c=simularTreino(iniciarFixtureTreinoFicha(mensal,data(23),id(4)));
 const restaurado=decodificarEstadoNativo(codificarEstadoNativo(c)) as typeof c;assert.equal(provaTreinoFichasWilddraw(restaurado),undefined);
 const quadro=quadroLimiar(c,0);assert.ok(!String(quadro).includes(id(4)));const espelho=expandirQuadroLimiar(desserializar(quadro))!;assert.equal(provaTreinoFichasWilddraw(espelho),undefined);
 assert.equal(await registrarFichaTreinoWilddraw(1,restaurado,f.amb),"invalida");assert.equal(f.saldo(mensal),0);
});
test("duas fichas compram cosmético temático único; saldo arquivo e posse após edição acabar",async()=>{
 const f=fixture(),c="cosmetico-insignia-mensal";const antes=atributosEquipadosWilddraw(lerInventarioWilddraw(1,f.storage));
 assert.equal((await equiparCosmeticoCristalinoWilddraw(1,c,f.amb)).ok,false);
 assert.equal(await f.ganhar(mensal,22,1),"recebida");assert.equal(await f.ganhar(mensal,23,2),"recebida");
 const r=await f.troca(mensal,c,23,3);assert.ok(r.ok);assert.equal(f.saldo(mensal),0);assert.ok((await f.troca(mensal,c,23,3)).ok);
 assert.equal((await f.troca(mensal,c,23,4)).ok,false);assert.ok((await equiparCosmeticoCristalinoWilddraw(1,c,f.amb)).ok);
 assert.equal(lerCosmeticoCristalinoWilddraw(1,f.storage),c);assert.deepEqual(atributosEquipadosWilddraw(lerInventarioWilddraw(1,f.storage)),antes);
 const q=consultarFichasEventoWilddraw(1,new Date("2027-01-12T12:00:00Z"),f.storage);assert.equal(q.edicoes.find(e=>e.edicao===mensal)?.ativa,false);assert.ok(q.ofertas.some(o=>o.produtoId===c&&o.possui&&!o.podeTrocar));
 assert.ok((await equiparCosmeticoCristalinoWilddraw(1,null,f.amb)).ok);assert.ok((await equiparCosmeticoCristalinoWilddraw(1,c,f.amb)).ok);
 assert.equal(lerCosmeticoCristalinoWilddraw(2,f.storage),undefined);
});
test("troca material atômica usa ficha, estoque diário e insumos de fabricação, sem débito moeda/diamante",async()=>{
 const f=fixture();for(let n=0;n<4;n++)assert.equal(await f.ganhar(mensal,20+n,10+n),"recebida");
 const material="fragmento:jardim";assert.ok((await f.troca(mensal,material,23,20)).ok);assert.ok((await f.troca(mensal,material,23,21)).ok);
 assert.equal((await f.troca(mensal,material,23,22)).ok,false);
 assert.ok((await f.troca(mensal,"sucata-comum",23,23)).ok);assert.ok((await f.troca(mensal,"sucata-comum",23,23)).ok);assert.equal(f.saldo(mensal),1);
 const forja=consultarForjaRegionalWilddraw(1,f.storage,data(23));assert.equal(forja.materiais[material],2);assert.equal(forja.materiais["sucata-comum"],1);
 f.storage.setItem("nord:wilddraw:descoberta:v1:1:biomas:jardim","1");for(const m of FICHAS_BESTIARIO.jardim.slice(0,3))f.storage.setItem("nord:wilddraw:descoberta:v1:1:mobs:jardim:"+m.id,"1");
 assert.ok((await executarForjaRegionalWilddraw(1,{operacaoId:id(24),tipo:"fabricar",receitaId:"regional-v1:jardim"},f.amb)).ok);
 const c=saldoDisponivelAposReforcosWilddraw(1,f.storage);assert.ok(c.ok);assert.deepEqual(c.saldo,{moedas:100,diamantes:7});
 assert.equal(f.saldo(mensal),1);assert.equal(consultarForjaRegionalWilddraw(1,f.storage,data(23)).materiais[material],0);
 const q=consultarFichasEventoWilddraw(1,data(23),f.storage);assert.equal(q.historico.filter(v=>v.tipo==="troca").length,3);
 // Recuperação de conta alheia não cria materiais nem peças.
 f.storage.setItem(chaveForjaRegionalWilddraw(2),f.storage.getItem(chaveForjaRegionalWilddraw(1))!);assert.equal(lerInventarioValidadoWilddraw(2,f.storage),null);
});
test("falhas e recarga de pendência válida, resposta perdida e abuso na troca",async()=>{
 const f=fixture(),e=simularTreino(iniciarFixtureTreinoFicha(mensal,data(22),id(1)));let falha:"antes"|"depois"|null="antes";
 const storage={...f.storage,get length(){return f.storage.length;},setItem(k:string,v:string){if(k===chaveFichasEventoWilddraw(1)&&falha==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveFichasEventoWilddraw(1)&&falha==="depois")throw Error("retorno");}};
 assert.equal(await registrarFichaTreinoWilddraw(1,e,{...f.amb,storage}),"falha");assert.equal(f.saldo(mensal),0);
 falha="depois";await recuperarFichasPendentesWilddraw(1,{...f.amb,storage});falha=null;assert.equal(f.saldo(mensal),1);
 await recuperarFichasPendentesWilddraw(1,f.amb);assert.equal(f.saldo(mensal),1);
 let f2:"antes"|"depois"|null="antes";const s2={...f.storage,get length(){return f.storage.length;},setItem(k:string,v:string){if(k===chaveForjaRegionalWilddraw(1)&&f2==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveForjaRegionalWilddraw(1)&&f2==="depois")throw Error("retorno");}};
 const p={operacaoId:id(2),edicao:mensal,produtoId:"fragmento:jardim",dia:"2026-12-23"},amb={...f.amb,storage:s2,agora:()=>data(23)};
 assert.equal((await executarTrocaFichaEventoWilddraw(1,p,amb)).ok,false);assert.equal(f.saldo(mensal),1);
 f2="depois";assert.ok((await executarTrocaFichaEventoWilddraw(1,p,amb)).ok);f2=null;assert.ok((await executarTrocaFichaEventoWilddraw(1,p,amb)).ok);
 assert.equal(f.saldo(mensal),0);assert.equal(consultarForjaRegionalWilddraw(1,f.storage,data(23)).materiais["fragmento:jardim"],1);
 assert.equal((await f.troca(mensal,"cosmetico-insignia-mensal",23,4)).ok,false);
});

test("troca concorrente entre cosmético e material disputa mesma ficha; edição encerrada não resgata",async()=>{
 const f=fixture();assert.equal(await f.ganhar(mensal,22,1),"recebida");assert.equal(await f.ganhar(mensal,23,2),"recebida");
 const [a,b]=await Promise.all([f.troca(mensal,"cosmetico-insignia-mensal",23,3),f.troca(mensal,"fragmento:jardim",23,4)]);
 assert.ok(a.ok&&!b.ok);assert.equal(f.saldo(mensal),0);
 const p={operacaoId:id(5),edicao:mensal,produtoId:"fragmento:jardim",dia:"2027-01-07"};
 assert.equal((await executarTrocaFichaEventoWilddraw(1,p,{...f.amb,agora:()=>new Date("2027-01-07T12:00Z")})).ok,false);
 assert.equal((await executarTrocaFichaEventoWilddraw(1,{...p,operacaoId:id(3),produtoId:"cosmetico-insignia-mensal",dia:"2026-12-23"},{...f.amb,agora:()=>new Date("2027-01-07T12:00Z")})).ok,true);
});
