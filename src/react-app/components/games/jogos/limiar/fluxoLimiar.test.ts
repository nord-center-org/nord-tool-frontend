import {test} from "node:test";
import assert from "node:assert/strict";
import { aplicarCartaLimiar, criarLimiar, passoLimiar, type EstadoLimiar, type ModoLimiar } from "../../../../utils/games/limiar.ts";
import { modoEfetivo } from "../../../../utils/games/registroJogos.ts";
import { resumoObjetivoLimiar } from "../../../../utils/games/objetivosLimiar.ts";
import { mapaDaPartidaWilddraw } from "./mapaPartidaWilddraw.ts";

const criar=(modo:ModoLimiar,bots:(null|"facil")[]=[null])=>
  criarLimiar({modo,bioma:"jardim",semente:3537,terrenoProcedural:true,campoNovo:true,fluxoV2:true,bots});
const entrar=(e:EstadoLimiar)=>{
  for(const j of e.jogadores)while(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);
  passoLimiar(e,[]);
  assert.equal(e.fase,"batalha");
};
test("não aplica upgrade por tempo e espera todos os jogadores humanos",()=>{
  const e=criar("arena",[null,null]);
  const [x,y]=e.jogadores;
  for(let i=0;i<1500;i++)passoLimiar(e,[]);
  assert.equal(e.fase,"ofertas");
  assert.equal(e.passo,0);
  assert.equal(x.cartas.length,0);
  aplicarCartaLimiar(e,x,e.ofertas[x.id].cartas[1]);
  passoLimiar(e,[]);
  assert.equal(e.fase,"ofertas");
  aplicarCartaLimiar(e,y,e.ofertas[y.id].cartas[2]);
  passoLimiar(e,[]);
  assert.equal(e.fase,"batalha");
});
test("upgrade no meio da batalha pausa os inimigos e o relógio",()=>{
  const e=criar("selo");
  const oferta=e.ofertas[0];
  entrar(e);
  e.ofertas[0]={...oferta,fonte:"nível"};
  const [m]=e.monstros;
  const estado={tempo:e.relógio,x:m.x,y:m.y,passo:e.passo};
  for(let i=0;i<900;i++)passoLimiar(e,[]);
  assert.ok(e.ofertas[0]);
  assert.deepEqual({tempo:e.relógio,x:m.x,y:m.y,passo:e.passo},estado);
  aplicarCartaLimiar(e,e.jogadores[0],oferta.cartas[0]);
  passoLimiar(e,[]);
  assert.equal(e.relógio,estado.tempo-1);
});
test("Cerco, Relicário e Páreo mantêm mapa e barreiras entre ondas",()=>{
  for(const modo of ["surto","selo","arena"] as const){
    const e=criar(modo,modo==="arena"?[null,null]:[null]);
    entrar(e);
    const mapa=mapaDaPartidaWilddraw(e),barreiras=e.barreiras;
    e.relógio=0;e.monstros=[];e.favor=20;
    passoLimiar(e,[]);
    assert.equal(e.andar,2);
    assert.equal(e.andarCenario,1);
    assert.equal(e.bioma,"jardim");
    assert.equal(mapaDaPartidaWilddraw(e),mapa);
    assert.equal(e.barreiras,barreiras);
  }
});
test("Campanha muda de campo e de bioma ao avançar de capítulo",()=>{
  const e=criar("expedicao");entrar(e);
  const mapa=mapaDaPartidaWilddraw(e);
  e.monstros=[];passoLimiar(e,[]);
  assert.equal(e.andar,2);
  assert.equal(e.andarCenario,2);
  assert.notEqual(e.bioma,"jardim");
  assert.notEqual(mapaDaPartidaWilddraw(e),mapa);
});
test("Objetivos alterna ecos, limpeza, resistência e guardião; cada missão muda a arena",()=>{
  assert.equal(modoEfetivo("limiar","objetivos",1),"objetivos");
  assert.equal(modoEfetivo("limiar","objetivos",4),"objetivos");
  const e=criar("objetivos");
  const visitados=new Set<number>();
  for(const id of ["ecos","limpar","resistir","guardiao"]){
    entrar(e);
    assert.equal(resumoObjetivoLimiar(e).id,id);
    visitados.add(mapaDaPartidaWilddraw(e)!.semente);
    const anterior=e.bioma;
    if(id==="ecos")e.favor=20;
    if(id==="limpar")e.monstros=[];
    if(id==="resistir")e.relógio=1;
    if(id==="guardiao")e.monstros=e.monstros.filter(m=>m.tipo!=="colosso");
    passoLimiar(e,[]);
    if(id!=="guardiao")assert.notEqual(e.bioma,anterior);
  }
  assert.equal(visitados.size,4);
  assert.equal(e.fase,"fim");
  assert.ok(e.vitória);
});
