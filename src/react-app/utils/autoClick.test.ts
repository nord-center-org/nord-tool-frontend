import { test } from "node:test";
import assert from "node:assert/strict";

import { ROTEIRO_PADRAO, avisoDoApp, base64DeDataUrl, descreverPasso, imagemNova, sabeImagem, iniciarAutoClick, lerPontosMarcados, lerRoteiro, marcarNaTela, sabeMarcar, passoNovo, problemaDoRoteiro, roteiroParaApp, situacaoAutoClick, type Roteiro } from "./autoClick.ts";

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

test("os pontos marcados na tela voltam em porcentagem, uma vez, e o que não cabe fica de fora", () => {
  let entrega: string | null = JSON.stringify({ passos: [
    { tipo: "toque", x: 0.5, y: 0.25, ms: 80 }, { tipo: "espera", ms: 1200 },
    { tipo: "deslizar", x: 0.1, y: 0.9, x2: 0.1, y2: 0.1, ms: 400 }, { tipo: "toque", x: 2, y: 0.5, ms: 80 },
  ] });
  let pedido: boolean | null = null;
  const app = { NordAndroid: { autoClickMarcar: (t: boolean) => { pedido = t; return true; }, autoClickPontos: () => { const r = entrega; entrega = null; return r; } } };
  assert.equal(sabeMarcar(app), true);
  assert.equal(marcarNaTela(true, app), true);
  assert.equal(pedido, true);
  assert.deepEqual(lerPontosMarcados(app), [
    { tipo: "toque", x: 50, y: 25, x2: 50, y2: 20, ms: 80 }, { ...passoNovo("espera"), ms: 1200 },
    { tipo: "deslizar", x: 10, y: 90, x2: 10, y2: 10, ms: 400 },
  ]);
  assert.equal(lerPontosMarcados(app), null);
  assert.equal(lerPontosMarcados({ NordAndroid: { autoClickPontos: () => "" } }), "cancelado");
  assert.equal(sabeMarcar({ NordAndroid: {} }), false);
  assert.equal(marcarNaTela(false, {}), false);
});

test("o passo de imagem vai com o modelo e as escolhas, e precisa da imagem escolhida", () => {
  const imagem = { ...passoNovo("imagem"), ms: 60 };
  assert.match(problemaDoRoteiro(roteiro({ passos: [imagem] }))!, /Escolha a imagem do passo 1/);
  const pronto = { ...imagem, imagem: { ...imagemNova(), modelo: "iVBORw0K" } };
  assert.equal(problemaDoRoteiro(roteiro({ passos: [pronto] })), null);
  assert.match(problemaDoRoteiro(roteiro({ passos: [{ ...pronto, imagem: { ...pronto.imagem, seAchar: "seguir" } }] }))!, /pelo menos um/);
  assert.match(problemaDoRoteiro(roteiro({ passos: [{ ...pronto, imagem: { ...pronto.imagem, semelhanca: 1 } }] }))!, /semelhança/);
  assert.deepEqual(JSON.parse(roteiroParaApp(roteiro({ passos: [pronto] }))).passos, [
    { tipo: "imagem", ms: 60, modelo: "iVBORw0K", semelhanca: 0.85, limiteMs: 10000, seAchar: "tocar", seNaoAchar: "seguir" },
  ]);
  assert.match(descreverPasso(pronto), /até 10 s; se achar, tocar nela; se não, seguir/);
  assert.equal(base64DeDataUrl("data:image/png;base64,AAAA"), "AAAA");
  assert.equal(base64DeDataUrl("data:image/gif;base64,AAAA"), "");
  const app = { NordAndroid: { autoClickAviso: () => "recusado" } };
  assert.equal(sabeImagem(app), true);
  assert.equal(avisoDoApp(app), "recusado");
  assert.equal(sabeImagem({ NordAndroid: {} }), false);
});
