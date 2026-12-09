import test from "node:test";
import assert from "node:assert/strict";
import { BATATA_DASH_RECARGA, BATATA_DURACAO, BATATA_TRANSFERENCIA_BLOQUEIO, criarEstadoBatata, direcaoBotBatata, passoBatata } from "./batataQuente.ts";

test("seed reproduz posicionamento e portador inicial", () => {
  const a = criarEstadoBatata({ semente: 37, bots: ["facil", "dificil"] });
  const b = criarEstadoBatata({ semente: 37, bots: ["facil", "dificil"] });
  assert.deepEqual(a.jogadores, b.jogadores);
  assert.equal(a.portador, b.portador);
  assert.equal(a.jogadores.length, 3);
});

test("quem carrega a batata tem velocidade base maior", () => {
  const e = criarEstadoBatata({ semente: 2, bots: ["medio"] });
  e.portador = 0;
  const r = passoBatata(e, [{ x: 1, y: 0, dash: false }, { x: 1, y: 0, dash: false }]).estado;
  assert.ok(r.jogadores[0].x - e.jogadores[0].x > r.jogadores[1].x - e.jogadores[1].x);
});

test("dash tem recarga de dois segundos", () => {
  const e = criarEstadoBatata({ semente: 2, bots: ["medio"] });
  const r = passoBatata(e, [{ x: 1, y: 0, dash: true }, { x: 0, y: 0, dash: false }]).estado;
  assert.equal(r.jogadores[0].dashAte, r.passo + BATATA_DASH_RECARGA);
});

test("contato transfere a batata e ativa bloqueio antidevolução", () => {
  const e = criarEstadoBatata({ semente: 2, bots: ["medio"] });
  e.portador = 0; e.pavio = 50;
  e.jogadores[0].x = .5; e.jogadores[0].y = .5; e.jogadores[1].x = .56; e.jogadores[1].y = .5;
  const r = passoBatata(e, [{ x: 0, y: 0, dash: false }, { x: 0, y: 0, dash: false }]).estado;
  assert.equal(r.portador, 1);
  assert.equal(r.jogadores[0].protegidoAte, r.passo + BATATA_TRANSFERENCIA_BLOQUEIO);
});

test("explosão elimina o portador e agenda outra batata", () => {
  const e = criarEstadoBatata({ semente: 2, bots: ["medio", "dificil"] });
  e.portador = 0; e.pavio = 1;
  const r = passoBatata(e, []).estado;
  assert.equal(r.jogadores[0].vivo, false);
  assert.equal(r.portador, null);
  assert.equal(r.esperaNova, 120);
});

test("o último sobrevivente vence imediatamente", () => {
  const e = criarEstadoBatata({ semente: 2, bots: ["medio"] });
  e.portador = 0; e.pavio = 1;
  const r = passoBatata(e, []).estado;
  assert.equal(r.terminou, true);
  assert.equal(r.vencedor, 1);
});

test("limite da rodada é 90 segundos e os bots calculam vetor de movimento", () => {
  const e = criarEstadoBatata({ semente: 4, bots: ["dificil"] });
  assert.equal(e.restante, BATATA_DURACAO);
  const a = direcaoBotBatata(e, 1, 10);
  assert.equal(Math.hypot(a.x, a.y) > 0, true);
});

test("preserva jogadores humanos remotos e a dificuldade do elenco", () => {
  const e = criarEstadoBatata({ semente: 5, bots: [null, "facil", "dificil"] });
  assert.deepEqual(e.jogadores.map(p => p.bot), [null, null, "facil", "dificil"]);
});

test("portador persegue e adversário foge, com dash contextual", () => {
  const e = criarEstadoBatata({ semente: 5, bots: ["dificil", "medio"] });
  const [, a, b] = e.jogadores;
  Object.assign(a, { x: .45, y: .5 });
  Object.assign(b, { x: .59, y: .5 });
  e.jogadores[0].vivo = false;
  e.portador = a.id;
  e.pavio = 70;
  const persegue = direcaoBotBatata(e, a.id, 10);
  const desvia = direcaoBotBatata(e, b.id, 10);
  assert.ok(persegue.x > .9, "portador se aproxima de quem pode receber");
  assert.ok(desvia.x > .9, "adversário se afasta do portador");
  assert.equal(persegue.dash, true);
  a.dashAte = 25;
  assert.equal(direcaoBotBatata(e, a.id, 10).dash, false);
  a.dashAte = 0;
  b.protegidoAte = e.passo + 23;
  assert.equal(direcaoBotBatata(e, a.id, 10).dash, false);
});

test("bot em fuga descola da parede e não toma controle humano", () => {
  const e = criarEstadoBatata({ semente: 5, bots: ["dificil"] });
  const [a, b] = e.jogadores;
  Object.assign(a, { x: .89, y: .5 });
  Object.assign(b, { x: .965, y: .5 });
  e.portador = a.id;
  const fuga = direcaoBotBatata(e, b.id, 5);
  assert.ok(fuga.x < .3, "evita insistir contra a parede");
  assert.ok(Math.abs(fuga.y) > .45, "encontra saída pela lateral");
  assert.deepEqual(direcaoBotBatata(e, a.id, 5), { x: 0, y: 0, dash: false });
});
