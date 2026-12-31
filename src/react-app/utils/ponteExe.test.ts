import { test } from "node:test";
import assert from "node:assert/strict";
import { buscarPonte, lerRegistro, nomeDaPermissao, podeDesfazer, porModulo, quandoFoi } from "./ponteExe.ts";

const perm = (modulo: string, permissao: string, ligada = true) => ({ modulo, nome: `Módulo ${modulo}`, etapa: "E006", permissao, ligada });
const entrada = (id: number, extra: object = {}) => ({ id, quando: 1798725900, modulo: "exe", permissao: "atalho", resumo: "Trocou o atalho", desfazer: { tipo: "atalho" }, desfeita: false, ...extra });

test("agrupa as permissões por módulo e dá nome simples a cada uma", () => {
  const g = porModulo([perm("exe", "atalho"), perm("exe", "sistema.alterar", false), perm("outro", "tela")]);
  assert.deepEqual(g.map(x => [x.modulo, x.permissoes.length]), [["exe", 2], ["outro", 1]]);
  assert.equal(nomeDaPermissao("sistema.alterar"), "Mudar configurações do Windows");
  assert.equal(nomeDaPermissao("nova"), "nova");
});

test("só oferece desfazer para ação com volta que ainda não foi desfeita", () => {
  assert.equal(podeDesfazer(entrada(1)), true);
  assert.equal(podeDesfazer(entrada(2, { desfeita: true })), false);
  assert.equal(podeDesfazer(entrada(3, { desfazer: null })), false);
  assert.equal(podeDesfazer(entrada(4, { modulo: "explorador", desfazer: { tipo: "mover" } })), false);
  assert.equal(podeDesfazer(entrada(5, { modulo: "explorador", desfazer: { tipo: "copia" } })), false);
  assert.equal(podeDesfazer(entrada(6, { modulo: "compactados", desfazer: { tipo: "inesperado" } })), false);
  assert.equal(podeDesfazer(entrada(7, { desfazer: { tipo: "inicio" } })), true);
  assert.equal(podeDesfazer(entrada(8, { modulo: "compactados", desfazer: { tipo: "menu" } })), false);
});

test("lê o registro e descarta o que veio estranho; data no horário de Brasília", async () => {
  assert.equal(lerRegistro([entrada(1), { id: "x" }, null]).length, 1);
  assert.deepEqual(lerRegistro("nada"), []);
  assert.equal(quandoFoi(1798725900), "31/12 11:05");
  const invocar = async (c: string) => (c === "ponte_permissoes" ? [perm("exe", "atalho")] : [entrada(9)]);
  const r = await buscarPonte(invocar);
  assert.equal(r.permissoes[0].permissao, "atalho");
  assert.equal(r.registro[0].id, 9);
});
