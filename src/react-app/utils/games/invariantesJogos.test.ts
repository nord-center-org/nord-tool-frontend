/**
 * Etapa 309 do NordGames, QA automatizado: invariantes comuns aos jogos nativos com passo puro.
 * Para cada jogo, com entradas sorteadas por uma semente fixa:
 * - mesma semente e mesmas entradas dão o mesmo estado (determinismo, base do replay e da rede);
 * - salvar no meio (JSON) e continuar dá o mesmo estado que não parar (save completo);
 * - o passo não altera o estado que recebeu (pureza);
 * - nenhum número do estado vira NaN ou infinito;
 * - em cada modo e cenário do registro, o estado salvo pelo slot real dos jogos nativos (codificação em grafo,
 *   versão e checksum de {@code criarSlotNativo}) retoma a mesma partida.
 * Também confere o registro dos jogáveis contra o catálogo, nos dois sentidos.
 *
 * Cobertura: os seis jogos com passo puro e sem DOM. Os outros 27 rodam o passo dentro do componente e entram
 * aqui quando o passo deles for separado; por isso esta base não fecha a etapa 309 sozinha.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { rng, sementeDoRng } from "./rngEstado.ts";
import { JOGAVEIS } from "./registroJogos.ts";
import { JOGOS } from "./catalogo.ts";
import { criarSlotNativo } from "../../components/games/comum/estadoSlotNativo.ts";
import { criarEstadoFight, entradaFight, passoFight } from "./arenaFighter.ts";
import { criarEstadoRun, entradaRun, passoRun, SETORES_RUN } from "./runGun.ts";
import { criarReliquia, passoReliquia } from "./reliquia.ts";
import { criarEstadoFut, entradaFut, passoFut } from "./futebolArcade.ts";
import { criarEstadoParkour, entradaParkour, passoParkour } from "./parkour.ts";
import { criarEstadoArk, entradaArk, passoArk } from "./arkanoid.ts";

type Sorteio = () => number;
interface Caso {
  nome: string; id: string; jogadores: number;
  /** Cria a partida no modo e no cenário dados (sem eles, o primeiro de cada do registro). */
  criar(semente: number, modo?: string, cenario?: string): unknown;
  passo(e: unknown, ins: unknown[]): unknown; entrada(s: Sorteio): unknown;
}

const eixo = (s: Sorteio) => Math.round((s() * 2 - 1) * 100) / 100;
const botao = (s: Sorteio, chance = 0.2) => s() < chance;

const CASOS: Caso[] = [
  { nome: "arena fighter", id: "fighter", jogadores: 4, criar: (semente, modo = "versus", cenario = "vulcao") => criarEstadoFight({ jogadores: 4, modo: modo as never, arena: cenario as never, seed: semente }),
    passo: (e, ins) => passoFight(e as never, ins as never), entrada: s => entradaFight(null, eixo(s), eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "run and gun", id: "run", jogadores: 4, criar: (semente, modo = "copa", cenario = SETORES_RUN[0]) => criarEstadoRun({ jogadores: 4, modo: modo as never, fase: cenario as never, seed: semente }),
    passo: (e, ins) => passoRun(e as never, ins as never), entrada: s => entradaRun(null, eixo(s), eixo(s), botao(s, 0.6), botao(s, 0.05)) },
  { nome: "relíquia", id: "reliquia", jogadores: 4, criar: (semente, modo = "versus") => criarReliquia(4, modo as never, semente),
    passo: (e, ins) => passoReliquia(e as never, ins as never), entrada: s => ({ x: eixo(s), ataque: botao(s), esquiva: botao(s, 0.05), artefato: botao(s, 0.02) }) },
  { nome: "futebol arcade", id: "futebol", jogadores: 4, criar: (_s, modo = "partida", cenario = "gramado") => criarEstadoFut({ jogadores: 4, modo: modo as never, campo: cenario as never }),
    passo: (e, ins) => passoFut(e as never, ins as never), entrada: s => entradaFut(null, eixo(s), eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "parkour", id: "parkour", jogadores: 4, criar: (_s, modo = "corrida", cenario = "templo") => criarEstadoParkour({ jogadores: 4, modo: modo as never, curso: cenario as never }),
    passo: (e, ins) => passoParkour(e as never, ins as never), entrada: s => entradaParkour(null, eixo(s), botao(s), botao(s, 0.05)) },
  { nome: "arkanoid", id: "arkanoid", jogadores: 2, criar: (_s, modo = "duelo") => criarEstadoArk({ jogadores: 2, modo: modo as never }),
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

/** Anda a partida com entradas sorteadas, a partir de um estado dado. */
function andar(c: Caso, e: unknown, sorteio: Sorteio, passos: number): unknown {
  for (let i = 0; i < passos; i++) e = c.passo(e, Array.from({ length: c.jogadores }, () => c.entrada(sorteio)));
  return e;
}

for (const c of CASOS) {
  test(`${c.nome}: todo modo e cenário do registro salva no slot real e retoma a mesma partida`, () => {
    const def = (JOGAVEIS as Record<string, { modos: { valor: string }[]; cenarios: { valor: string }[] }>)[c.id];
    assert.ok(def, `${c.id} fora do registro`);
    const cenarios = def.cenarios.length ? def.cenarios.map(x => x.valor) : [undefined];
    for (const modo of def.modos.map(m => m.valor)) for (const cenario of cenarios) {
      const rotulo = `${c.id}/${modo}/${cenario ?? "-"}`;
      const semente = 31;
      // Sem pausa.
      const direto = andar(c, c.criar(semente, modo, cenario), rng(semente ^ 0x5eed), 240);
      // Pausa no meio: salva pelo slot, recria a partida do zero e carrega o que foi salvo.
      const sorteio = rng(semente ^ 0x5eed);
      let atual = andar(c, c.criar(semente, modo, cenario), sorteio, 120);
      const vagas = Array.from({ length: c.jogadores }, () => ({ bot: null }));
      const slot = criarSlotNativo(c.id, [modo, cenario], vagas, () => ({ estado: atual as object }), v => { atual = v.estado; });
      const salvo = JSON.parse(JSON.stringify(slot.salvar()));
      atual = c.criar(semente + 1, modo, cenario);
      assert.equal(slot.carregar(salvo), true, `${rotulo}: o slot recusou o próprio save`);
      const retomado = andar(c, atual, sorteio, 120);
      assert.deepEqual(retomado, direto, `${rotulo}: retomar mudou a partida`);
      assert.deepEqual(numerosRuins(retomado), [], rotulo);
      const corrompido = { ...salvo, checksum: (salvo as { checksum: number }).checksum ^ 1 };
      assert.equal(slot.carregar(corrompido), false, `${rotulo}: save corrompido não pode entrar`);
    }
  });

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

test("catálogo: todo jogo disponível tem um jogável no registro", () => {
  const faltando = JOGOS.filter(j => j.disponivel && !(j.id in JOGAVEIS)).map(j => j.id);
  assert.deepEqual(faltando, []);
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
