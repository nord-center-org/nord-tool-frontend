import assert from "node:assert/strict";
import { test } from "node:test";
import { ROTULO_PROVEDOR, agruparModelos, conversaSensivel, modelosDaConversa, rotuloProvedor, criarLeitorSse, modeloInicial, recursosJanelaLateral, rotuloModelo, textoDaMensagem, urlLugia, validarArquivo, type ModeloIa } from "./lugia.ts";

test("urlLugia: base relativa usa a origem; absoluta fica como está", () => {
  assert.equal(urlLugia("/api/v1/lugia", "/chat", "http://localhost:5173"), "http://localhost:5173/api/v1/lugia/chat");
  assert.equal(urlLugia("https://lugia.nord.app/api/v1/lugia", "modelos", "http://x"), "https://lugia.nord.app/api/v1/lugia/modelos");
});

test("leitor SSE junta pedaços quebrados no meio do evento", () => {
  const ler = criarLeitorSse();
  assert.deepEqual(ler('event: conversa\ndata: {"id":1}\n\nevent: tex'), [{ evento: "conversa", dados: '{"id":1}' }]);
  assert.deepEqual(ler('to\ndata: {"delta":"Oi"}\n'), []);
  assert.deepEqual(ler("\nevent: fim\r\ndata: {}\r\n\r\n"), [
    { evento: "texto", dados: '{"delta":"Oi"}' },
    { evento: "fim", dados: "{}" },
  ]);
});

test("leitor SSE ignora comentários e junta várias linhas data", () => {
  const ler = criarLeitorSse();
  assert.deepEqual(ler(": ping\n\ndata: a\ndata: b\n\n"), [{ evento: "message", dados: "a\nb" }]);
});

test("validarArquivo: tipo, tamanho e quantidade", () => {
  assert.equal(validarArquivo({ name: "a.png", type: "image/png", size: 1000 }, 0), null);
  assert.equal(validarArquivo({ name: "t.pdf", type: "application/pdf", size: 1000 }, 4), null);
  assert.match(validarArquivo({ name: "a.png", type: "image/png", size: 1000 }, 5) ?? "", /máximo 5/);
  assert.match(validarArquivo({ name: "a.exe", type: "application/x-msdownload", size: 1 }, 0) ?? "", /a\.exe/);
  assert.match(validarArquivo({ name: "g.png", type: "image/png", size: 11 * 1024 * 1024 }, 0) ?? "", /10 MB/);
});

test("textoDaMensagem ignora anexos", () => {
  assert.equal(textoDaMensagem({ papel: "usuario", partes: [{ tipo: "pdf", nome: "x.pdf" }, { tipo: "texto", texto: "Resuma" }] }), "Resuma");
});

const modelos: ModeloIa[] = [
  { provedor: "claude", id: "claude-opus-5-5", nome: "Claude · claude-opus-5-5" },
  { provedor: "gemini", id: "gemini-flash-latest", nome: "Gemini · gemini-flash-latest" },
  { provedor: "claude", id: "claude-sonnet-5-5", nome: "Claude · claude-sonnet-5-5" },
];

test("agruparModelos mantém a ordem dos provedores", () => {
  const grupos = agruparModelos(modelos);
  assert.deepEqual(grupos.map(g => g.provedor), ["claude", "gemini"]);
  assert.equal(grupos[0].modelos.length, 2);
});

test("modeloInicial usa o preferido só se ainda existir", () => {
  assert.equal(modeloInicial(modelos, "gemini-flash-latest"), "gemini-flash-latest");
  assert.equal(modeloInicial(modelos, "removido"), "claude-opus-5-5");
  assert.equal(modeloInicial([], null), null);
});

test("recursosJanelaLateral encosta a janela na direita com largura limitada", () => {
  assert.equal(recursosJanelaLateral(1920, 1080), "popup=yes,width=520,height=1000,left=1400,top=0");
  assert.equal(recursosJanelaLateral(800, 500), "popup=yes,width=360,height=480,left=440,top=0");
});

