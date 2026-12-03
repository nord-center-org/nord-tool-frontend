import { test } from "node:test";
import assert from "node:assert/strict";

import {
  acharNo, adicionarFilho, adicionarIrmao, alternarRecolhido, atrasado, caminhoLigacao, contarNos, contarStatus, deTopicos, desenhar,
  editarNo, lerMapa, mapaNovo, moverNo, paiDe, paraTopicos, quebrarTexto, recolherTudo, removerNo, reordenar, vizinho, type Mapa,
} from "./mapaMental.ts";

const base = (): Mapa => {
  let m = mapaNovo("Obra");
  const a = adicionarFilho(m, "raiz", "Estrutura"); m = a.mapa;
  const b = adicionarFilho(m, "raiz", "Acabamento"); m = b.mapa;
  const c = adicionarFilho(m, a.id, "Formas"); m = c.mapa;
  return m;
};

test("lê o JSON salvo, aceita o nome antigo do layout e corrige nós", () => {
  const m = lerMapa('{"layout":"radial","raiz":{"id":"x","texto":"T","filhos":[{"texto":"a"}]}}');
  assert.equal(m.layout, "mapa");
  assert.equal(m.raiz.id, "raiz");
  assert.ok(m.raiz.filhos[0].id && Array.isArray(m.raiz.filhos[0].filhos));
  assert.equal(lerMapa("{quebrado", "Novo").raiz.texto, "Novo");
  assert.equal(lerMapa('{"layout":"arvore","raiz":{"texto":"r"}}').layout, "arvore");
});

test("filho, irmão, editar e contar sem mexer no mapa original", () => {
  const m = base();
  assert.equal(contarNos(m.raiz), 4);
  const est = m.raiz.filhos[0];
  const irm = adicionarIrmao(m, est.id, "Instalações");
  assert.deepEqual(irm.mapa.raiz.filhos.map(f => f.texto), ["Estrutura", "Instalações", "Acabamento"]);
  assert.equal(m.raiz.filhos.length, 2, "original intacto");
  assert.equal(adicionarIrmao(m, "raiz").mapa.raiz.filhos.length, 3, "irmão da raiz vira filho");
  const e = editarNo(m, est.id, { cor: "#dc2626", nota: "ver projeto" });
  assert.equal(acharNo(e.raiz, est.id)?.nota, "ver projeto");
  assert.equal(paiDe(m.raiz, est.filhos[0].id)?.id, est.id);
});

test("remover escolhe quem fica selecionado e a raiz não sai", () => {
  const m = base();
  const [est, acab] = m.raiz.filhos;
  const r = removerNo(m, acab.id);
  assert.equal(r.selecionar, est.id);
  assert.equal(r.mapa.raiz.filhos.length, 1);
  assert.equal(removerNo(m, est.filhos[0].id).selecionar, est.id);
  assert.equal(removerNo(m, "raiz").mapa, m);
});

test("mover ramos: não entra em si mesmo, posição e reordenar", () => {
  const m = base();
  const [est, acab] = m.raiz.filhos;
  const formas = est.filhos[0].id;
  const mv = moverNo(m, formas, acab.id);
  assert.equal(acharNo(mv.raiz, acab.id)?.filhos[0].id, formas);
  assert.equal(acharNo(mv.raiz, est.id)?.filhos.length, 0);
  assert.equal(moverNo(m, est.id, formas), m, "não move para dentro do próprio ramo");
  assert.equal(moverNo(m, "raiz", est.id), m);
  assert.deepEqual(moverNo(m, acab.id, "raiz", 0).raiz.filhos.map(f => f.texto), ["Acabamento", "Estrutura"]);
  assert.deepEqual(reordenar(m, acab.id, -1).raiz.filhos.map(f => f.texto), ["Acabamento", "Estrutura"]);
  assert.equal(reordenar(m, est.id, -1), m);
});

test("recolher esconde os filhos no desenho", () => {
  const m = base();
  const est = m.raiz.filhos[0];
  assert.equal(desenhar(m).caixas.length, 4);
  const r = alternarRecolhido(m, est.id);
  assert.equal(desenhar(r).caixas.length, 3);
  assert.equal(alternarRecolhido(m, m.raiz.filhos[1].id), m, "sem filhos não recolhe");
  assert.equal(desenhar(recolherTudo(m, true)).caixas.length, 3);
  assert.equal(desenhar(recolherTudo(recolherTudo(m, true), false)).caixas.length, 4);
});

