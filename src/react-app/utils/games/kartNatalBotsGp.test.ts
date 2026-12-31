import { test } from "node:test";
import assert from "node:assert/strict";
import { PISTAS_KART_IDS } from "./kartNatalPistas.ts";
import { novaPartidaKart, classificacao } from "./kartNatalEstado.ts";
import { passoKart } from "./kartNatalSimulacao.ts";

const neutro = { direcao: null, a: false, b: false } as const;
test("SPEC-41 E051: oito bots cruzam fisicamente a chegada nos oito circuitos", () => {
  for (const pista of PISTAS_KART_IDS) for (const nivel of ["facil", "medio", "dificil"] as const) {
    const e = novaPartidaKart({ modo: "gp", pista, semente: 93, jogadores: Array.from({ length: 8 }, () => ({ bot: nivel })) });
    for (let i = 0; i < 36000 && !e.terminado; i++) passoKart(e, Array(8).fill(neutro));
    assert.ok(e.terminado, `${pista}/${nivel}`);
    assert.equal(e.chegados, 8, `${pista}/${nivel}: não basta classificar pelo progresso`);
    assert.ok(e.karts.every(k => k.posicao !== null && k.tempo !== null && k.volta >= 3));
    assert.deepEqual(classificacao(e).sort((a,b)=>a-b), [1,2,3,4,5,6,7,8]);
  }
});

test("prazo extra é limitado a GPs de bots; corrida humana mantém encerramento", () => {
  const bots = novaPartidaKart({ modo:"gp", pista:"neon", semente:93, jogadores:[{bot:"medio"},{bot:"medio"}] });
  bots.karts[0].posicao=1; bots.karts[0].tempo=1000; bots.chegados=1;
  bots.fimEm=1900; bots.passo=1899;
  passoKart(bots,[neutro,neutro]);
  assert.equal(bots.fimEm,3700); assert.equal(bots.terminado,false);
  bots.passo=3699; passoKart(bots,[neutro,neutro]);
  assert.equal(bots.terminado,true); assert.equal(bots.karts[1].tempo,null);
  const humanos = novaPartidaKart({ modo:"gp", pista:"neon", semente:93, jogadores:[{bot:null}, {bot:"medio"}] });
  humanos.karts[0].posicao=1; humanos.karts[0].tempo=1000; humanos.chegados=1;
  humanos.fimEm=1900; humanos.passo=1000;
  passoKart(humanos,[neutro,neutro]);
  assert.equal(humanos.terminado,true); assert.equal(humanos.fimEm,1900);
});