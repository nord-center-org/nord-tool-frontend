import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,aplicarCartaLimiar,type EstadoLimiar} from "./limiar.ts";
import {CARTA_LIMIAR,CARTAS_LIMIAR} from "./cartasLimiar.ts";
import {classePoderWilddraw} from "./limitePoderesWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {sortearRaridadePoderWilddraw} from "./raridadePoderWilddraw.ts";
const RAIZ=71;
function partida(sementeCombate:number){return criarLimiar({modo:"expedicao",bioma:"jardim",semente:RAIZ,sementeCombate,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,raridadePoderV1:true,evolucaoPoderV1:true,limiteAtivosV1:true});}
function proxima(e:EstadoLimiar,id="rocha"){const j=e.jogadores[0];j.fila=1;e.ofertas[0]={id:e.sequência++,fonte:"nível",cartas:[id]};assert.ok(aplicarCartaLimiar(e,j,id));return [...e.ofertas[0].cartas];}
test("mesmo capítulo mantém terreno, 128 sementes novas variam as escolhas iniciais reais",()=>{
 const trios=new Set<string>(),familias=new Set<string>(),raridades=new Set<number>();
 for(let seed=1;seed<=128;seed++){const a=partida(seed),b=partida(seed),cartas=a.ofertas[0].cartas;assert.equal(a.sementeTerreno,RAIZ);assert.deepEqual(cartas,b.ofertas[0].cartas);assert.equal(cartas.length,3);assert.equal(new Set(cartas).size,3);trios.add(cartas.join("|"));for(const id of cartas){assert.ok(CARTA_LIMIAR[id]);raridades.add(CARTA_LIMIAR[id].raro);familias.add(classePoderWilddraw(id)!);}}
 assert.ok(trios.size>110);assert.equal(raridades.size,4);assert.ok(familias.size>=9);
});
test("arma equipada não direciona a próxima oferta quando raridades e elegibilidade coincidem",()=>{
 for(let seed=1;seed<=80;seed++){const arco=partida(seed),cajado=partida(seed),malho=partida(seed);cajado.jogadores[0].armaV1="cajado";malho.jogadores[0].armaV1="martelo-pesado";const a=proxima(arco);assert.deepEqual(proxima(cajado),a);assert.deepEqual(proxima(malho),a);}
});
test("save automático conserva a oferta pendente e os próximos sorteios do mesmo RNG",()=>{
 const a=partida(91),salvo=decodificarEstadoNativo(codificarEstadoNativo(a)) as EstadoLimiar;assert.deepEqual(salvo.ofertas[0].cartas,a.ofertas[0].cartas);for(let i=0;i<5;i++){const cartas=a.ofertas[0].cartas;assert.deepEqual(salvo.ofertas[0].cartas,cartas);const id=cartas[0];a.jogadores[0].fila=1;salvo.jogadores[0].fila=1;assert.ok(aplicarCartaLimiar(a,a.jogadores[0],id));assert.ok(aplicarCartaLimiar(salvo,salvo.jogadores[0],id));assert.deepEqual(salvo.ofertas[0].cartas,a.ofertas[0].cartas);}
});
test("mesma raridade não recebe peso extra por família; sorte mantém apenas o peso de raridade escolhido",()=>{
 const comuns=CARTAS_LIMIAR.filter(c=>c.raro===0);const a=comuns.find(c=>classePoderWilddraw(c.id)==="passivo")!,b=comuns.find(c=>classePoderWilddraw(c.id)==="trilha")!,c=comuns.find(c=>classePoderWilddraw(c.id)==="familiares")!;
 const pool=[a,b,c],ctx={nivel:10,capitulo:9,onda:3,sorte:1,fonte:"nível"};const freq=new Map<string,number>();for(let i=0;i<300;i++){const id=sortearRaridadePoderWilddraw(pool,ctx,()=> (i+.5)/300)[0];freq.set(id,(freq.get(id)??0)+1);}for(const p of pool)assert.equal(freq.get(p.id),100);
});
