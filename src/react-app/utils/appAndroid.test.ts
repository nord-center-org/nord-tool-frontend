import { test } from "node:test";
import assert from "node:assert/strict";
import { ENDERECO_APK, ENDERECO_EXE, abertoComoApp, opcoesDeDownload, apiAbsoluta, ehAparelhoApple, mostrarBotaoAppAndroid, mostrarGuiaIphone, pedirSessaoAoApp, ponteAndroid, type PonteAndroid } from "./appAndroid.ts";

test("mostra o botão no Android e no computador", () => {
  assert.equal(mostrarBotaoAppAndroid("Mozilla/5.0 (Linux; Android 14; SM-S911B) Chrome/130 Mobile"), true);
  assert.equal(mostrarBotaoAppAndroid("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130"), true);
  assert.equal(mostrarBotaoAppAndroid(undefined), true);
});

test("esconde dentro do próprio app e no iPhone/iPad", () => {
  assert.equal(mostrarBotaoAppAndroid("Mozilla/5.0 (Linux; Android 14; wv) Chrome/130 NordToolAndroid/1.0"), false);
  assert.equal(mostrarBotaoAppAndroid("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"), false);
  assert.equal(mostrarBotaoAppAndroid("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)"), false);
});

test("o APK fica no próprio site", () => {
  assert.equal(ENDERECO_APK, "/app/nordtool.apk");
});

function janelaCom(resposta: ((id: string, w: Record<string, unknown>) => void) | null, temAparelho = true) {
  const w: Record<string, unknown> = {};
  const chamadas: string[] = [];
  const ponte: PonteAndroid = {
    registrar: (t, a) => { chamadas.push(`registrar:${t}:${a}`); },
    pedirSessao: id => { chamadas.push(`pedir:${id}`); resposta?.(id, w); },
    temAparelho: () => temAparelho,
    sair: () => { chamadas.push("sair"); },
  };
  w.NordAndroid = ponte;
  return { w, chamadas };
}

test("só reconhece a ponte do app v2 (o v1 só salvava downloads)", () => {
  assert.equal(ponteAndroid(undefined), null);
  assert.equal(ponteAndroid({}), null);
  assert.equal(ponteAndroid({ NordAndroid: { salvar() {}, falhou() {} } }), null);
  assert.ok(ponteAndroid(janelaCom(null).w));
});

test("pede a sessão ao app e devolve o JSON", async () => {
  const { w, chamadas } = janelaCom((id, j) => setTimeout(() => (j.__nordAndroidSessao as (i: string, s: string) => void)(id, JSON.stringify({ token: "t" })), 5));
  assert.deepEqual(await pedirSessaoAoApp(1000, w), { token: "t" });
  assert.equal(chamadas.length, 1);
  assert.equal(w.__nordAndroidSessao, undefined, "devolve o receptor anterior");
});

test("sem aparelho, desconectado, resposta inválida ou sem resposta: null", async () => {
  assert.equal(await pedirSessaoAoApp(1000, janelaCom(null, false).w), null);
  assert.equal(await pedirSessaoAoApp(1000, {}), null);
  const vazio = janelaCom((id, j) => (j.__nordAndroidSessao as (i: string, s: string) => void)(id, ""));
  assert.equal(await pedirSessaoAoApp(1000, vazio.w), null);
  const quebrado = janelaCom((id, j) => (j.__nordAndroidSessao as (i: string, s: string) => void)(id, "{x"));
  assert.equal(await pedirSessaoAoApp(1000, quebrado.w), null);
  assert.equal(await pedirSessaoAoApp(20, janelaCom(null).w), null);
});

test("dois pedidos ao mesmo tempo recebem cada um a sua resposta", async () => {
  const pendentes: string[] = [];
  const { w } = janelaCom(id => { pendentes.push(id); });
  const a = pedirSessaoAoApp(1000, w);
  const b = pedirSessaoAoApp(1000, w);
  const responder = w.__nordAndroidSessao as (i: string, s: string) => void;
  responder(pendentes[0], JSON.stringify({ token: "a" }));
  responder(pendentes[1], JSON.stringify({ token: "b" }));
  assert.deepEqual(await a, { token: "a" });
  assert.deepEqual(await b, { token: "b" });
});

test("URL absoluta da API para o serviço do app", () => {
  assert.equal(apiAbsoluta("https://api.exemplo.com/api/v1/nord-tool/", "https://app.exemplo.com/x"), "https://api.exemplo.com/api/v1/nord-tool");
  assert.equal(apiAbsoluta("/api/v1/nord-tool", "https://app.exemplo.com/x"), "https://app.exemplo.com/api/v1/nord-tool");
});

