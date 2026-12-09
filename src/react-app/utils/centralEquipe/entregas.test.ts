import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAVE_GITHUB_PENDENTE, consumirRetornoGithub, inicioOAuthGithub, bloqueioMerge, ordenarEntregas, REPOSITORIOS_ENTREGAS, repoEntregaValido, urlOriginalEntrega, linhaDoTempo, novosMesclados, resumoEntregas, rotuloCi, rotuloExecucao, tempoRelativo, tipoExecucao, type Entregas } from "./entregas.ts";

const base: Entregas = {
  configurado: true, organizacao: "org", atualizadoEm: "2026-12-05T13:00:00Z", erro: null,
  repositorios: [{
    nome: "app", url: null, erro: null,
    abertos: [
      { numero: 9, titulo: "a", autor: "x", branch: "f", url: null, rascunho: false, ci: "FALHA", atualizadoEm: null, mescladoEm: null },
      { numero: 8, titulo: "b", autor: "x", branch: "g", url: null, rascunho: true, ci: "SUCESSO", atualizadoEm: null, mescladoEm: null },
    ],
    mesclados: [
      { numero: 7, titulo: "hoje", autor: "x", branch: "h", url: null, rascunho: false, ci: null, atualizadoEm: null, mescladoEm: "2026-12-05T12:50:00Z" },
      { numero: 6, titulo: "ontem", autor: "x", branch: "i", url: null, rascunho: false, ci: null, atualizadoEm: null, mescladoEm: "2026-12-04T12:00:00Z" },
    ],
    execucoes: [
      { id: 1, nome: "CD (Railway)", branch: "develop", evento: "push", status: "in_progress", conclusao: null, commit: "feat: y", iniciadoEm: "2026-12-05T12:55:00Z", atualizadoEm: "2026-12-05T12:58:00Z", url: null },
      { id: 2, nome: "Build & Testes", branch: "develop", evento: "push", status: "completed", conclusao: "failure", commit: "", iniciadoEm: "2026-12-05T11:00:00Z", atualizadoEm: null, url: null },
    ],
  }],
};

test("resumo conta abertos, CI falhando, Actions rodando e mesclados hoje (horário de Brasília)", () => {
  assert.deepEqual(resumoEntregas(base, new Date("2026-12-05T13:00:00Z")), { abertos: 2, ciFalhando: 1, rodando: 1, mescladosHoje: 1 });
});

test("rótulos de CI e das execuções sempre têm texto, não só cor", () => {
  assert.deepEqual(rotuloCi("FALHA"), { texto: "CI falhou", tom: "falha" });
  assert.deepEqual(rotuloCi(null), { texto: "Sem CI", tom: "neutro" });
  assert.equal(rotuloExecucao("queued", null).texto, "Na fila");
  assert.equal(rotuloExecucao("in_progress", null).tom, "rodando");
  assert.deepEqual(rotuloExecucao("completed", "failure"), { texto: "Falhou", tom: "falha" });
  assert.equal(rotuloExecucao("completed", "algo_novo").texto, "Concluída");
});

test("tipo da execução: deploy, build ou outro", () => {
  assert.equal(tipoExecucao("CD (Railway)"), "deploy");
  assert.equal(tipoExecucao("Aplicar no Railway (develop)"), "deploy");
  assert.equal(tipoExecucao("Build & Testes"), "build");
  assert.equal(tipoExecucao("Secret Scanning"), "outro");
});

test("linha do tempo junta mesclados e Actions, do mais novo ao mais antigo", () => {
  const eventos = linhaDoTempo(base);
  assert.deepEqual(eventos.map(e => e.chave), ["x:app:1", "m:app:7", "x:app:2", "m:app:6"]);
  assert.equal(eventos[0].detalhe, "CD (Railway) em develop: Rodando");
  assert.equal(eventos[2].titulo, "Build & Testes", "sem mensagem de commit, usa o nome");
  assert.equal(linhaDoTempo(base, 2).length, 2);
});

test("novos mesclados só aparecem depois da primeira consulta", () => {
  assert.deepEqual(novosMesclados(null, base), []);
  const antes: Entregas = { ...base, repositorios: [{ ...base.repositorios[0], mesclados: base.repositorios[0].mesclados.slice(1) }] };
  assert.deepEqual(novosMesclados(antes, base), ["app#7"]);
});

