import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buscarPessoas, contarPor, ENTREGA_VAZIA, filtrar, FILTROS_VAZIOS, folhasComReentrega, ordinal, proximaEntrega, resumo, validarEntrega,
  type EntregaProjeto,
} from "./projetos.ts";

const pessoas = [
  { nmFuncionario: "Leandro Alves", nmFuncao: "Líder dos armadores" },
  { nmFuncionario: "Ana Souza", nmFuncao: "Armador" },
  { nmFuncionario: "Bruno Lima", nmFuncao: null },
];
let id = 0;
const e = (p: Partial<EntregaProjeto>): EntregaProjeto => ({
  id: ++id, nmProjeto: "Estrutura T1", nmDisciplina: "Estrutura", cdFolha: "EST-03", nmLiberadoPara: "Leandro Alves", nmFuncao: "Líder dos armadores",
  txObservacao: null, dhEntrega: "2026-12-03T10:30:00", nmUsuario: "Adm", nrEntrega: 1, ...p,
});

test("busca no TRC por nome ou função, quem começa com o termo primeiro", () => {
  assert.deepEqual(buscarPessoas(pessoas, "arm").map(p => p.nmFuncionario), ["Ana Souza", "Leandro Alves"]);
  assert.deepEqual(buscarPessoas(pessoas, "lea").map(p => p.nmFuncionario), ["Leandro Alves"]);
  assert.equal(buscarPessoas(pessoas, "").length, 3);
});

test("não deixa liberar para nome fora do TRC ativo", () => {
  const f = { ...ENTREGA_VAZIA, projeto: "Estrutura T1", disciplina: "Estrutura", folha: "EST-03" };
  assert.match(validarEntrega({ ...f, liberadoPara: "Leandro A." }, pessoas) ?? "", /nome da lista/);
  assert.equal(validarEntrega({ ...f, liberadoPara: " leandro alves " }, pessoas), null);
  assert.match(validarEntrega({ ...f, folha: " " }, pessoas) ?? "", /folha/);
});

test("a terceira entrega da mesma folha para a mesma pessoa é a 3ª", () => {
  const lista = [e({ nrEntrega: 1 }), e({ nrEntrega: 2, cdFolha: "est-03 " }), e({ nmLiberadoPara: "Ana Souza" })];
  assert.equal(proximaEntrega(lista, "estrutura t1", "EST-03", "LEANDRO ALVES"), 3);
  assert.equal(ordinal(proximaEntrega(lista, "Estrutura T1", "EST-03", "Leandro Alves")), "3ª entrega");
  assert.equal(proximaEntrega(lista, "Estrutura T1", "EST-04", "Leandro Alves"), 1);
});

test("dashboard: contagens, folhas com reentrega e filtros", () => {
  const lista = [
    e({ nrEntrega: 1 }), e({ nrEntrega: 2 }), e({ nrEntrega: 3 }),
    e({ cdFolha: "HID-01", nmDisciplina: "Hidráulica", nmLiberadoPara: "Ana Souza", nmFuncao: "Armador" }),
    e({ cdFolha: "HID-01", nmDisciplina: "Hidráulica", nmLiberadoPara: "Ana Souza", nmFuncao: "Armador", nrEntrega: 2 }),
    e({ nmProjeto: "Fachada", cdFolha: "FAC-01", nmDisciplina: "Arquitetura", nmLiberadoPara: "Bruno Lima", nmFuncao: null }),
  ];
  assert.deepEqual(resumo(lista), { entregas: 6, projetos: 2, folhas: 3, reentregas: 3 });
  assert.deepEqual(contarPor(lista, "nmLiberadoPara")[0], { nome: "Leandro Alves", total: 3 });
  assert.deepEqual(contarPor(lista, "nmFuncao").map(c => c.nome), ["Líder dos armadores", "Armador", "Sem função"]);
  assert.deepEqual(folhasComReentrega(lista).map(f => [f.folha, f.reentregas, f.maior]), [["EST-03", 2, 3], ["HID-01", 1, 2]]);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, soReentregas: true }).length, 3);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, busca: "hidraulica" }).length, 2);
});