test("rotuloModelo: Automático explica a troca; os demais mostram o id", () => {
  assert.equal(rotuloModelo({ provedor: "automatico", id: "automatico", nome: "Automático" }), "Troca sozinho entre as IAs gratuitas");
  assert.equal(rotuloModelo({ provedor: "groq", id: "openai/gpt-oss-120b", nome: "Groq · openai/gpt-oss-120b" }), "openai/gpt-oss-120b");
});

test("secretária local tem rótulo no seletor", () => {
  assert.equal(ROTULO_PROVEDOR.ollama, "Secretária local (sua máquina)");
});

test("rotuloProvedor: fixo pelo id, provedor da configuração pelo nome do servidor, desconhecido pelo id", () => {
  const comLista: ModeloIa[] = [...modelos, { provedor: "exemplo", id: "modelo-a", nome: "Exemplo IA · modelo-a", nomeProvedor: "Exemplo IA" }];
  assert.equal(rotuloProvedor("groq", comLista), "Groq (gratuito)");
  assert.equal(rotuloProvedor("exemplo", comLista), "Exemplo IA");
  assert.equal(rotuloProvedor("saiu-da-lista", comLista), "saiu-da-lista");
  assert.equal(rotuloProvedor("exemplo", null), "exemplo");
  assert.equal(rotuloProvedor("constructor", comLista), "constructor", "não lê propriedades herdadas do objeto");
});

test("agruparModelos põe o provedor da configuração no grupo dele", () => {
  const grupos = agruparModelos([...modelos, { provedor: "exemplo", id: "modelo-a", nome: "Exemplo IA · modelo-a", nomeProvedor: "Exemplo IA" }]);
  assert.deepEqual(grupos.map(g => g.provedor), ["claude", "gemini", "exemplo"]);
});

test("conversaSensivel: anexo agora ou antes, cadernos ou marcada pelo servidor", () => {
  const texto = { papel: "usuario" as const, partes: [{ tipo: "texto" as const, texto: "Oi" }] };
  const anexo = { papel: "usuario" as const, partes: [{ tipo: "imagem" as const, nome: "print.png" }] };
  assert.equal(conversaSensivel({ mensagens: [texto], anexosNaTela: 0 }), false);
  assert.equal(conversaSensivel({ mensagens: [texto], anexosNaTela: 1 }), true);
  assert.equal(conversaSensivel({ mensagens: [anexo, texto], anexosNaTela: 0 }), true);
  assert.equal(conversaSensivel({ mensagens: [], anexosNaTela: 0, cadernos: true }), true);
  assert.equal(conversaSensivel({ marcada: true, mensagens: [], anexosNaTela: 0 }), true);
  assert.equal(conversaSensivel({ mensagens: [{ papel: "assistente", partes: [{ tipo: "pdf", nome: "x.pdf" }] }], anexosNaTela: 0 }), false);
});

test("modelosDaConversa esconde quem não recebe dado pessoal só na conversa sensível", () => {
  const lista: ModeloIa[] = [
    { provedor: "claude", id: "claude-opus-5-5", nome: "Claude · claude-opus-5-5", dadosPessoais: true },
    { provedor: "openrouter", id: "openrouter/free", nome: "OpenRouter · openrouter/free", dadosPessoais: false },
    { provedor: "gemini", id: "gemini-flash-latest", nome: "Gemini · gemini-flash-latest" },
  ];
  assert.deepEqual(modelosDaConversa(lista, false), { visiveis: lista, escondidos: 0 });
  const sensivel = modelosDaConversa(lista, true);
  assert.deepEqual(sensivel.visiveis.map(m => m.id), ["claude-opus-5-5", "gemini-flash-latest"]);
  assert.equal(sensivel.escondidos, 1);
});
