import { test } from "node:test";
import assert from "node:assert/strict";

import { lerEstadoBotoes, nomeAcao, problemaDasRegras, type Regra } from "./botoesMouse.ts";

const copiar: Regra = { programa: "EXCEL.EXE", botao: "lateral1", acao: { tipo: "atalho", vk: 0x43, ctrl: true, alt: false, shift: false, win: false } };

test("lê o estado e confere as regras", () => {
  const e = lerEstadoBotoes({ ligado: true, rodando: true, programas: ["EXCEL.EXE", 3], regras: [copiar, { programa: "", botao: "meio", acao: { tipo: "nada" } }, { botao: "x" }] });
  assert.equal(e.regras.length, 2);
  assert.deepEqual(e.programas, ["EXCEL.EXE"]);
  assert.equal(nomeAcao(copiar.acao), "Ctrl+C");
  assert.equal(problemaDasRegras(e.regras), null);
  assert.match(problemaDasRegras([copiar, { ...copiar, programa: "excel.exe" }]) ?? "", /duas vezes/);
  assert.match(problemaDasRegras([{ ...copiar, programa: "C:\\x\\excel.exe" }]) ?? "", /nome do arquivo/);
});
