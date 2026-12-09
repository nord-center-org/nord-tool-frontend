import test from "node:test";import assert from "node:assert/strict";import {RUN_COPA,criarEstadoRun,passoRun,pensarBotRun} from "./runGun.ts";
test("inicia campanha com soldados, munição e vidas",()=>{const e=criarEstadoRun({jogadores:2,modo:"campanha",fase:"costa",seed:4});assert.equal(e.jogadores[0].vidas,3);assert.equal(e.jogadores[0].granadas,3);});
test("tiro cria projétil e atinge inimigo",()=>{let e=criarEstadoRun({jogadores:1,modo:"copa",fase:"ferrovia",seed:1});e.jogadores[0].x=.2;e.jogadores[0].y=.7;e.inimigos=[{id:1,x:.23,y:.66,hp:10,tipo:"drone",recarga:60}];e.jogadores[0].recarga=0;e=passoRun(e,[{x:0,y:0,tiro:true,granada:false,veiculo:false}]);assert.ok(e.jogadores[0].pontos>0);});
test("Copa corre por 120 segundos e desempata por score",()=>{let e=criarEstadoRun({jogadores:2,modo:"copa",fase:"fortaleza",seed:1});e.restante=1;e.jogadores[1].pontos=20;e=passoRun(e,[]);assert.equal(e.terminou,true);assert.equal(e.vencedor,1);assert.equal(RUN_COPA,7200);});

test("CPU ajusta posição para resgatar sem atirar nem desperdiçar granada", () => {
  const e = criarEstadoRun({ jogadores: 1, modo: "campanha", fase: "costa", seed: 1, bots: ["dificil"] });
  e.passo = 23;
  e.prisioneiros = [{ x: .48, y: .8, valor: 100 }];
  e.inimigos = [{ id: 2, x: .87, y: .68, hp: 35, tipo: "drone", recarga: 62 }];
  const bot = e.jogadores[0];
  const a = pensarBotRun(e, bot);
  assert.ok(a.x > 0 && a.y > 0);
  assert.equal(a.tiro, false);
  assert.equal(a.granada, false);
  assert.deepEqual(pensarBotRun(e, bot), a);
});

test("CPU abre fogo apenas alinhada e guarda granada para alvo robusto", () => {
  const e = criarEstadoRun({ jogadores: 1, modo: "copa", fase: "costa", seed: 1, bots: ["dificil"] });
  const bot = e.jogadores[0];
  e.passo = 23;
  e.inimigos = [{ id: 2, x: .32, y: .68, hp: 35, tipo: "drone", recarga: 62 }];
  let a = pensarBotRun(e, bot);
  assert.equal(a.tiro, true);
  assert.equal(a.granada, false);
  e.inimigos[0] = { ...e.inimigos[0], y: .61, hp: 80, tipo: "mech" };
  a = pensarBotRun(e, bot);
  assert.equal(a.tiro, false);
  assert.equal(a.granada, true);
});

test("CPU esquiva do projétil que chega sem substituir entradas humanas", () => {
  const e = criarEstadoRun({ jogadores: 2, modo: "copa", fase: "costa", seed: 1, bots: ["dificil", null] });
  const bot = e.jogadores[0];
  e.balas = [{ x: .3, y: .72, vx: -.009, vy: 0, dano: 12, dono: 3, hostil: true, explosiva: false }];
  assert.ok(Math.abs(pensarBotRun(e, bot).y) > .5);
  const n = passoRun(e, [{ x: 0, y: 0, tiro: false, granada: false, veiculo: false }, { x: -1, y: 0, tiro: false, granada: false, veiculo: false }]);
  assert.notEqual(n.jogadores[0].y, bot.y);
  assert.ok(n.jogadores[1].x < e.jogadores[1].x);
});
