import { test } from "node:test";
import assert from "node:assert/strict";
import { conferir, medir, nomeModulo } from "./peso-modulos.mjs";

const manifest = {
  "index.html": { file: "assets/index.js", css: ["assets/index.css"], isEntry: true, imports: ["_react.js"], dynamicImports: ["src/react-app/pages/Lugia.tsx"] },
  "_react.js": { file: "assets/react.js" },
  "_grafico.js": { file: "assets/grafico.js" },
  "src/react-app/pages/Lugia.tsx": { file: "assets/Lugia.js", isDynamicEntry: true, imports: ["_react.js", "_grafico.js"] },
  "src/react-app/pages/Financeiro.tsx": { file: "assets/Financeiro.js", css: ["assets/Financeiro.css"], isDynamicEntry: true, imports: ["_grafico.js"] },
  "src/react-app/pages/sub/Interna.tsx": { file: "assets/Interna.js", isDynamicEntry: true },
};
const tamanhos = { "assets/index.js": 2048, "assets/index.css": 1024, "assets/react.js": 4096, "assets/grafico.js": 3072, "assets/Lugia.js": 512, "assets/Financeiro.js": 1024, "assets/Financeiro.css": 1024, "assets/Interna.js": 9 };

test("mede a base e o que cada página acrescenta, sem contar a base de novo", () => {
  const m = medir(manifest, a => tamanhos[a]);
  assert.equal(m.base, 2048 + 1024 + 4096);
  assert.deepEqual(m.modulos, [{ nome: "Financeiro", bytes: 1024 + 1024 + 3072 }, { nome: "Lugia", bytes: 512 + 3072 }]);
});

test("nome do módulo vem do arquivo da página", () => {
  assert.equal(nomeModulo("src/react-app/pages/Controle_de_chaves.tsx"), "Controle_de_chaves");
});

test("orçamento: limite padrão, exceção nomeada e base", () => {
  const m = medir(manifest, a => tamanhos[a]);
  assert.deepEqual(conferir(m, { baseKb: 10, moduloKb: 10 }), []);
  const acima = conferir(m, { baseKb: 6, moduloKb: 4, excecoes: { Financeiro: { kb: 5 } } });
  assert.deepEqual(acima.map(a => a.nome), ["base"]);
  assert.deepEqual(conferir(m, { baseKb: 10, moduloKb: 3 }).map(a => a.nome), ["Financeiro", "Lugia"]);
});
