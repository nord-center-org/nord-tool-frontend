import { itensFavoritos } from "./menuFavoritos.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { GRUPOS_NAVEGACAO, CARDS_DO_INICIO, buscarNoMenu, descricaoDoGrupo, gruposPermitidos, normalizarBusca } from "./navegacao.ts";

test("busca 'chaves' mostra só o Controle de chaves", () => {
  const r = buscarNoMenu(GRUPOS_NAVEGACAO, "chaves");
  assert.deepEqual(r.flatMap(g => g.items.map(i => i.label)), ["Controle de chaves"]);
});

test("busca ignora acento e maiúsculas e aceita várias palavras", () => {
  assert.equal(normalizarBusca(" Medições "), "medicoes");
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "MEDICOES").flatMap(g => g.items.map(i => i.path)), ["/organizacional/medicoes"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "controle lote").flatMap(g => g.items.map(i => i.path)), ["/mapeamentos/lote-ceramica"]);
  assert.equal(buscarNoMenu(GRUPOS_NAVEGACAO, "   ").length, GRUPOS_NAVEGACAO.length);
  assert.equal(buscarNoMenu(GRUPOS_NAVEGACAO, "zzz").length, 0);
});

test("busca pelo nome antigo do grupo ainda acha as telas", () => {
  const r = buscarNoMenu(GRUPOS_NAVEGACAO, "gestão individual");
  assert.deepEqual(r.map(g => g.title), ["Pessoal", "Estúdio e divulgação"]);
  assert.ok(r.find(g => g.title === "Estúdio e divulgação")?.items.some(i => i.label === "Marketing"));
  assert.ok(buscarNoMenu(GRUPOS_NAVEGACAO, "organizacional").flatMap(g => g.items).some(i => i.path === "/organizacional/cronograma"));
});

test("menu e Início usam as seções anteriores aos nichos", () => {
  assert.deepEqual(GRUPOS_NAVEGACAO.map(g => g.title), ["Visão Geral", "Ferramentas", "Pessoal", "Estúdio e divulgação",
    "Planejamento da obra", "Campo", "Qualidade e materiais", "Entrega", "Equipe", "Ajuda"]);
  assert.deepEqual(GRUPOS_NAVEGACAO.find(g => g.title === "Ferramentas")!.items.map(i => i.path), ["/ferramentas/mapas-mentais",
    "/ferramentas/editor-pdf", "/ferramentas/caixa-pdf", "/ferramentas/colar-limpo", "/ferramentas/clipboard", "/ferramentas/editor-codigo", "/ferramentas/csv-sql", "/ferramentas/visualizador-office", "/ferramentas/visualizador-dxf", "/ferramentas/visualizador-ifc", "/ferramentas/editor-imagem", "/ferramentas/captura-anotada", "/ferramentas/gravacao-tela", "/ferramentas/editor-video", "/ferramentas/editor-audio", "/ferramentas/player-estudo", "/ferramentas/player-midia", "/ferramentas/design",
    "/ferramentas/explorador", "/ferramentas/analisador-disco", "/ferramentas/hardware", "/ferramentas/perifericos", "/ferramentas/processos", "/ferramentas/monitores", "/ferramentas/integracoes", "/ferramentas/so-nordtool", "/ferramentas/perfis", "/ferramentas/projetos", "/ferramentas/widgets", "/ferramentas/saude-pc", "/ferramentas/velocidade-disco", "/ferramentas/limpeza", "/ferramentas/desinstalador", "/ferramentas/inicializacao", "/ferramentas/ajustes-windows", "/ferramentas/zonas-janela", "/ferramentas/energia", "/ferramentas/atalhos-acoes", "/ferramentas/macros", "/ferramentas/remapear-teclado", "/ferramentas/botoes-mouse", "/ferramentas/dock", "/ferramentas/auto-click", "/ferramentas/wifi", "/ferramentas/fixar-topo", "/ferramentas/teste-rede", "/ferramentas/catalogo-iso"]);
  const pessoal = GRUPOS_NAVEGACAO.find(x => x.title === "Pessoal")!;
  for (const nome of ["Bloco de notas", "Desenvolvimento acadêmico", "Caixinha", "Casamento", "Treinos", "Games"]) assert.ok(pessoal.items.some(i => i.label === nome), nome);
  assert.deepEqual(Object.keys(CARDS_DO_INICIO), GRUPOS_NAVEGACAO.slice(1, -1).map(g => g.title));
});

test("quem só tem os acessos básicos não vê nenhum grupo da obra", () => {
  const basicas = new Set(["/", "/sac", "/mapeamentos/bloco-notas", "/gestao/caixinha", "/gestao/treinos", "/gestao/academico",
    "/gestao/games", ...GRUPOS_NAVEGACAO.find(g => g.title === "Ferramentas")!.items.map(i => i.path)]);
  const r = gruposPermitidos(GRUPOS_NAVEGACAO, p => basicas.has(p));
  assert.deepEqual(r.map(g => g.title), ["Visão Geral", "Ferramentas", "Pessoal", "Ajuda"]);
});

