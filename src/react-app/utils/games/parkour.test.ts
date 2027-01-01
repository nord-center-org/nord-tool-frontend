import {nomeParkour,caixaSeloParkour,sobreposicoesParkour} from "../../components/games/jogos/parkour/visualParkour.ts";
import test from "node:test";import assert from "node:assert/strict";import {PARKOUR_TEMPO,criarEstadoParkour,passoParkour,pensarBotParkour,entradaParkour,resultadoParkour} from "./parkour.ts";
test("cria percurso com obstáculos e checkpoints",()=>{const e=criarEstadoParkour({jogadores:4,modo:"corrida",curso:"templo"});assert.equal(e.jogadores.length,4);assert.equal(e.obstaculos.length,5);assert.equal(e.restante,PARKOUR_TEMPO);});
test("salto recebe buffer e ganha altura",()=>{const e=criarEstadoParkour({jogadores:1,modo:"corrida",curso:"canyon"});const n=passoParkour(e,[{x:0,jump:true,dash:false}]);assert.ok(n.jogadores[0].altura>0);});
test("dash inicia e respeita recarga",()=>{let e=criarEstadoParkour({jogadores:1,modo:"copa",curso:"fabrica"});e=passoParkour(e,[{x:1,jump:false,dash:true}]);assert.ok(e.jogadores[0].dashAte>e.passo);assert.ok(e.jogadores[0].dashRecarga>e.passo);});
test("timeout de dois minutos encerra e desempata por avanço",()=>{let e=criarEstadoParkour({jogadores:2,modo:"copa",curso:"templo"});e.restante=1;e.jogadores[1].x=.4;e=passoParkour(e,[]);assert.equal(e.terminou,true);assert.equal(e.vencedor,1);});

test("CPU não dá dash no chão e salta no ponto certo do muro", () => {
  const e = criarEstadoParkour({ jogadores: 1, modo: "corrida", curso: "templo", bots: ["dificil"] });
  const p = e.jogadores[0];
  p.x = .28;
  assert.equal(pensarBotParkour(e, p).jump, false);
  p.x = .333;
  assert.deepEqual([pensarBotParkour(e, p).jump, pensarBotParkour(e, p).dash], [true, false]);
  p.altura = .17; p.vy = .01;
  assert.equal(pensarBotParkour(e, p).dash, true);
  p.dashRecarga = 10;
  assert.equal(pensarBotParkour(e, p).dash, false);
});

test("CPU atravessa o percurso e dificuldade altera desempenho sem tocar o input humano", () => {
  function simular(bot: "facil" | "dificil") {
    let e = criarEstadoParkour({ jogadores: 2, modo: "corrida", curso: "templo", bots: [null, bot] });
    for (let tick = 0; tick < 4000 && !e.terminou; tick++) {
      e = passoParkour(e, [{ x: -1, jump: false, dash: false }]);
    }
    assert.equal(e.jogadores[0].x, 0);
    assert.equal(e.jogadores[1].terminou, true, bot);
    return e.jogadores[1].tempoChegada ?? Infinity;
  }
  assert.ok(simular("dificil") < simular("facil"));
});

test("E186: eixos inválidos não contaminam estado e preservam direção sem eixo",()=>{
 const e=criarEstadoParkour({jogadores:1,modo:"corrida",curso:"templo"});
 assert.equal(entradaParkour("direita",undefined,false,false).x,1);
 for(const x of [NaN,Infinity,-Infinity]){
  assert.equal(entradaParkour("direita",x,false,false).x,0);
  assert.deepEqual(passoParkour(e,[{x,jump:false,dash:false}]),passoParkour(e,[{x:0,jump:false,dash:false}]));
 }
});
test("E186: solo e equipe incompleta não recebem vitória no timeout; corrida por avanço preservada",()=>{
 const solo=criarEstadoParkour({jogadores:1,modo:"corrida",curso:"templo"});solo.restante=1;
 const fim=passoParkour(solo,[]);assert.equal(fim.vencedor,0);assert.equal(resultadoParkour(fim)?.vencedor,null);
 const coop=criarEstadoParkour({jogadores:2,modo:"coop",curso:"templo"});coop.restante=1;coop.jogadores[0].terminou=true;coop.jogadores[0].x=1;
 const incompleto=passoParkour(coop,[]);assert.deepEqual(resultadoParkour(incompleto)?.vencedores,[]);assert.equal(resultadoParkour(incompleto)?.vencedor,null);
 coop.jogadores[1].terminou=true;assert.deepEqual(resultadoParkour(passoParkour(coop,[]))?.vencedores,[0,1]);
 const copa=criarEstadoParkour({jogadores:2,modo:"copa",curso:"templo"});copa.restante=1;copa.jogadores[1].x=.4;
 assert.equal(resultadoParkour(passoParkour(copa,[]))?.vencedor,1);
});
test("E186: nomes sanitizados, homônimos e selos não se sobrepõem no retrato ou paisagem",()=>{
 const v=[{nome:"Nicolas Muito Longo"},{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"p4"},{nome:"email@example.invalid",bot:"medio"}];
 assert.equal(nomeParkour(v,0),"Nicolas");assert.equal(nomeParkour(v,1),"Helena Silva · 1");assert.equal(nomeParkour(v,2),"Helena Silva · 2");assert.equal(nomeParkour(v,3),"Jogador");assert.equal(nomeParkour(v,4),"Computador");
 for(const [w,h] of [[382,836],[836,382],[1272,792],[1912,1072]]){
  const faixa=h/8,esq=w*.067,y=Math.max(9,faixa*.113),font=faixa<87?10:w<520?11:12;
  const caixas=Array.from({length:8},(_,i)=>caixaSeloParkour(esq,i*faixa+y,400,w*.38,font,w,h,"left"));
  caixas.push(caixaSeloParkour(w*.58,y,400,w*.25,font,w,h,"center"),caixaSeloParkour(w-esq,y,400,w*.2,font,w,h,"right"));
  assert.equal(sobreposicoesParkour(caixas),0);
  assert.ok(caixas.every(r=>r.x>=0&&r.y>=0&&r.x+r.largura<=w&&r.y+r.altura<=h));
 }
});
