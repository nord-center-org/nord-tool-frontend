import assert from "node:assert/strict";
import { test } from "node:test";

import { MAX_ITENS, PERFIS_PADRAO, alternar, chavePerfis, guardarPerfis, lerPerfis, novoPerfil, sugerirProgramas, telasDoPerfil } from "./perfis.ts";

const memoria = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

test("sem nada guardado, ou com lixo, vêm os perfis prontos", () => {
  const s = memoria();
  assert.equal(lerPerfis(s, 7), PERFIS_PADRAO);
  s.m.set(chavePerfis(7), "{quebrado");
  assert.equal(lerPerfis(s, 7), PERFIS_PADRAO);
  s.m.set(chavePerfis(7), JSON.stringify([{ id: "", nome: "x" }]));
  assert.equal(lerPerfis(s, 7), PERFIS_PADRAO);
});

test("guarda por conta e confere o que volta", () => {
  const s = memoria();
  guardarPerfis(s, 1, [{ id: "obra", nome: "Obra", telas: ["/a", "/a", "//mal", "x"], programas: [{ nome: "CAD", caminho: "C:\\cad.lnk" }, { nome: "", caminho: "y" }], sugestoes: [] }]);
  assert.deepEqual(lerPerfis(s, 1), [{ id: "obra", nome: "Obra", telas: ["/a"], programas: [{ nome: "CAD", caminho: "C:\\cad.lnk" }], sugestoes: [] }]);
  assert.equal(lerPerfis(s, 2), PERFIS_PADRAO);
});

test("telas só com permissão e sugestões do menu Iniciar", () => {
  const eng = PERFIS_PADRAO[0];
  assert.deepEqual(telasDoPerfil(eng, new Set(["/organizacional/cronograma", "/ferramentas/caixa-pdf", "/outra"])), ["/organizacional/cronograma", "/ferramentas/caixa-pdf"]);
  const win = [{ nome: "AutoCAD 2025 - Português", caminho: "a" }, { nome: "Bloco de Notas", caminho: "b" }, { nome: "Microsoft Excel", caminho: "c" }];
  assert.deepEqual(sugerirProgramas(eng, win).map(p => p.caminho), ["a", "c"]);
  assert.deepEqual(sugerirProgramas({ ...eng, programas: [{ nome: "AutoCAD", caminho: "a" }] }, win).map(p => p.caminho), ["c"]);
});

test("novo perfil com id único e alternar com limite", () => {
  const p = novoPerfil(" Orçamento ", PERFIS_PADRAO)!;
  assert.deepEqual([p.id, p.nome], ["orcamento", "Orçamento"]);
  assert.equal(novoPerfil("Modo Dev", [...PERFIS_PADRAO, { ...p, id: "modo-dev" }])!.id, "modo-dev-2");
  assert.equal(novoPerfil("   ", PERFIS_PADRAO), null);
  assert.deepEqual(alternar(["/a"], "/b"), ["/a", "/b"]);
  assert.deepEqual(alternar(["/a", "/b"], "/a"), ["/b"]);
  const cheia = Array.from({ length: MAX_ITENS }, (_, i) => `/${i}`);
  assert.equal(alternar(cheia, "/novo").length, MAX_ITENS);
});
