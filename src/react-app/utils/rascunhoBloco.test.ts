import assert from "node:assert/strict";
import { test } from "node:test";

import { apagarRascunho, guardarRascunho, lerRascunho, rascunhoParaRecuperar, textoSimples, type Armazem } from "./rascunhoBloco.ts";

function armazem(): Armazem & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return { dados, getItem: k => dados.get(k) ?? null, setItem: (k, v) => { dados.set(k, v); }, removeItem: k => { dados.delete(k); } };
}

test("guarda, lê e apaga o rascunho do documento", () => {
  const a = armazem();
  assert.equal(guardarRascunho("arquivo-5", "<p>longo</p>", 7, a, 1000), true);
  assert.deepEqual(lerRascunho("arquivo-5", a), { conteudo: "<p>longo</p>", nrVersao: 7, em: 1000 });
  apagarRascunho("arquivo-5", a);
  assert.equal(lerRascunho("arquivo-5", a), null);
});

test("sem armazenamento ou cheio, não quebra", () => {
  assert.equal(guardarRascunho("x", "a", 1, null), false);
  assert.equal(lerRascunho("x", null), null);
  apagarRascunho("x", null);
  const cheio: Armazem = { getItem: () => "não é json", setItem: () => { throw new Error("QuotaExceeded"); }, removeItem: () => { throw new Error("x"); } };
  assert.equal(guardarRascunho("x", "a", 1, cheio), false);
  assert.equal(lerRascunho("x", cheio), null);
  apagarRascunho("x", cheio);
  const torto = armazem();
  torto.setItem("nordtool-rascunho-y", JSON.stringify({ conteudo: 3 }));
  assert.equal(lerRascunho("y", torto), null);
});

test("só oferece recuperar o que é diferente do salvo", () => {
  const r = { conteudo: "<p>VIS-GEM-05 a 08 e VIS-GPT-01 a 28</p>", nrVersao: 3, em: 1 };
  assert.deepEqual(rascunhoParaRecuperar(r, "<p>VIS-GEM-05</p>"), r);
  assert.equal(rascunhoParaRecuperar(r, r.conteudo), null);
  assert.equal(rascunhoParaRecuperar({ ...r, conteudo: "<p>VIS-GEM-05 a 08 e VIS-GPT-01 a 28 </p>" }, "<div>VIS-GEM-05 a 08 e   VIS-GPT-01 a 28</div>"), null);
  assert.equal(rascunhoParaRecuperar({ ...r, conteudo: "   " }, ""), null);
  assert.equal(rascunhoParaRecuperar(null, ""), null);
  assert.equal(textoSimples("<p>a&nbsp;b</p><p>c</p>"), "a b c");
});
