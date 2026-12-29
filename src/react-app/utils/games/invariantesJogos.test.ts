/**
 * Etapa 309 do NordGames, QA automatizado: invariantes comuns aos jogos nativos com passo puro.
 * Para cada jogo, com entradas sorteadas por uma semente fixa:
 * - mesma semente e mesmas entradas dão o mesmo estado (determinismo, base do replay e da rede);
 * - salvar no meio (JSON) e continuar dá o mesmo estado que não parar (save completo);
 * - o passo não altera o estado que recebeu (pureza);
 * - nenhum número do estado vira NaN ou infinito.
 * Também confere o registro dos jogáveis contra o catálogo.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { rng, sementeDoRng } from "./rngEstado.ts";
import { JOGAVEIS } from "./registroJogos.ts";
import { JOGOS } from "./catalogo.ts";
import { criarEstadoFight, entradaFight, passoFight } from "./arenaFighter.ts";
import { criarEstadoRun, entradaRun, passoRun, SETORES_RUN } from "./runGun.ts";
import { criarReliquia, passoReliquia } from "./reliquia.ts";
import { criarEstadoFut, entradaFut, passoFut } from "./futebolArcade.ts";
import { criarEstadoParkour, entradaParkour, passoParkour } from "./parkour.ts";
import { criarEstadoArk, entradaArk, passoArk } from "./arkanoid.ts";

type Sorteio = () => number;
interface Caso { nome: string; criar(semente: number): unknown; passo(e: unknown, ins: unknown[]): unknown; entrada(s: Sorteio): unknown; jogadores: number }

const eixo = (s: Sorteio) => Math.round((s() * 2 - 1) * 100) / 100;
const botao = (s: Sorteio, chance = 0.2) => s() < chance;

const CASOS: Caso[] = [
  { nome: "arena fighter", jogadores: 4, criar: semente => criarEstadoFight({ jogadores: 4, modo: "versus", arena: "vulcao", seed: semente }),
    passo: (e, ins) => passoFight(e as never, ins as never), entrada: s => entradaFight(null, eixo(s), eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "run and gun", jogadores: 4, criar: semente => criarEstadoRun({ jogadores: 4, modo: "copa", fase: SETORES_RUN[0], seed: semente }),
    passo: (e, ins) => passoRun(e as never, ins as never), entrada: s => entradaRun(null, eixo(s), eixo(s), botao(s, 0.6), botao(s, 0.05)) },
  { nome: "relíquia", jogadores: 4, criar: semente => criarReliquia(4, "versus", semente),
    passo: (e, ins) => passoReliquia(e as never, ins as never), entrada: s => ({ x: eixo(s), ataque: botao(s), esquiva: botao(s, 0.05), artefato: botao(s, 0.02) }) },
  { nome: "futebol arcade", jogadores: 4, criar: () => criarEstadoFut({ jogadores: 4, modo: "partida", campo: "gramado" }),
    passo: (e, ins) => passoFut(e as never, ins as never), entrada: s => entradaFut(null, eixo(s), eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "parkour", jogadores: 4, criar: () => criarEstadoParkour({ jogadores: 4, modo: "corrida", curso: "templo" }),
    passo: (e, ins) => passoParkour(e as never, ins as never), entrada: s => entradaParkour(null, eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "arkanoid", jogadores: 2, criar: () => criarEstadoArk({ jogadores: 2, modo: "duelo" }),
    passo: (e, ins) => passoArk(e as never, ins as never), entrada: s => entradaArk(null, eixo(s), botao(s)) },
];

const PASSOS = 600;
const PAUSA = 300;

function rodar(c: Caso, semente: number, passos: number, salvarEm?: number): unknown {
  const sorteio = rng(semente ^ 0x5eed);
  let e = c.criar(semente);
  for (let i = 0; i < passos; i++) {
    if (i === salvarEm) e = JSON.parse(JSON.stringify(e));
    const ins = Array.from({ length: c.jogadores }, () => c.entrada(sorteio));
    e = c.passo(e, ins);
  }
  return e;
}

function numerosRuins(v: unknown, caminho = "estado", achados: string[] = []): string[] {
  if (typeof v === "number" && !Number.isFinite(v)) achados.push(caminho);
  else if (Array.isArray(v)) v.forEach((x, i) => numerosRuins(x, `${caminho}[${i}]`, achados));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) numerosRuins(x, `${caminho}.${k}`, achados);
  return achados;
}

for (const c of CASOS) {
  test(`${c.nome}: mesma semente e mesmas entradas dão o mesmo estado`, () => {
    for (const semente of [1, 42, 20261229]) assert.deepEqual(rodar(c, semente, PASSOS), rodar(c, semente, PASSOS));
    // Sem andar, o teste passaria à toa: o jogo tem de avançar pelo menos metade dos passos.
    assert.ok((rodar(c, 1, PASSOS) as { passo: number }).passo >= PASSOS / 2);
  });

  test(`${c.nome}: salvar no meio e continuar dá o mesmo estado`, () => {
    assert.deepEqual(rodar(c, 7, PASSOS, PAUSA), rodar(c, 7, PASSOS));
  });

  test(`${c.nome}: o passo não altera o estado recebido e não gera NaN`, () => {
    const sorteio = rng(99);
    let e = c.criar(99);
    for (let i = 0; i < PASSOS; i++) {
      const antes = JSON.stringify(e);
      const ins = Array.from({ length: c.jogadores }, () => c.entrada(sorteio));
      const depois = c.passo(e, ins);
      assert.equal(JSON.stringify(e), antes, `passo ${i} alterou o estado recebido`);
      e = depois;
    }
    assert.deepEqual(numerosRuins(e), []);
  });
}

test("semente: o gerador é reproduzível e o estado salvo retoma a mesma sequência", () => {
  const a = rng(123), b = rng(123);
  const sa = Array.from({ length: 50 }, a), sb = Array.from({ length: 50 }, b);
  assert.deepEqual(sa, sb);
  assert.ok(sa.every(x => x >= 0 && x < 1));
  const meio = sementeDoRng(a);
  assert.equal(typeof meio, "number");
  const c = rng(meio!);
  // rng(semente) começa avançando a semente, então o estado salvo retoma exatamente o próximo número.
  assert.equal(c(), a());
});

test("registro: todo jogável tem id igual à chave, está no catálogo e não repete modo nem cenário", () => {
  const ids = new Set(JOGOS.map(j => j.id));
  for (const [chave, def] of Object.entries(JOGAVEIS)) {
    assert.equal(def.id, chave);
    assert.ok(ids.has(chave), `${chave} não está no catálogo`);
    assert.ok(def.modos.length > 0, `${chave} sem modos`);
    assert.equal(new Set(def.modos.map(m => m.valor)).size, def.modos.length, `${chave} repete modo`);
    assert.equal(new Set(def.cenarios.map(m => m.valor)).size, def.cenarios.length, `${chave} repete cenário`);
    assert.ok(def.botoes.a.trim() && def.botoes.b.trim(), `${chave} sem rótulo de botão`);
  }
});
