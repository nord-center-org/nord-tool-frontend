import { test } from "node:test";
import assert from "node:assert/strict";

// A suíte do módulo também inclui a visão Entregas.
import "./entregas.test.ts";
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

test("os 24 sprites WebP têm alfa, 256 px, cadência de 12 fps e cabem no orçamento", async () => {
  const { readFile } = await import("node:fs/promises");
  const nomes = ["rodolfo", "livia-guedes", "helena-cifra", "bento-vilar", "tomas-nogueira", "clara-sampaio"];
  const estados = [["TRABALHANDO", 18, 1500], ["ANALISANDO", 30, 2500], ["CONCLUIDO", 14, 1167]] as const;
  let total = 0;
  for (const nome of nomes) {
    for (const [pose, quadros, duracao] of [[undefined, 0, 0] as const, ...estados]) {
      const path = nomeArquivoDoAvatar(nome, pose);
      const b = await readFile(new URL(`../../../../public/assets/team/${path}`, import.meta.url));
      total += b.length;
      assert.equal(b.toString("ascii", 0, 4), "RIFF", path ?? undefined);
      assert.equal(b.toString("ascii", 8, 12), "WEBP");
      let dimensoes = false;
      const tempos: number[] = [];
      for (let i = 12; i + 8 <= b.length;) {
        const tipo = b.toString("ascii", i, i + 4);
        const tam = b.readUInt32LE(i + 4);
        assert.ok(i + 8 + tam <= b.length);
        if (tipo === "VP8X") {
          assert.equal(b[i + 8] & 0x10, 0x10, path ?? undefined);
          assert.equal(b.readUIntLE(i + 12, 3) + 1, 256);
          assert.equal(b.readUIntLE(i + 15, 3) + 1, 256);
          dimensoes = true;
        }
        if (tipo === "ANMF") tempos.push(b.readUIntLE(i + 20, 3));
        i += 8 + tam + (tam % 2);
      }
      assert.ok(dimensoes);
      assert.equal(tempos.length, quadros, path ?? undefined);
      assert.ok(tempos.every(t => t === 83 || t === 84));
      assert.equal(tempos.reduce((soma, t) => soma + t, 0), duracao);
    }
  }
  assert.ok(total <= 2_500_000, `orçamento excedido: ${total} bytes`);
});
