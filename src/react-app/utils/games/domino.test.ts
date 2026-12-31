import test from "node:test";
import assert from "node:assert/strict";
import { acaoBotDomino, aplicarAcaoDomino, criarConjuntoDomino, criarEstadoDomino, proximaRodadaDomino, temJogadaDomino, timeDoDomino, type PecaDomino } from "./domino.ts";

test("conjunto duplo-seis tem 28 peças únicas", () => {
  const ps = criarConjuntoDomino();
  assert.equal(ps.length, 28);
  assert.equal(new Set(ps.map(p => p.id)).size, 28);
  assert.ok(ps.some(p => p.id === "6-6"));
});
test("mãos e monte recebem distribuição correta e reproduzível", () => {
  const a = criarEstadoDomino({ semente: 99, jogadores: 4 });
  const b = criarEstadoDomino({ semente: 99, jogadores: 4 });
  assert.deepEqual(a.maos, b.maos);
  assert.deepEqual(a.maos.map(m => m.length), [7, 7, 7, 7]);
  assert.equal(a.monte.length, 0);
  assert.equal(new Set(a.maos.flat().map(p => p.id)).size, 28);
});
test("inicia quem tem a maior bucha", () => {
  const e = criarEstadoDomino({ semente: 123, jogadores: 2 });
  assert.equal(e.proximo, e.inicial);
  assert.equal(e.maos.flat().length, 14);
  assert.equal(e.monte.length, 14);
});
test("duplas são cruzadas", () => assert.deepEqual([0, 1, 2, 3].map(i => timeDoDomino(i, 4)), [0, 1, 0, 1]));
test("salas grandes mantêm times alternados e mãos menores", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(i => timeDoDomino(i, 6)), [0, 1, 0, 1, 0, 1]);
  const e = criarEstadoDomino({ semente: 5, jogadores: 8 });
  assert.ok(e.maos.every(m => m.length === 3));
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(i => timeDoDomino(i, 8)), [0, 1, 0, 1, 0, 1, 0, 1]);
});

test("detecta peça compatível em qualquer ponta", () => {
  const m: PecaDomino[] = [{ id: "2-5", a: 2, b: 5 }];
  assert.equal(temJogadaDomino(m, [5, 3]), true);
  assert.equal(temJogadaDomino(m, [1, 3]), false);
});
test("sem peças na mesa existe jogada e a maior bucha abre a partida", () => {
  const e = criarEstadoDomino({ semente: 23, jogadores: 2 });
  const j = e.inicial;
  e.proximo = j;
  e.maos[j] = [{ id: "2-2", a: 2, b: 2 }, { id: "6-6", a: 6, b: 6 }];
  assert.equal(temJogadaDomino(e.maos[j], null), true);
  const invalida = aplicarAcaoDomino(e, { tipo: "jogar", jogador: j, indice: 0, ponta: "esquerda" });
  assert.equal(invalida, e);
  const valida = aplicarAcaoDomino(e, { tipo: "jogar", jogador: j, indice: 1, ponta: "esquerda" });
  assert.equal(valida.mesa[0].id, "6-6");
});

test("ação fora da vez não altera o estado", () => {
  const e = criarEstadoDomino({ semente: 41, jogadores: 2 });
  assert.equal(aplicarAcaoDomino(e, { tipo: "passar", jogador: (e.proximo + 1) % 2 }), e);
});
test("encaixe na ponta esquerda atualiza valor aberto e pode fechar a rodada", () => {
  const e = criarEstadoDomino({ semente: 5, jogadores: 2 });
  const j = e.proximo; e.maos[j] = [{ id: "6-4", a: 6, b: 4 }]; e.pontas = [6, 2];
  const r = aplicarAcaoDomino(e, { tipo: "jogar", jogador: j, indice: 0, ponta: "esquerda" });
  assert.deepEqual(r.pontas, [4, 2]); assert.equal(r.rodadaFechada, true);
});
test("compra para quando a peça comprada permite jogar", () => {
  const e = criarEstadoDomino({ semente: 8, jogadores: 2 });
  const j = e.proximo; e.pontas = [6, 5]; e.maos[j] = [{ id: "0-0", a: 0, b: 0 }];
  e.monte = [{ id: "1-1", a: 1, b: 1 }, { id: "5-3", a: 5, b: 3 }];
  const r = aplicarAcaoDomino(e, { tipo: "comprar", jogador: j });
  assert.equal(r.maos[j].length, 2); assert.equal(r.monte.length, 1);
  assert.equal(aplicarAcaoDomino(r, { tipo: "comprar", jogador: j }), r);
});
test("próxima rodada preserva o placar", () => {
  const e = criarEstadoDomino({ semente: 2, jogadores: 4, placar: [4, 1] });
  e.rodadaFechada = true;
  const r = proximaRodadaDomino(e, 3);
  assert.deepEqual(r.placar, [4, 1]); assert.equal(r.rodadaFechada, false);
});

test("bot escolhe peça que cabe em vez da maior bucha incompatível", () => {
  const e = criarEstadoDomino({ semente: 5, jogadores: 2 });
  e.pontas = [2, 3];
  e.maos[e.proximo] = [{ id: "6-6", a: 6, b: 6 }, { id: "3-4", a: 3, b: 4 }];
  const acao = acaoBotDomino(e);
  assert.deepEqual(acao, { tipo: "jogar", jogador: e.proximo, indice: 1, ponta: "direita" });
  assert.notEqual(aplicarAcaoDomino(e, acao!), e);
});

test("bots completam partidas em todos os tamanhos de sala", () => {
  for (const jogadores of [2, 4, 6, 8] as const) for (const semente of [1, 42, 999]) {
    let e = criarEstadoDomino({ semente, jogadores, alvo: 50 });
    for (let t = 0; t < 4000 && !e.partidaFechada; t++) {
      if (e.rodadaFechada) { e = proximaRodadaDomino(e, 7 + t * 31); continue; }
      const a = acaoBotDomino(e);
      assert.ok(a);
      const n = aplicarAcaoDomino(e, a);
      assert.notEqual(n, e, `ação inválida: ${jogadores} vagas, seed ${semente}, passo ${t}`);
      e = n;
    }
    assert.ok(e.partidaFechada);
    assert.notEqual(e.vencedor, null);
    assert.equal(acaoBotDomino(e), null);
  }
});
