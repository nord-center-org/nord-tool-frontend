import {inimigoSentinela} from "./inimigosSentinela.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {criarLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import assert from "node:assert/strict";
import {test} from "node:test";
import {festaWilddraw,FESTAS_WILDDRAW,desafioMensalWilddraw,CERCO_WILDDRAW,SENTINELA_WILDDRAW} from "./eventosWilddraw.ts";

test("eventos festivos abrem e fecham à meia-noite no horário de Brasília",()=>{
  const em=(s:string)=>festaWilddraw(new Date(s));
  assert.equal(em("2026-12-15T02:59:59Z").ativa,undefined);
  assert.equal(em("2026-12-15T03:00:00Z").ativa?.id,"lanternas");
  assert.equal(em("2027-01-06T15:00:00Z").ativa?.id,"lanternas");
  assert.equal(em("2027-01-07T03:00:00Z").ativa,undefined);
  assert.equal(em("2027-01-07T03:00:00Z").proxima.id,"junino");
  assert.equal(em("2027-06-15T03:00:00Z").ativa?.id,"junino");
  assert.equal(em("2027-11-02T23:00:00Z").ativa?.modo,"selo");
  assert.ok(FESTAS_WILDDRAW.every(f=>f.modo==="surto"||f.modo==="selo"));
});

test("o desafio troca no primeiro dia local, com 12 edições e regras mensais próprias",()=>{
  const todos=Array.from({length:12},(_,i)=>desafioMensalWilddraw(new Date(Date.UTC(2027,i,15,12))));
  assert.equal(new Set(todos.map(m=>m.nome)).size,12);
  assert.equal(new Set(todos.map(m=>m.evento.semente)).size,12);
  const a=desafioMensalWilddraw(new Date("2027-01-01T02:59:59Z"));
  const b=desafioMensalWilddraw(new Date("2027-01-01T03:00:00Z"));
  assert.equal(a.evento.id,"mensal-2026-12");
  assert.equal(b.evento.id,"mensal-2027-01");
  const e=criarLimiar({modo:b.modo,bioma:b.bioma,semente:b.evento.semente!,evento:b.evento,bots:[null]});
  assert.equal(e.limite,b.fases);
  assert.equal(e.tituloEvento,b.nome);
});
test("Cerco não usa relógio, avança só após limpar a onda e não limita o número de ondas",()=>{
  const e=criarLimiar({modo:"surto",bioma:"jardim",semente:31,evento:CERCO_WILDDRAW,bots:[null]});
  e.fimEm=0;passoLimiar(e,[]);
  assert.equal(e.relógio,0);assert.equal(e.timeLimit,0);assert.equal(e.limite,0);
  const espelho=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
  assert.equal(espelho.cercoInfinito,true);
  e.stageTimer=60*60;
  passoLimiar(e,[]);
  assert.equal(e.andar,1);assert.equal(e.fase,"batalha");
  e.andar=99;e.monstros=[];
  passoLimiar(e,[]);
  assert.equal(e.andar,100);
  e.fimEm=0;passoLimiar(e,[]);
  assert.ok(e.monstros.some(m=>m.tipo==="colosso"));
  assert.equal(e.relógio,0);
  const evento=criarLimiar({modo:"surto",bioma:"geada",semente:31,evento:{id:"festival",nome:"Vigília"},bots:[null]});
  assert.ok(evento.relógio>0);
});

test("Sentinela mantém o arqueiro no centro, dispara e escala inimigos próprios",()=>{
  const e=criarLimiar({modo:"surto",bioma:"jardim",semente:33,evento:SENTINELA_WILDDRAW,terrenoProcedural:true,bots:[null]});
  const mapa=mapaDaPartidaWilddraw(e)!;
  const j=e.jogadores[0];
  assert.equal(j.x,mapa.centro.x);
  assert.equal(j.y,mapa.centro.y);
  e.fimEm=0;passoLimiar(e,[]);
  assert.ok(e.monstros.length>0);
  for(const m of e.monstros){
    assert.equal(m.vida,inimigoSentinela(m.tipo,1,1).vida);
    assert.ok(Math.hypot(m.x-j.x,m.y-j.y)>1);
  }
  let tiros=0;
  for(let t=0;t<90;t++){
    passoLimiar(e,[{eixoX:1,eixoY:1,direcao:"direita",a:false,b:false}]);
    assert.equal(j.x,mapa.centro.x);
    assert.equal(j.y,mapa.centro.y);
    tiros+=e.eventos.filter(x=>x.tipo==="pulso"&&x.dono===0).length;
  }
  assert.ok(tiros>0,"o arqueiro imóvel mira e dispara automaticamente");
  assert.ok(inimigoSentinela("vesper",1,1).velocidade>inimigoSentinela("vigia",1,1).velocidade);
  assert.ok(inimigoSentinela("vigia",5,1).dano>inimigoSentinela("vesper",5,1).dano);
  assert.ok(inimigoSentinela("muda",7,1).vida>inimigoSentinela("muda",1,1).vida);
  assert.equal(e.relógio,0);
});
