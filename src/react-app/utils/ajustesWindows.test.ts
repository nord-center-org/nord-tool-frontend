import { test } from "node:test";
import assert from "node:assert/strict";

import { agruparAjustes, lerAjustes, pendentesDoModoSeguro } from "./ajustesWindows.ts";

test("lê os ajustes, agrupa na ordem e acha os que faltam no modo Seguro", () => {
  const v = lerAjustes([
    { id: "extensoes", grupo: "Explorador", nome: "Extensões", explicacao: "x", ativo: true, pode_desfazer: true },
    { id: "bing-busca", grupo: "Busca", nome: "Bing", ativo: false },
    { id: "ocultos", grupo: "Explorador", nome: "Ocultos", ativo: false },
    { id: "ID RUIM", nome: "x" }, { id: "semnome" },
  ]);
  assert.deepEqual(v.map(a => a.id), ["extensoes", "bing-busca", "ocultos"]);
  assert.deepEqual(agruparAjustes(v).map(([g, l]) => [g, l.length]), [["Explorador", 2], ["Busca", 1]]);
  assert.deepEqual(pendentesDoModoSeguro(v), ["bing-busca", "ocultos"]);
  assert.equal(v[0].podeDesfazer, true);
  assert.equal(lerAjustes(null).length, 0);
});