test("tempo relativo em português", () => {
  const agora = new Date("2026-12-05T13:00:00Z");
  assert.equal(tempoRelativo("2026-12-05T12:59:30Z", agora), "agora");
  assert.equal(tempoRelativo("2026-12-05T12:45:00Z", agora), "há 15 min");
  assert.equal(tempoRelativo("2026-12-05T10:00:00Z", agora), "há 3 h");
  assert.equal(tempoRelativo("2026-12-04T13:00:00Z", agora), "ontem");
  assert.equal(tempoRelativo(null, agora), "");
});

test("merge falha fechado sem autorização, CI verde e commit exato em develop", () => {
  const pr = { ...base.repositorios[0].abertos[0], ci: "SUCESSO" as const, destino: "develop", headSha: "a".repeat(40) };
  assert.equal(bloqueioMerge(pr, true), null, "listas REST nem sempre informam mergeabilidade antes da confirmação");
  assert.equal(bloqueioMerge({ ...pr, mergeavel: true }, true), null);
  assert.match(bloqueioMerge(pr, false) ?? "", /não habilitado/);
  assert.match(bloqueioMerge(pr, true, true) ?? "", /atualizada/);
  assert.match(bloqueioMerge({ ...pr, ci: "RODANDO" }, true) ?? "", /CI/);
  assert.match(bloqueioMerge({ ...pr, ci: null }, true) ?? "", /CI/);
  assert.match(bloqueioMerge({ ...pr, rascunho: true }, true) ?? "", /pronto/);
  assert.match(bloqueioMerge({ ...pr, mergeavel: false }, true) ?? "", /bloqueou/);
  assert.match(bloqueioMerge({ ...pr, destino: "main" }, true) ?? "", /develop/);
  assert.match(bloqueioMerge({ ...pr, headSha: "aabbaabb" }, true) ?? "", /commit/);
});

test("agrega os quatro repositórios e ordena sem alterar a origem", () => {
  assert.deepEqual(Object.values(REPOSITORIOS_ENTREGAS), ["Scripts", "Backend", "Frontend", "Infra"]);
  assert.equal(repoEntregaValido("nord-tool-backend"), true);
  assert.equal(repoEntregaValido("outro-repo"), false);
  assert.equal(repoEntregaValido("__proto__"), false);
  const lista = [{ data: null }, { data: "2026-12-09T12:00:00Z" }, { data: "2026-12-09T16:00:00Z" }];
  assert.deepEqual(ordenarEntregas(lista, e => e.data), [lista[2], lista[1], lista[0]]);
  assert.equal(lista[0].data, null);
});

test("links de PRs/jobs apenas abrem a origem https do GitHub", () => {
  assert.equal(urlOriginalEntrega("https://github.com/nord-center-org/nord-tool-frontend/pull/330"),
    "https://github.com/nord-center-org/nord-tool-frontend/pull/330");
  assert.equal(urlOriginalEntrega("https://github.com.fake.example/"), null);
  assert.equal(urlOriginalEntrega("javascript:alert(1)"), null);
  assert.equal(urlOriginalEntrega("http://github.com/"), null);
});

test("OAuth liga apenas à autorização HTTPS do GitHub e exige um único state", () => {
  const state = "fixture_state_do_github_-123456789";
  const caminho = "/login/oauth/authorize?state=" + state;
  assert.deepEqual(inicioOAuthGithub("https://github.com" + caminho), { url: "https://github.com" + caminho, state });
  for (const ruim of [
    "https://github.com.evil.test" + caminho, "http://github.com" + caminho, "https://github.com:8080" + caminho,
    "https://other@github.com" + caminho, "https://github.com/login?state=" + state, "https://github.com" + caminho + "#hash",
    "https://github.com" + caminho + "&state=outra", "https://github.com/login/oauth/authorize?state=sem-estado-valido",
  ]) assert.equal(inicioOAuthGithub(ruim), null, ruim);
});

test("OAuth confirmar aceita apenas o nonce da mesma aba, enquanto válido e uma vez", () => {
  const state = "fixture_state_do_github_-123456789";
  const itens = new Map<string, string>();
  const storage = { getItem: (k: string) => itens.get(k) ?? null, removeItem: (k: string) => void itens.delete(k) };
  const preencher = () => itens.set(CHAVE_GITHUB_PENDENTE, JSON.stringify({ state, iniciouEm: 1000 }));
  preencher();
  assert.equal(consumirRetornoGithub(storage, state + "outra", 1100), false);
  assert.equal(consumirRetornoGithub(storage, state, 1100), true);
  assert.equal(consumirRetornoGithub(storage, state, 1101), false);
  preencher();
  assert.equal(consumirRetornoGithub(storage, state, 601_000), false);
  assert.equal(itens.size, 0);
});
