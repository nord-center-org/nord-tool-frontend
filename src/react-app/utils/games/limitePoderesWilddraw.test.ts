import assert from "node:assert/strict";
import {test} from "node:test";
import {CARTAS_LIMIAR,CARTA_LIMIAR} from "./cartasLimiar.ts";
import {CLASSIFICACAO_PODERES_WILDDRAW,classePoderWilddraw,familiasAtivasWilddraw,permitePoderNoLimiteWilddraw,LIMITE_FAMILIAS_ATIVAS_WILDDRAW} from "./limitePoderesWilddraw.ts";
import {criarLimiar,aplicarCartaLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {poolEvolucaoPoderWilddraw} from "./evolucaoPoderWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
const SEIS=["espelho","erosao","constelacao","espectro","obrasa","regente"];
function partida(nova=true,seed=71){const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null,null],fluxoV2:true,combateV3:true,evolucaoPoderV1:true,raridadePoderV1:true,limiteAtivosV1:nova?true:undefined});e.ofertas={};return e;}
function escolher(e:EstadoLimiar,id:string){e.ofertas[0]={id:e.sequência++,fonte:"nível",cartas:[id]};return aplicarCartaLimiar(e,e.jogadores[0],id);}
function lotar(e:EstadoLimiar){for(const id of SEIS)assert.ok(escolher(e,id),id);assert.equal(familiasAtivasWilddraw(e.jogadores[0].cartas).length,6);}
test("100 cartas explicitamente classificadas e evolucoes preservam a classe",()=>{
 assert.deepEqual(Object.keys(CLASSIFICACAO_PODERES_WILDDRAW).sort(),CARTAS_LIMIAR.map(c=>c.id).sort());
 for(const c of CARTAS_LIMIAR)assert.ok(classePoderWilddraw(c.id),c.id);
 assert.equal(classePoderWilddraw("evo:rocha-caca"),"passivo");assert.equal(classePoderWilddraw("solalto"),"elementos");assert.equal(classePoderWilddraw("inventada"),undefined);
});
test("seis familias distintas, bloqueia a setima no motor e permite aumentos das existentes",()=>{
 const e=partida(),j=e.jogadores[0];lotar(e);const antes=JSON.stringify(j.a);assert.ok(!escolher(e,"trilha"));assert.ok(!escolher(e,"solalto"));assert.equal(JSON.stringify(j.a),antes);assert.ok(!j.infusões.length);
 assert.ok(escolher(e,"dança"));assert.ok(escolher(e,"pgelo"));assert.ok(escolher(e,"ogelo"));assert.equal(familiasAtivasWilddraw(j.cartas).length,LIMITE_FAMILIAS_ATIVAS_WILDDRAW);assert.ok(j.familiares.length>=2);assert.ok(j.órbitas.length>=4);
});
test("passivos sem limite global e ramos de evolucao de Q34 continuam aceitos",()=>{
 const e=partida(),j=e.jogadores[0];lotar(e);for(const id of ["quartzo","bigorna","raizfund","janela","sangue","nutre","dado","recipiente","rocha","rocha"])assert.ok(escolher(e,id),id);
 assert.ok(escolher(e,"evo:rocha-caca"));assert.equal(j.cartas.filter(x=>classePoderWilddraw(x)==="passivo").length,11);assert.equal(j.evolucoesPoderV1?.rocha,"rocha-caca");assert.equal(familiasAtivasWilddraw(j.cartas).length,6);
});
test("sorteio real de 60 sementes continua com tres cartas permitidas, inclusive faixa rara e guardiao",()=>{
 for(let i=1;i<=60;i++){const e=partida(true,i),j=e.jogadores[0];lotar(e);j.fila=1;assert.ok(escolher(e,"rocha"));const o=e.ofertas[0];assert.equal(o.cartas.length,3);assert.equal(new Set(o.cartas).size,3);assert.ok(o.cartas.every(c=>permitePoderNoLimiteWilddraw(j.cartas,c)));
  delete e.ofertas[0];j.filaGuardiaoV1=1;passoLimiar(e,[V,V]);assert.equal(e.ofertas[0].fonte,"guardiao");assert.ok(e.ofertas[0].cartas.every(c=>permitePoderNoLimiteWilddraw(j.cartas,c)));assert.ok(e.ofertas[0].cartas.some(c=>CARTA_LIMIAR[c]?.raro>=2));
 }
 const e=partida(),j=e.jogadores[0];lotar(e);const pool=poolEvolucaoPoderWilddraw(j,3,3,c=>permitePoderNoLimiteWilddraw(j.cartas,c));assert.ok(pool.every(c=>permitePoderNoLimiteWilddraw(j.cartas,c.id)));
});
test("oferta pendente invalida e higienizada antes de qualquer selecao",()=>{
 const e=partida(),j=e.jogadores[0];lotar(e);e.ofertas[0]={id:77,fonte:"nível",cartas:["trilha","rocha","vento","rocha"]};j.índice=0;passoLimiar(e,[V,V]);assert.deepEqual(e.ofertas[0].cartas,["rocha"]);assert.ok(escolher(e,"rocha"));
});
test("save, quadro proprio e oferta maliciosa, modos antigos e oficiais sem alteracao",()=>{
 const e=partida();lotar(e);const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.ok(!escolher(salvo,"trilha"));delete salvo.ofertas[0];const q=desserializar(quadroLimiar(salvo,0)) as EstadoLimiar;assert.equal(expandirQuadroLimiar(q)?.limiteAtivosV1,true);assert.equal(familiasAtivasWilddraw(expandirQuadroLimiar(q)!.jogadores[0].cartas).length,6);
 assert.equal(familiasAtivasWilddraw(expandirQuadroLimiar(desserializar(quadroLimiar(salvo,1)))!.jogadores[0].cartas).length,0);assert.equal(expandirQuadroLimiar({...q,ofertas:{0:{id:1,fonte:"nível",cartas:["trilha"]}}}),null);
 const legado=partida(false);lotar(legado);assert.ok(escolher(legado,"trilha"));for(const modo of ["arena","surto","selo"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,limiteAtivosV1:true,bots:[null]}).limiteAtivosV1,undefined);
});
