import test from "node:test";import assert from "node:assert/strict";import {PARKOUR_TEMPO,criarEstadoParkour,passoParkour,pensarBotParkour} from "./parkour.ts";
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
