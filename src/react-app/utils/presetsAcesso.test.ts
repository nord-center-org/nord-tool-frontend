import { test } from "node:test";
import assert from "node:assert/strict";
import {
  acessosDoModelo, aplicarAtalho, descreverMudanca, gruposDaMatriz, MODELOS_CARGO, nomeDaCopia, telasVisiveis, type LinhaAuditoria,
} from "./presetsAcesso.ts";
import { ROTULO_NIVEL, type Nivel } from "./acessos.ts";

const MODULOS = ["VISTORIA", "MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "ESCADINHA", "FVS", "TREINAMENTOS", "CRONOGRAMA", "CRONOGRAMA_EXCLUIR",
  "BLOCO_NOTAS", "TELAS_EM_CONSTRUCAO", "CADASTROS", "ADMINISTRACAO", "LUGIA", "FINANCEIRO"];

test("modelos de cargo do mapa mental: dez cargos, só níveis válidos e Qualidade gerencia as FVs", () => {
  assert.equal(MODELOS_CARGO.length, 10);
  for (const m of MODELOS_CARGO) for (const v of Object.values(m.acessos)) assert.ok(["NENHUM", "LEITURA", "ESCRITA", "ADMIN"].includes(v), m.id);
  const q = acessosDoModelo(MODELOS_CARGO.find(m => m.id === "qualidade")!, MODULOS);
  assert.equal(q.FVS, "ADMIN");
  assert.equal(q.ESCADINHA, "LEITURA");
  assert.equal(q.ADMINISTRACAO, "NENHUM");
  assert.equal(q.LUGIA, "NENHUM");
  assert.equal(q.CRONOGRAMA_EXCLUIR, "ESCRITA", "subacesso liberado herda o módulo");
  const v = acessosDoModelo(MODELOS_CARGO.find(m => m.id === "visitante")!, MODULOS);
  assert.deepEqual(Object.entries(v).filter(([m, n]) => n !== "NENHUM" && m !== "CRONOGRAMA_EXCLUIR").map(([m]) => m), ["VISTORIA", "RELATORIO_FOTOGRAFICO"]);
  assert.equal(acessosDoModelo(MODELOS_CARGO[0], MODULOS).ADMINISTRACAO, "ADMIN");
});

test("atalhos mexem só nos módulos de obra e nunca sobem as configurações", () => {
  const atual: Record<string, Nivel> = { VISTORIA: "ESCRITA", MAPEAMENTOS: "LEITURA", ESCADINHA: "ADMIN", FVS: "NENHUM", CRONOGRAMA: "ESCRITA",
    BLOCO_NOTAS: "ESCRITA", TELAS_EM_CONSTRUCAO: "LEITURA", CADASTROS: "NENHUM", ADMINISTRACAO: "ADMIN", LUGIA: "ESCRITA" };
  const leitura = aplicarAtalho(atual, "somente-leitura");
  assert.equal(leitura.VISTORIA, "LEITURA");
  assert.equal(leitura.FVS, "NENHUM", "não libera o que a pessoa não enxerga");
  assert.equal(leitura.ADMINISTRACAO, "LEITURA");
  assert.equal(leitura.LUGIA, "ESCRITA", "fora dos presets");
  const campo = aplicarAtalho(atual, "campo");
  assert.deepEqual([campo.MAPEAMENTOS, campo.ESCADINHA, campo.VISTORIA, campo.TELAS_EM_CONSTRUCAO, campo.FVS], ["ESCRITA", "ESCRITA", "LEITURA", "LEITURA", "NENHUM"]);
  const escritorio = aplicarAtalho(atual, "escritorio");
  assert.deepEqual([escritorio.CRONOGRAMA, escritorio.FVS, escritorio.ESCADINHA, escritorio.CADASTROS, escritorio.ADMINISTRACAO],
    ["ESCRITA", "ESCRITA", "LEITURA", "NENHUM", "LEITURA"]);
  const gestao = aplicarAtalho(atual, "gestao");
  assert.deepEqual([gestao.FVS, gestao.TELAS_EM_CONSTRUCAO, gestao.ADMINISTRACAO, gestao.LUGIA], ["ADMIN", "LEITURA", "LEITURA", "ESCRITA"]);
});

test("matriz agrupa como o menu e manda o resto para Outros, sem subacessos", () => {
  const g = gruposDaMatriz(MODULOS);
  assert.deepEqual(g.map(x => x.nome), ["Entrega", "Mapeamentos", "Organizacional", "Bloco de notas e Ferramentas", "Configurações", "Outros"]);
  assert.deepEqual(g.at(-1)!.modulos, ["LUGIA", "FINANCEIRO"]);
});

test("ver como usa a mesma regra do menu", () => {
  const grupos = telasVisiveis({ FVS: "LEITURA", VISTORIA: "NENHUM" });
  const rotas = grupos.flatMap(g => g.items.map(i => i.path));
  assert.ok(rotas.includes("/organizacional/fvs"));
  assert.ok(rotas.includes("/"), "início é aberto a todos");
  assert.ok(!rotas.includes("/entrega"));
  assert.ok(!rotas.includes("/gestao/financeiro"));
});

test("cópia de cargo e texto do histórico", () => {
  assert.equal(nomeDaCopia("Qualidade", ["Qualidade", "qualidade (cópia)"]), "Qualidade (cópia 2)");
  const l = (p: Partial<LinhaAuditoria>): LinhaAuditoria => ({ id: 1, tipo: "PESSOA", nmAlvo: "Ana", cdModulo: "FVS", cdDe: "LEITURA", cdPara: "ESCRITA", nmAutor: "Adm", dhAlteracao: "", ...p });
  const rot = (n: string) => ROTULO_NIVEL[n as Nivel] ?? n;
  assert.equal(descreverMudanca(l({}), rot), "Ver → Editar");
  assert.equal(descreverMudanca(l({ cdModulo: "SITUACAO", cdDe: "ATIVO", cdPara: "INATIVO" }), rot), "Ativo → Inativo");
  assert.equal(descreverMudanca(l({ tipo: "CARGO", cdDe: null, cdPara: "ADMIN" }), rot), "padrão do perfil → Admin");
  assert.equal(descreverMudanca(l({ cdModulo: "CRONOGRAMA_EXCLUIR", cdDe: null, cdPara: "NENHUM" }), rot), "herda → bloqueado");
});

test("modelo de estagiário bloqueia excluir demandas, como o cadastro de cargo", () => {
  const e = acessosDoModelo(MODELOS_CARGO.find(m => m.id === "estagiario")!, MODULOS);
  assert.equal(e.CRONOGRAMA_EXCLUIR, "NENHUM");
  assert.equal(e.ESCADINHA, "ESCRITA");
});
