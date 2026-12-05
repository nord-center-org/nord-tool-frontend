import { test } from "node:test";
import assert from "node:assert/strict";
import { poseDoAvatar, nomeArquivoDoAvatar, cenaDoIntegrante, duracaoFalaMs, iniciais, limitarFala, nomeCompleto, ordenarEquipe, posicaoValida } from "./cenas.ts";
import { moduloDaRota, podeAbrirRota } from "../sessao.ts";
import { GRUPOS_NAVEGACAO } from "../navegacao.ts";

test("roteiro ilustrativo é determinístico e apresenta os três estados", () => {
  const t = Array.from({ length: 360 }, (_, s) => cenaDoIntegrante("clara-sampaio", "2026-12-05", s));
  assert.deepEqual(t, Array.from({ length: 360 }, (_, s) => cenaDoIntegrante("clara-sampaio", "2026-12-05", s)));
  assert.equal(new Set(t.map(x => x.estado)).size, 3);
  assert.equal(t.filter(x => x.concluiu).length, 2);
  assert.ok(t.some(x => x.fala?.includes("polegar")));
});
test("fala tem limite de caracteres e duração", () => {
  assert.equal(duracaoFalaMs("oi"), 2000);
  assert.equal(duracaoFalaMs("a".repeat(140)), 8000);
  const fala = limitarFala("🌱".repeat(155));
  assert.equal(Array.from(fala).length, 140);
  assert.ok(fala.endsWith("…"));
});
test("Rodolfo tem prioridade e ordenar não altera a entrada", () => {
  const dados = [{slug:"bento-vilar",ordem:3},{slug:"rodolfo",ordem:100},{slug:"livia-guedes",ordem:2}];
  assert.deepEqual(ordenarEquipe(dados).map(x => x.slug), ["rodolfo","livia-guedes","bento-vilar"]);
  assert.equal(dados[0].slug, "bento-vilar");
  assert.equal(nomeCompleto({nome:"Rodolfo",sobrenome:null}), "Rodolfo");
  assert.equal(iniciais({nome:"Tomás",sobrenome:"Nogueira"}), "TN");
});
test("coordenadas inválidas não projetam marcadores fora do escritório", () => {
  assert.equal(posicaoValida({ top: 68, left: 49, escala: 1, espelhar: false }), true);
  assert.equal(posicaoValida({ top: 500, left: 49, escala: 1, espelhar: false }), false);
  assert.equal(posicaoValida({ top: 43, left: 39, escala: Number.NaN, espelhar: false }), false);
  assert.equal(posicaoValida(null), false);
});
test("Central exige acesso próprio e está na Visão Geral", () => {
  assert.equal(moduloDaRota("/central-equipe"), "CENTRAL_EQUIPE");
  assert.equal(podeAbrirRota([], "/central-equipe"), false);
  assert.equal(podeAbrirRota([{cdModulo:"CENTRAL_EQUIPE",cdAcao:"LEITURA"}], "/central-equipe"), true);
  assert.equal(GRUPOS_NAVEGACAO.find(g=>g.title==="Visão Geral")?.items.some(i=>i.path==="/central-equipe"), true);
});

test("sprites usam nomes aprovados e a pose corresponde à cena ilustrativa", () => {
  assert.equal(poseDoAvatar("TRABALHANDO"), "TRABALHANDO");
  assert.equal(poseDoAvatar("ANALISANDO"), "ANALISANDO");
  assert.equal(poseDoAvatar("INTERAGINDO"), "ANALISANDO");
  assert.equal(poseDoAvatar("INTERAGINDO", true), "CONCLUIDO");
  assert.equal(nomeArquivoDoAvatar("livia-guedes"), "livia.webp");
  assert.equal(nomeArquivoDoAvatar("tomas-nogueira", "ANALISANDO"), "tomas_analisando.webp");
  assert.equal(nomeArquivoDoAvatar("clara-sampaio", "CONCLUIDO"), "clara_concluido.webp");
  assert.equal(nomeArquivoDoAvatar("../estranho", "TRABALHANDO"), null);
});
