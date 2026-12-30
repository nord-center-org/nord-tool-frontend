import { test } from "node:test";
import assert from "node:assert/strict";
import { motivoParaNaoGerar, receitaInicial, SELO_USO, temGeracaoNaFila, type EstudioIa, type ReceitaIa } from "./marketingIa.ts";

const livre: ReceitaIa = { id: "imagem-design", nome: "Arte", tipo: "IMAGEM", modelo: "Ming", usoComercial: "LIVRE", aviso: "", bloqueada: false };
const nc: ReceitaIa = { id: "imagem-flux2-klein-9b", nome: "9B", tipo: "IMAGEM", modelo: "FLUX.2 9B", usoComercial: "NAO_COMERCIAL", aviso: "", bloqueada: true };
const ligado: EstudioIa = { habilitado: true, receitas: [nc, livre] };

test("só gera com o estúdio ligado, modelo liberado e texto de 3 a 1500 caracteres", () => {
  assert.equal(motivoParaNaoGerar(ligado, livre, "Cartaz da Caixinha"), null);
  assert.match(motivoParaNaoGerar({ ...ligado, habilitado: false }, livre, "Cartaz") ?? "", /não está ligado/);
  assert.match(motivoParaNaoGerar(null, livre, "Cartaz") ?? "", /não está ligado/);
  assert.equal(motivoParaNaoGerar(ligado, undefined, "Cartaz"), "Escolha um modelo.");
  assert.match(motivoParaNaoGerar(ligado, nc, "Cartaz") ?? "", /não permite uso comercial/);
  assert.equal(motivoParaNaoGerar(ligado, livre, "  a  "), "Descreva o que gerar.");
  assert.match(motivoParaNaoGerar(ligado, livre, "x".repeat(1501)) ?? "", /1500/);
  assert.equal(motivoParaNaoGerar(ligado, livre, "a    b"), null);
});

test("a receita inicial pula o modelo não comercial", () => {
  assert.equal(receitaInicial(ligado.receitas)?.id, "imagem-design");
  assert.equal(receitaInicial([nc]), undefined);
});

test("selos de licença e fila", () => {
  assert.equal(SELO_USO.NAO_COMERCIAL.texto, "Não permite uso comercial");
  assert.equal(temGeracaoNaFila(null), false);
  assert.equal(temGeracaoNaFila([{ id: "1", receita: "x", tipo: "IMAGEM", prompt: "p", estado: "NA_FILA", aviso: null, arquivos: 0, criadoEm: "" }]), true);
});
