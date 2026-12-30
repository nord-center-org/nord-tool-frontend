import test from "node:test";
import assert from "node:assert/strict";
import {perfilClasseWilddraw,classeHibridaValidaWilddraw,registrarClasseDaCampanhaWilddraw,CLASSES_HIBRIDAS_WILDDRAW} from "./classesHibridasWilddraw.ts";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {adquirirEvolucaoWilddraw,lerEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";
import {executarRedistribuicaoWilddraw} from "./redistribuicaoWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw} from "./atributosPermanentesWilddraw.ts";
import {inventarioInicialWilddraw} from "./dadosInventarioWilddraw.ts";
import {criarLimiar,quadroLimiar,expandirQuadroLimiar,potênciaLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
const ctx={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,equilibrioLivreV1:true};
function fixture(){const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);},removeItem:(k:string)=>{dados.delete(k);},key:(i:number)=>[...dados.keys()][i]??null,get length(){return dados.size;}};storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:1000,diamantes:3}));salvarCapituloWilddraw(storage,"1",{...inicioCampanhaWilddraw(1),capitulo:25});return storage;}
function investir(s:ReturnType<typeof fixture>,ids:string[]){for(const id of ids)assert.equal(adquirirEvolucaoWilddraw(1,id,1,s),"adquirido");return lerEvolucaoWilddraw(1,s);}
function partida(nova=true){return criarLimiar({modo:"expedicao",bioma:"jardim",semente:7,sementeCombate:7,bots:[null,null],combateV3:true,classesHibridasV1:nova?true:undefined,equilibrioLivreV1:true});}
test("quatro caminhos, seis híbridos e convergente são derivados de graus realmente adquiridos",()=>{
 const nomes=["corda","vigor","bruma","elo"],esperados=["arco","guardiao","andarilho","vigia"];assert.equal(perfilClasseWilddraw(lerEvolucaoWilddraw(1,fixture())).id,"viajante");
 for(let i=0;i<nomes.length;i++){assert.equal(perfilClasseWilddraw(investir(fixture(),[nomes[i]])).id,esperados[i]);for(let j=i+1;j<nomes.length;j++){const p=perfilClasseWilddraw(investir(fixture(),[nomes[j],nomes[i]]));assert.equal(p.id,esperados[i]+"-"+esperados[j]);assert.ok(p.hibrida);assert.equal(p.caminhos.length,2);}}
 const p=perfilClasseWilddraw(investir(fixture(),nomes));assert.equal(p.id,"convergente");assert.equal(p.caminhos.length,4);assert.equal(Object.keys(CLASSES_HIBRIDAS_WILDDRAW).length,12);assert.equal(classeHibridaValidaWilddraw("inventada"),false);
});
test("classe mista reflete dano e vida realmente adquiridos, sem dar bônus extra nem forçar arma",()=>{
 const e=partida(),j=e.jogadores[0],tree=investir(fixture(),["corda","vigor"]),antes=potênciaLimiar(j,0,true),teto=j.teto;assert.ok(aplicarEquipamentoLocalWilddraw(j,inventarioInicialWilddraw(),new Map(),ctx,tree.bonus));assert.ok(registrarClasseDaCampanhaWilddraw(e,j,tree,true));assert.equal(j.classePerfilV1,"arco-guardiao");assert.equal(j.teto,teto+8+3);assert.ok(Math.abs(potênciaLimiar(j,0,true)-antes*1.052)<1e-8);assert.equal(j.armaV1,undefined);assert.equal(registrarClasseDaCampanhaWilddraw(e,j,tree,true),false);
});
test("mentor redistribui pontos reais e a próxima partida reflete nova classe sem mudar snapshot ativo",async()=>{
 const s=fixture(),e=partida(),j=e.jogadores[0],a=investir(s,["corda","vigor"]);assert.ok(registrarClasseDaCampanhaWilddraw(e,j,a,aplicarEquipamentoLocalWilddraw(j,inventarioInicialWilddraw(),new Map(),ctx,a.bonus)));assert.equal(j.classePerfilV1,"arco-guardiao");
 const p={operacaoId:"00000000000000000000000000000001",epochEsperado:0};const r=await executarRedistribuicaoWilddraw(1,p,{storage:s,lock:async(_chave,fn)=>fn()});assert.ok(r.ok);assert.equal(perfilClasseWilddraw(lerEvolucaoWilddraw(1,s)).id,"viajante");const b=investir(s,["bruma","elo"]),novo=partida(),k=novo.jogadores[0];assert.ok(registrarClasseDaCampanhaWilddraw(novo,k,b,aplicarEquipamentoLocalWilddraw(k,inventarioInicialWilddraw(),new Map(),ctx,b.bonus)));assert.equal(k.classePerfilV1,"andarilho-vigia");assert.equal(j.classePerfilV1,"arco-guardiao");assert.ok(k.a.familiarForte!>0);assert.ok(k.a.esquiva!>0);assert.equal(perfilClasseWilddraw(lerEvolucaoWilddraw(2,s)).id,"viajante");
});
test("save congela classe, quadro só informa o próprio jogador e rejeita classe inválida/legado",()=>{const e=partida(),j=e.jogadores[0],tree=investir(fixture(),["corda","elo"]);assert.ok(registrarClasseDaCampanhaWilddraw(e,j,tree,true));const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.equal(salvo.jogadores[0].classePerfilV1,"arco-vigia");const q=desserializar(quadroLimiar(salvo,0)) as EstadoLimiar;assert.equal(expandirQuadroLimiar(q)?.jogadores[0].classePerfilV1,"arco-vigia");assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(salvo,1)))?.jogadores[0].classePerfilV1,undefined);assert.equal(expandirQuadroLimiar({...q,jogadores:q.jogadores.map(j=>({...j,classePerfilV1:"falsa"}))}),null);assert.equal(expandirQuadroLimiar({...q,tituloEvento:"oficial"}),null);assert.equal(registrarClasseDaCampanhaWilddraw(partida(false),partida(false).jogadores[0],tree,true),false);assert.equal(registrarClasseDaCampanhaWilddraw(e,e.jogadores[1],tree,false),false);});
