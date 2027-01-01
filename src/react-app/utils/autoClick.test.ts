import { test } from "node:test";
import assert from "node:assert/strict";

import { ROTEIRO_PADRAO, descreverPasso, iniciarAutoClick, lerRoteiro, passoNovo, problemaDoRoteiro, roteiroParaApp, situacaoAutoClick, type Roteiro } from "./autoClick.ts";

const roteiro = (mudar: Partial<Roteiro> = {}): Roteiro => ({ ...ROTEIRO_PADRAO, ...mudar });

test("o roteiro padrão roda e vira frações da tela para o app", () => {
  assert.equal(problemaDoRoteiro(ROTEIRO_PADRAO), null);
  const r = roteiro({ passos: [{ ...passoNovo("deslizar"), x: 12.5, y: 100, x2: 0, y2: 33.33 }, passoNovo("espera")] });
  assert.deepEqual(JSON.parse(roteiroParaApp(r)).passos, [{ tipo: "deslizar", x: 0.125, y: 1, x2: 0, y2: 0.3333, ms: 300 }, { tipo: "espera", ms: 1000 }]);
});

test("recusa roteiro sem gesto, fora da tela ou com números fora dos limites do app", () => {
  assert.match(problemaDoRoteiro(roteiro({ passos: [] }))!, /pelo menos um/);
  assert.match(problemaDoRoteiro(roteiro({ passos: [passoNovo("espera")] }))!, /pelo menos um/);
  assert.match(problemaDoRoteiro(roteiro({ passos: [{ ...passoNovo(), x: 101 }] }))!, /0% a 100%/);
  assert.match(problemaDoRoteiro(roteiro({ passos: [{ ...passoNovo(), ms: 0 }] }))!, /duração/);
  assert.match(problemaDoRoteiro(roteiro({ intervaloMs: 10 }))!, /intervalo/);
  assert.match(problemaDoRoteiro(roteiro({ repeticoes: 1.5 }))!, /repetições/);
  assert.equal(problemaDoRoteiro(roteiro({ repeticoes: 0, variacaoPx: 100, variacaoMs: 5000 })), null);
});

test("a situação vem da ponte do app, e no navegador nada roda", () => {
  let recebido = "";
  const app = { NordAndroid: { autoClickLigado: () => true, autoClickRodando: () => false, autoClickIniciar: (j: string) => { recebido = j; return true; } } };
  assert.equal(situacaoAutoClick(app), "pronto");
  assert.equal(iniciarAutoClick(ROTEIRO_PADRAO, app), true);
  assert.equal(JSON.parse(recebido).repeticoes, 10);
  assert.equal(iniciarAutoClick(roteiro({ passos: [] }), app), false);
  assert.equal(situacaoAutoClick({ NordAndroid: { ...app.NordAndroid, autoClickLigado: () => false } }), "desligado");
  assert.equal(situacaoAutoClick({ NordAndroid: {}, navigator: { userAgent: "x NordToolAndroid/23" } }), "atualizar");
  assert.equal(situacaoAutoClick({ navigator: { userAgent: "Chrome" } }), "fora");
  assert.equal(iniciarAutoClick(ROTEIRO_PADRAO, {}), false);
});

test("lê o roteiro guardado e volta ao padrão quando está quebrado", () => {
  assert.equal(lerRoteiro({ getItem: () => "{quebrado" }), ROTEIRO_PADRAO);
  assert.equal(lerRoteiro({ getItem: () => JSON.stringify({ passos: [], parar: "lado" }) }), ROTEIRO_PADRAO);
  assert.equal(lerRoteiro({ getItem: () => JSON.stringify({ passos: [passoNovo()], parar: "base" }) }).parar, "base");
  assert.equal(descreverPasso(passoNovo()), "Tocar em 50% da largura e 50% da altura");
});