test("informações do app instalado", async () => {
  const { infoDoApp, situacaoDoApp } = await import("./appAndroid.ts");
  assert.equal(infoDoApp("Mozilla/5.0 Chrome/130", {}), null);
  const antigo = infoDoApp("Mozilla/5.0 (Linux; Android 14; wv) NordToolAndroid/4.0", { NordAndroid: { sair: () => undefined } });
  assert.deepEqual(antigo && { versao: antigo.versao, nome: antigo.nomeVersao, verificar: antigo.verificar }, { versao: null, nome: null, verificar: null });
  let pedidos = 0;
  const novo = infoDoApp("NordToolAndroid/5.0", { NordAndroid: { versaoApp: () => 5, nomeVersaoApp: () => "5.0", verificarAtualizacao: () => { pedidos++; } } });
  assert.equal(novo?.versao, 5);
  assert.equal(novo?.nomeVersao, "5.0");
  novo?.verificar?.();
  assert.equal(pedidos, 1);
  assert.equal(novo?.instalar, null);
  let instalacoes = 0;
  const com10 = infoDoApp("NordToolAndroid/10.0", { NordAndroid: { versaoApp: () => 10, instalarUltimaVersao: () => { instalacoes++; } } });
  com10?.instalar?.();
  assert.equal(instalacoes, 1);
  const quebrado = infoDoApp("NordToolAndroid/5.0", { NordAndroid: { versaoApp: () => { throw new Error("x"); } } });
  assert.equal(quebrado?.versao, null);
  assert.equal(situacaoDoApp(null, 5), "antigo");
  assert.equal(situacaoDoApp(5, null), "desconhecido");
  assert.equal(situacaoDoApp(5, 5), "atualizado");
  assert.equal(situacaoDoApp(4, 5), "desatualizado");
});

test("reconhece iPhone, iPad e o iPad que se apresenta como Mac", () => {
  assert.equal(ehAparelhoApple("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"), true);
  assert.equal(ehAparelhoApple("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)"), true);
  assert.equal(ehAparelhoApple("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605", 5), true);
  assert.equal(ehAparelhoApple("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605", 0), false);
  assert.equal(ehAparelhoApple("Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile"), false);
  assert.equal(ehAparelhoApple(undefined), false);
});

test("sabe se está aberto pelo ícone da Tela de Início", () => {
  assert.equal(abertoComoApp({ navigator: { standalone: true } }), true);
  assert.equal(abertoComoApp({ matchMedia: () => ({ matches: true }) }), true);
  assert.equal(abertoComoApp({ matchMedia: () => ({ matches: false }), navigator: {} }), false);
  assert.equal(abertoComoApp({ matchMedia: () => { throw new Error("x"); } }), false);
  assert.equal(abertoComoApp(undefined), false);
});

test("o guia do iPhone some depois de instalado", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
  assert.equal(mostrarGuiaIphone(iphone, 5, false), true);
  assert.equal(mostrarGuiaIphone(iphone, 5, true), false);
  assert.equal(mostrarGuiaIphone("Mozilla/5.0 (Linux; Android 14) Chrome/130", 5, false), false);
});

test("pede para reinstalar só o app anterior à chave nova, e só quando a versão publicada já é da chave nova", async () => {
  const { precisaReinstalar, PRIMEIRA_VERSAO_CHAVE_NOVA } = await import("./appAndroid.ts");
  const app = (versao: number | null) => ({ versao, nomeVersao: null, verificar: null, instalar: null });
  assert.equal(PRIMEIRA_VERSAO_CHAVE_NOVA, 16);
  assert.equal(precisaReinstalar(app(15), 16), true);
  assert.equal(precisaReinstalar(app(null), 16), true, "app antigo que não sabe dizer a versão");
  assert.equal(precisaReinstalar(app(16), 16), false);
  assert.equal(precisaReinstalar(app(17), 17), false);
  assert.equal(precisaReinstalar(app(15), 15), false, "antes de publicar o 16.0 não há o que reinstalar");
  assert.equal(precisaReinstalar(app(15), null), false, "sem saber a versão publicada, não avisa");
  assert.equal(precisaReinstalar(null, 16), false, "fora do app");
});

test("botão de download: Exe e Apk no computador, só Apk no Android, nada no iPhone e dentro dos apps", () => {
  const pc = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130";
  assert.deepEqual(opcoesDeDownload(pc, false).map(o => o.tipo), ["exe", "apk"]);
  assert.deepEqual(opcoesDeDownload("Mozilla/5.0 (Linux; Android 14; SM-S911B) Chrome/130 Mobile", false).map(o => o.tipo), ["apk"]);
  assert.deepEqual(opcoesDeDownload("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", false), []);
  assert.deepEqual(opcoesDeDownload("Mozilla/5.0 (Linux; Android 14; wv) Chrome/130 NordToolAndroid/1.0", false), []);
  assert.deepEqual(opcoesDeDownload(pc, true), []);
  assert.equal(opcoesDeDownload(pc, false)[0].endereco, ENDERECO_EXE);
  assert.ok(ENDERECO_EXE.startsWith("https://github.com/nord-center-org/nord-tool-frontend/releases/download/exe-develop/"));
});
