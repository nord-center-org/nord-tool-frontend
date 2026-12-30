import { NICHOS, GRUPOS_TRANSVERSAIS } from "./nichos.ts";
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
  assert.deepEqual(r.map(g => g.title), ["Pessoal", "Fitness", "Músicos", "Games", "Marketing"]);
  assert.ok(r.find(g => g.title === "Marketing")?.items.some(i => i.label === "Marketing"));
  assert.ok(buscarNoMenu(GRUPOS_NAVEGACAO, "organizacional").flatMap(g => g.items).some(i => i.path === "/organizacional/cronograma"));
});

test("menu por nichos: Ferramentas intacta, primeiro o uso pessoal e depois a obra", () => {
  assert.deepEqual(GRUPOS_NAVEGACAO.map(g => g.title), ["Visão Geral", "Ferramentas", "Pessoal", "Fitness", "Músicos", "Games",
    "Planejamento da obra", "Campo", "Qualidade e materiais", "Entrega", "Equipe", "Marketing", "Ajuda"]);
  assert.deepEqual(GRUPOS_NAVEGACAO.find(g => g.title === "Ferramentas")!.items.map(i => i.path), ["/ferramentas/mapas-mentais",
    "/ferramentas/editor-pdf", "/ferramentas/editor-imagem", "/ferramentas/editor-video", "/ferramentas/editor-audio", "/ferramentas/design"]);
  const pessoal = GRUPOS_NAVEGACAO.find(x => x.title === "Pessoal")!;
  for (const nome of ["Bloco de notas", "Desenvolvimento acadêmico", "Caixinha", "Casamento"]) assert.ok(pessoal.items.some(i => i.label === nome), nome);
  for (const titulo of Object.keys(CARDS_DO_INICIO)) assert.ok(GRUPOS_NAVEGACAO.some(x => x.title === titulo), titulo);
});

test("quem só tem os acessos básicos não vê nenhum grupo da obra", () => {
  const basicas = new Set(["/", "/sac", "/mapeamentos/bloco-notas", "/gestao/caixinha", "/gestao/treinos", "/gestao/academico",
    "/gestao/games", ...GRUPOS_NAVEGACAO.find(g => g.title === "Ferramentas")!.items.map(i => i.path)]);
  const r = gruposPermitidos(GRUPOS_NAVEGACAO, p => basicas.has(p));
  assert.deepEqual(r.map(g => g.title), ["Visão Geral", "Ferramentas", "Pessoal", "Fitness", "Games", "Ajuda"]);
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


test("SPEC-34: cinco nichos, os grupos de Obras e as entradas transversais", () => {
  assert.deepEqual(NICHOS.map(n => n.id).sort(), ["fitness", "games", "musicos", "obras", "pessoal"]);
  const porNicho = (id: string) => NICHOS.find(n => n.id === id)!.grupos.flatMap(g => g.items.map(i => i.path));
  assert.deepEqual(porNicho("fitness"), ["/gestao/treinos"]);
  assert.deepEqual(porNicho("musicos"), ["/gestao/repertorio"]);
  assert.deepEqual(porNicho("games"), ["/gestao/games"]);
  assert.deepEqual(porNicho("pessoal"), ["/mapeamentos/bloco-notas", "/gestao/caixinha", "/gestao/financeiro", "/gestao/academico", "/gestao/casamento"]);
  assert.deepEqual(NICHOS.find(n => n.id === "obras")!.grupos.map(g => g.title), ["Planejamento da obra", "Campo", "Qualidade e materiais", "Entrega", "Equipe"]);
  assert.deepEqual(GRUPOS_TRANSVERSAIS.map(g => g.title), ["Visão Geral", "Ferramentas", "Marketing", "Ajuda"]);
  assert.equal(buscarNoMenu(GRUPOS_NAVEGACAO, "obras").flatMap(g => g.items).length, 18);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "saúde dieta").flatMap(g => g.items.map(i => i.path)), ["/gestao/treinos"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "Casamento").flatMap(g => g.items.map(i => i.path)), ["/gestao/casamento"]);
  assert.deepEqual(buscarNoMenu(GRUPOS_NAVEGACAO, "estúdio e divulgação").flatMap(g => g.items.map(i => i.path)), ["/gestao/repertorio", "/gestao/marketing"]);
});

test("SPEC-34: nenhuma tela antiga perdida e favoritos mantêm o destino", () => {
  const antigos = ["/", "/lugia", "/ferramentas/mapas-mentais", "/ferramentas/editor-pdf", "/ferramentas/editor-imagem",
    "/ferramentas/editor-video", "/ferramentas/editor-audio", "/ferramentas/design", "/mapeamentos/bloco-notas", "/gestao/caixinha",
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
