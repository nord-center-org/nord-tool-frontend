import assert from "node:assert/strict";
import { test } from "node:test";

import { agruparPorPasta, lerProjetos, programaDe, revisao, tipoDe } from "./projetosModelos.ts";

const a = (nome: string, pasta: string, modificado: number, extensao = nome.split(".").pop()!.toLowerCase()) =>
  ({ nome, pasta, caminho: `${pasta}\\${nome}`, extensao, tamanho: 10, modificado });

test("lerProjetos confere a resposta do Exe", () => {
  assert.equal(lerProjetos({}), null);
  const r = lerProjetos({ arquivos: [a("x.dwg", "C:\\Obra", 1), { nome: "y.exe", caminho: "c", extensao: "exe" }, "lixo"], cortada: true });
  assert.equal(r?.arquivos.length, 1);
  assert.equal(r?.cortada, true);
});

test("programa e tipo por extensão", () => {
  assert.equal(programaDe("DWG"), "AutoCAD ou ZWCAD");
  assert.equal(programaDe("rvt"), "Revit");
  assert.equal(tipoDe("dwt"), "modelo");
  assert.equal(tipoDe("skp"), "3d");
  assert.equal(tipoDe("exe"), null);
});

test("revisao acha R03, Rev 2 e revisão 4", () => {
  assert.deepEqual(revisao("Arquitetura R03.dwg"), { base: "arquitetura", numero: 3 });
  assert.deepEqual(revisao("Estrutura_rev2.dwg"), { base: "estrutura", numero: 2 });
  assert.deepEqual(revisao("Fachada - Revisão 04.pdf"), { base: "fachada", numero: 4 });
  assert.deepEqual(revisao("Planta.dwg"), { base: "planta", numero: null });
  assert.deepEqual(revisao("R2.dwg"), { base: "r2", numero: null });
});

test("agruparPorPasta junta, filtra e marca a última revisão", () => {
  const lista = [
    a("Arquitetura R02.dwg", "C:\\Obras\\Next", 10), a("Arquitetura R03.dwg", "C:\\Obras\\Next", 20),
    a("Prancha R03.pdf", "C:\\Obras\\Next", 21), a("Casa.skp", "C:\\Pessoal", 5), a("Modelo.dwt", "C:\\Pessoal", 1),
  ];
  const g = agruparPorPasta(lista);
  assert.deepEqual(g.map(p => p.nome), ["Next", "Pessoal"]);
  const next = g[0].arquivos;
  assert.equal(next.find(x => x.nome === "Arquitetura R03.dwg")?.ultimaRevisao, true);
  assert.equal(next.find(x => x.nome === "Arquitetura R02.dwg")?.ultimaRevisao, false);
  assert.equal(next.find(x => x.nome === "Prancha R03.pdf")?.ultimaRevisao, false, "sem outra revisão ao lado, não marca");
  assert.deepEqual(agruparPorPasta(lista, "", "modelo").flatMap(p => p.arquivos.map(x => x.nome)), ["Modelo.dwt"]);
  assert.deepEqual(agruparPorPasta(lista, "arquitetura next").flatMap(p => p.arquivos.map(x => x.nome)), ["Arquitetura R03.dwg", "Arquitetura R02.dwg"]);
});
