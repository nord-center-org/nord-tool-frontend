import test from "node:test";
import assert from "node:assert/strict";
import { deveIniciarTrilha, estadoMixPartida, BARRAMENTOS, CHAVE_VOLUMES, MIX_POR_ESTADO, PADROES_TRILHA, ganhoDoBarramento, lerVolumes, padraoDaVolta, salvarVolumes, type Armazenamento } from "./mixagem.ts";

const memoria = (): Armazenamento & { dados: Map<string, string> } => { const dados = new Map<string, string>(); return { dados, getItem: k => dados.get(k) ?? null, setItem: (k, v) => { dados.set(k, v); } }; };

test("jogando soa como antes; pausa abaixa música e efeitos; interface nunca some", () => {
  for (const b of BARRAMENTOS) assert.equal(ganhoDoBarramento(b, "jogando"), 1);
  assert.ok(ganhoDoBarramento("musica", "pausa") < 0.5 && ganhoDoBarramento("efeitos", "pausa") < 0.5);
  for (const e of Object.keys(MIX_POR_ESTADO) as (keyof typeof MIX_POR_ESTADO)[]) assert.equal(ganhoDoBarramento("interface", e), 1);
  assert.ok(ganhoDoBarramento("musica", "chefe") > 1 && ganhoDoBarramento("musica", "chefe") <= 1.2);
  assert.equal(ganhoDoBarramento("musica", "jogando", { musica: 0.5, efeitos: 1, interface: 1 }), 0.5);
  assert.equal(ganhoDoBarramento("efeitos", "jogando", { musica: 1, efeitos: 7, interface: 1 }), 1);
});

test("volumes separados ficam salvos e valores ruins viram padrão", () => {
  const a = memoria();
  assert.deepEqual(lerVolumes(a), { musica: 1, efeitos: 1, interface: 1 });
  salvarVolumes(a, { musica: 0.3, efeitos: 0.8, interface: 2 });
  assert.deepEqual(lerVolumes(a), { musica: 0.3, efeitos: 0.8, interface: 1 });
  a.setItem(CHAVE_VOLUMES, "{quebrado"); assert.deepEqual(lerVolumes(a), { musica: 1, efeitos: 1, interface: 1 });
  assert.deepEqual(lerVolumes(null), { musica: 1, efeitos: 1, interface: 1 });
  salvarVolumes(a, { musica: 0.2, efeitos: 0.2, interface: 0.2 }, 7);
  assert.deepEqual(lerVolumes(a, 7), { musica: 0.2, efeitos: 0.2, interface: 0.2 });
  assert.deepEqual(lerVolumes(a, 8), { musica: 1, efeitos: 1, interface: 1 }, "a conta 8 não herda o volume da 7");
  salvarVolumes(a, { musica: Number.NaN, efeitos: Infinity, interface: -1 }, 8);
  assert.deepEqual(lerVolumes(a, 8), { musica: 1, efeitos: 1, interface: 0 });
});

test("trilha: sem variar repete o padrão de sempre; variando troca a cada 4 voltas", () => {
  assert.deepEqual(padraoDaVolta(9, false), [0, 0, 2, 0, 3, 0, 2, 4, 0, 0, 2, 0, 4, 3, 2, 1]);
  assert.equal(padraoDaVolta(3, true), PADROES_TRILHA[0]);
  assert.equal(padraoDaVolta(4, true), PADROES_TRILHA[1]);
  assert.equal(padraoDaVolta(16, true), PADROES_TRILHA[0]);
  for (const p of PADROES_TRILHA) { assert.equal(p.length, 16); assert.ok(p.every(g => Number.isInteger(g) && g >= 0 && g <= 4)); }
  assert.equal(new Set(PADROES_TRILHA.map(p => p.join())).size, PADROES_TRILHA.length);
});

test("mistura segue contagem, pausa local, combate, chefe real e fim",()=>{
  assert.equal(estadoMixPartida("contagem",false),"menu");assert.equal(estadoMixPartida("jogando",false),"jogando");assert.equal(estadoMixPartida("jogando",false,true),"chefe");assert.equal(estadoMixPartida("jogando",true,true),"pausa");assert.equal(estadoMixPartida("fimPartida",true,true),"fim");
});
test("retomar trilha respeita mudo, pausa e guia; sem reiniciar trilha ativa",()=>{
 assert.equal(deveIniciarTrilha("jogando",false,128,false),true);assert.equal(deveIniciarTrilha("chefe",false,128,false),true);
 for(const estado of ["menu","pausa","fim"] as const)assert.equal(deveIniciarTrilha(estado,false,128,false),false);
 assert.equal(deveIniciarTrilha("jogando",true,128,false),false);assert.equal(deveIniciarTrilha("jogando",false,0,false),false);assert.equal(deveIniciarTrilha("chefe",false,128,true),false);
});