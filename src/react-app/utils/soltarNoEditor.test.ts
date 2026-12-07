import assert from "node:assert/strict";
import test from "node:test";
import { arrasteTemArquivos, passarArquivoAoEditor, receberArquivoDoEditor, rotaDoArquivo, ROTAS_EDICAO } from "./soltarNoEditor.ts";

test("classifica extensões e MIME incluindo áudio do tipo MP4", () => {
  assert.equal(rotaDoArquivo({ name: "teste.PDF", type: "" }), ROTAS_EDICAO.pdf);
  assert.equal(rotaDoArquivo({ name: "foto.webp", type: "application/octet-stream" }), ROTAS_EDICAO.imagem);
  assert.equal(rotaDoArquivo({ name: "sem-extensao", type: "video/webm" }), ROTAS_EDICAO.video);
  assert.equal(rotaDoArquivo({ name: "som.mp4", type: "audio/mp4" }), ROTAS_EDICAO.audio);
  assert.equal(rotaDoArquivo({ name: "foto.jpg", type: "text/html" }), null);
  assert.equal(rotaDoArquivo({ name: "imagem.svg", type: "image/svg+xml" }), null);
  assert.equal(rotaDoArquivo({ name: "planilha", type: "application/zip" }), null);
});

test("não confunde o arraste de texto com o de arquivos", () => {
  const files = [] as unknown as FileList;
  assert.equal(arrasteTemArquivos({ types: ["text/plain"], files }), false);
  assert.equal(arrasteTemArquivos({ types: ["Files"], files }), true);
});

test("entrega só ao editor e navegação corretos, uma única vez", () => {
  const arquivo = new File(["PDF de teste"], "amostra.pdf");
  const id = passarArquivoAoEditor(ROTAS_EDICAO.pdf, arquivo);
  assert.equal(receberArquivoDoEditor(ROTAS_EDICAO.imagem, id), null);
  assert.equal(receberArquivoDoEditor(ROTAS_EDICAO.pdf, id + 1), null);
  assert.equal(receberArquivoDoEditor(ROTAS_EDICAO.pdf, id), arquivo);
  assert.equal(receberArquivoDoEditor(ROTAS_EDICAO.pdf, id), null);
});