test("permissões escondem telas e grupos vazios", () => {
  const r = gruposPermitidos(GRUPOS_NAVEGACAO, p => p === "/" || p === "/entrega");
  assert.deepEqual(r.map(g => g.title), ["Visão Geral", "Entrega"]);
  assert.deepEqual(r[1].items.map(i => i.path), ["/entrega"]);
});

test("descrição do card sai dos nomes das telas", () => {
  const g = (n: number) => ({ title: "x", items: Array.from({ length: n }, (_, i) => ({ path: `/${i}`, label: `T${i}`, icon: GRUPOS_NAVEGACAO[0].items[0].icon })) });
  assert.equal(descricaoDoGrupo(g(0)), "Nenhuma tela liberada");
  assert.equal(descricaoDoGrupo(g(1)), "T0");
  assert.equal(descricaoDoGrupo(g(3)), "T0, T1 e T2");
  assert.equal(descricaoDoGrupo(g(6)), "T0, T1, T2, T3 e mais 2");
});

test("nenhuma rota repetida", () => {
  const paths = GRUPOS_NAVEGACAO.flatMap(g => g.items.map(i => i.path));
  assert.equal(new Set(paths).size, paths.length);
});


test("a busca mantém atalhos úteis e encontra Estúdio e Marketing juntos", () => {
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "saúde dieta").flatMap(g => g.items.map(i => i.path)), ["/gestao/treinos"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "Casamento").flatMap(g => g.items.map(i => i.path)), ["/gestao/casamento"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "estúdio e divulgação").flatMap(g => g.items.map(i => i.path)), ["/gestao/repertorio", "/gestao/marketing"]);
});

test("nenhuma rota perdida e favoritos mantêm destino e permissões", () => {
  const antigos = ["/", "/lugia", "/ferramentas/mapas-mentais", "/ferramentas/editor-pdf", "/ferramentas/editor-imagem",
    "/ferramentas/editor-video", "/ferramentas/editor-audio", "/ferramentas/design", "/ferramentas/explorador", "/ferramentas/analisador-disco", "/ferramentas/hardware", "/ferramentas/perifericos", "/ferramentas/processos", "/ferramentas/monitores", "/ferramentas/integracoes", "/ferramentas/so-nordtool", "/ferramentas/perfis", "/ferramentas/projetos", "/ferramentas/widgets", "/ferramentas/saude-pc", "/ferramentas/velocidade-disco", "/ferramentas/limpeza", "/ferramentas/desinstalador", "/ferramentas/inicializacao", "/ferramentas/ajustes-windows", "/ferramentas/zonas-janela", "/ferramentas/energia", "/ferramentas/atalhos-acoes", "/ferramentas/macros", "/ferramentas/remapear-teclado", "/ferramentas/botoes-mouse", "/ferramentas/dock", "/ferramentas/auto-click", "/ferramentas/wifi", "/ferramentas/fixar-topo", "/ferramentas/teste-rede", "/ferramentas/catalogo-iso", "/ferramentas/visualizador-office", "/ferramentas/visualizador-dxf", "/ferramentas/visualizador-ifc", "/ferramentas/player-estudo", "/ferramentas/player-midia", "/ferramentas/captura-anotada", "/ferramentas/gravacao-tela", "/ferramentas/caixa-pdf", "/ferramentas/colar-limpo", "/ferramentas/clipboard", "/ferramentas/editor-codigo", "/ferramentas/csv-sql", "/mapeamentos/bloco-notas", "/gestao/caixinha",
    "/gestao/financeiro", "/gestao/treinos", "/gestao/academico", "/gestao/casamento", "/gestao/games", "/gestao/repertorio", "/gestao/marketing",
    "/organizacional/cronograma", "/organizacional/escadinha", "/organizacional/fluxograma", "/organizacional/projetos", "/organizacional/medicoes",
    "/organizacional/diario-obras", "/mapeamentos/conferencias", "/mapeamentos/pendencias", "/mapeamentos/relatorio-fotografico", "/mapeamentos/placas",
    "/organizacional/fvs", "/organizacional/rte", "/mapeamentos/cubicagem", "/mapeamentos/lote-ceramica", "/entrega", "/central-equipe",
    "/organizacional/controle-chaves", "/treinamentos", "/sac"];
  assert.deepEqual(GRUPOS_NAVEGACAO.flatMap(g => g.items.map(i => i.path)).sort(), antigos.sort());
  const favoritos = ["/gestao/casamento", "/gestao/treinos", "/gestao/repertorio", "/gestao/games"];
  assert.deepEqual(itensFavoritos(favoritos, GRUPOS_NAVEGACAO).map(i => i.path), favoritos);
  const permitidos = gruposPermitidos(GRUPOS_NAVEGACAO, p => p !== "/gestao/repertorio");
  assert.deepEqual(itensFavoritos(favoritos, permitidos).map(i => i.path), favoritos.filter(p => p !== "/gestao/repertorio"));
});