test("layouts: lados do mapa, colunas da árvore, níveis do organograma e linha do tempo", () => {
  let m = base();
  for (const t of ["Prazo", "Custo"]) m = adicionarFilho(m, "raiz", t).mapa;
  const d = desenhar(m);
  const raiz = d.caixas.find(c => c.id === "raiz")!;
  const lados = new Set(d.caixas.filter(c => c.nivel === 1).map(c => c.lado));
  assert.deepEqual([...lados].sort(), [-1, 1], "ramos dos dois lados");
  assert.ok(Math.abs(raiz.x + raiz.w / 2) < 1, "raiz no centro");
  const arv = desenhar({ ...m, layout: "arvore" });
  const xs = (n: number) => new Set(arv.caixas.filter(c => c.nivel === n).map(c => c.x));
  assert.equal(xs(1).size, 1, "cada nível numa coluna");
  assert.ok([...xs(2)][0] > [...xs(1)][0]);
  const org = desenhar({ ...m, layout: "organograma" });
  const ys = new Set(org.caixas.filter(c => c.nivel === 1).map(c => c.y));
  assert.equal(ys.size, 1, "cada nível numa linha");
  const lin = desenhar({ ...m, layout: "linha" });
  const n1 = lin.caixas.filter(c => c.nivel === 1);
  assert.ok(n1[0].y < 0 && n1[1].y > 0, "alterna em cima e embaixo");
  assert.ok(n1[1].x > n1[0].x, "anda para a direita");
  // sem sobreposição entre caixas na árvore
  for (const a of arv.caixas) for (const b of arv.caixas) {
    if (a === b) continue;
    const sobrepoe = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    assert.ok(!sobrepoe, `${a.id} x ${b.id}`);
  }
  assert.match(caminhoLigacao(raiz, d.caixas.find(c => c.nivel === 1)!, "mapa"), /^M[-\d.]+,[-\d.]+ C/);
});

test("setas vão para o vizinho visual", () => {
  const m = { ...base(), layout: "arvore" as const };
  const d = desenhar(m);
  const [est, acab] = m.raiz.filhos;
  assert.equal(vizinho(d, "raiz", "direita") === est.id || vizinho(d, "raiz", "direita") === acab.id, true);
  assert.equal(vizinho(d, est.id, "baixo"), acab.id);
  assert.equal(vizinho(d, est.id, "esquerda"), "raiz");
  assert.equal(vizinho(d, est.id, "direita"), est.filhos[0].id);
  assert.equal(vizinho(d, "raiz", "esquerda"), null);
});

test("tópicos com recuo viram ramos e voltam", () => {
  const nos = deTopicos("Estrutura\n  - Formas\n  Armação\n\tConcreto\nAcabamento\n    Pintura");
  assert.deepEqual(nos.map(n => [n.texto, n.filhos.map(f => f.texto)]), [["Estrutura", ["Formas", "Armação", "Concreto"]], ["Acabamento", ["Pintura"]]]);
  const m = { ...mapaNovo("Obra"), raiz: { id: "raiz", texto: "Obra", filhos: nos } };
  assert.equal(paraTopicos(m.raiz).split("\n")[2], "    Formas");
});

test("fluxo: contagem por status e atraso", () => {
  let m = base();
  const [est, acab] = m.raiz.filhos;
  m = editarNo(m, est.id, { status: "fazendo", prazo: "2026-12-01" });
  m = editarNo(m, acab.id, { status: "feito", prazo: "2026-11-01" });
  assert.deepEqual(contarStatus(m.raiz), { "a-fazer": 0, fazendo: 1, feito: 1, bloqueado: 0 });
  assert.equal(atrasado(acharNo(m.raiz, est.id)!, "2026-12-03"), true);
  assert.equal(atrasado(acharNo(m.raiz, acab.id)!, "2026-12-03"), false, "feito não atrasa");
});

test("quebra o texto longo em linhas", () => {
  const l = quebrarTexto("Concretagem da laje do sexto pavimento com bomba lança");
  assert.ok(l.length >= 2 && l.every(x => x.length <= 27), JSON.stringify(l));
  assert.ok(quebrarTexto("a".repeat(80)).length >= 3);
});
