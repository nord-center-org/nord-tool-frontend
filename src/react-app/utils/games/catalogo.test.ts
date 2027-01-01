import { test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { arteComVersao, CAPAS_JOGOS, HASH_ARTE_JOGOS } from "./capasJogos.ts";
import { FILTROS_CENTRAL, JOGOS, JOGOS_DA_VITRINE, destaquesDaCentral, destaquesCompletos, filtrarJogos, nomeJogo, permiteConexaoImportada } from "./catalogo.ts";

test("33 jogos, ids únicos, 1 a 8 jogadores", () => {
  assert.equal(JOGOS.length, 33);
  assert.equal(new Set(JOGOS.map(j => j.id)).size, 33);
  for (const j of JOGOS) {
    // Pedido do Nick: todos os jogos, sem exceção, de 1 (sozinho, com bots) a 8 jogadores.
    assert.equal(j.minJogadores, 1, j.id);
    assert.equal(j.maxJogadores, 8, j.id);
    assert.ok(j.regras.length > 0 && j.modos.length > 0, j.id);
  }
});

test("os 31 jogos públicos usam exclusivamente os nomes escolhidos, sem sufixo Nord-Edition", () => {
  const aprovados = {
    fighter: "Stray Bullet", fps: "Pixel Shot", ritmo: "Fire Pick", batata: "Hot Potato",
    bombas: "Bombardeio", caos: "Fast and Furious", cartas: "Four Colors", chefao: "Great Colossus",
    coroa: "Usurper", mineracao: "Dinamite Rush", espacial: "Space Run", cozinha: "Chaotic Kitchen",
    defesa: "Tower Defense", encaixe: "Tetris", masmorra: "Dungeon Knight", futebol: "Street Soccer",
    naval: "Naval war", horda: "Last Horde", tycoon: "New Business", kart: "Nord Kart",
    domino: "Dominó", micro: "Nord Grand Prix", run: "1945", parkour: "Parkour", pescaria: "Deep fishing",
    arkanoid: "Arkanoid", hexagonos: "Splef Paf", tanques: "Tank war", torres: "Worms", limiar: "Wilddraw", truco: "Truco",
  };
  assert.deepEqual(Object.fromEntries(JOGOS_DA_VITRINE.map(j => [j.id, j.nome])), aprovados);
  const proibidos = /krunker|gta|overcooked|uno\b|bomberman|mario|tetris|fall guys|battleship/i;
  for (const j of JOGOS) {
    assert.ok(!proibidos.test(j.resumo), j.id);
    if (!(j.id in aprovados)) assert.ok(!proibidos.test(j.nome), j.nome);
  }
});

test("SPEC-37: os nomes antigos do lote liberado não voltam ao catálogo, à busca nem às novidades", async () => {
  const lote: Record<string, [string, string]> = {
    cartas: ["UNO", "Four Colors"], cozinha: ["Overcooked", "Chaotic Kitchen"], ritmo: ["Guitar hero", "Fire Pick"],
    fighter: ["Metal Slug", "Stray Bullet"], futebol: ["Fifa Street", "Street Soccer"], micro: ["Fórmula 1", "Nord Grand Prix"],
    tycoon: ["Banco imobiliário", "New Business"], fps: ["Krunker", "Pixel Shot"], horda: ["Call of zombie", "Last Horde"],
    kart: ["Nord Kart Deluxe", "Nord Kart"], mineracao: ["Dynamike Rush", "Dinamite Rush"], chefao: ["Big Boss", "Great Colossus"],
    run: ["1945", "1945"], bombas: ["Bomberman", "Bombardeio"], hexagonos: ["Splef", "Splef Paf"],
  };
  const { NOVIDADES } = await import("../novidades.ts");
  const textos = [...JOGOS.flatMap(j => [j.nome, j.resumo, ...j.regras, ...j.controles, ...j.modos]), ...NOVIDADES.flatMap(n => [n.titulo, n.texto])];
  for (const [id, [antigo, novo]] of Object.entries(lote)) {
    assert.equal(nomeJogo(id), novo, id);
    assert.deepEqual(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, busca: novo }, new Set()).map(j => j.id).includes(id), true, novo);
    if (antigo === novo) continue;
    const padrao = new RegExp(`(?<![\\p{L}\\d-])${antigo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d]| Paf)`, "u");
    for (const texto of textos) assert.ok(!padrao.test(texto), `${antigo} em: ${texto}`);
  }
});

test("filtros da Central: busca sem acento, jogadores, 2D/3D, favoritos e disponíveis primeiro", () => {
  assert.deepEqual(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, busca: ["sumo", "dos", "hexagonos"].join(" ") }, new Set()).map(j => j.id), []);
  assert.deepEqual(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, busca: "splef" }, new Set()).map(j => j.id), ["hexagonos"]);
  assert.ok(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, dimensao: "3D" }, new Set()).every(j => j.dimensao === "3D"));
  assert.ok(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, jogadores: 8 }, new Set()).every(j => j.maxJogadores >= 8));
  assert.deepEqual(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, soFavoritos: true }, new Set(["cartas"])).map(j => j.id), ["cartas"]);
  assert.equal(filtrarJogos(JOGOS, FILTROS_CENTRAL, new Set())[0].disponivel, true);
});

test("ativos dos jogos gerados por código, salvo atlas autoral pinado do Wilddraw", () => {
  const atlas = fileURLToPath(new URL("../../components/games/jogos/limiar/kitInicialWilddraw.webp", import.meta.url));
  assert.equal(createHash("sha256").update(readFileSync(atlas)).digest("hex"), "c6d3785ebb503989c4641bea2b5f2c109d7272cf630fcf94db5073c202a8d3a3");
  const raizes = [fileURLToPath(new URL("../../components/games", import.meta.url)), fileURLToPath(new URL(".", import.meta.url))];
  const proibido = /\.(png|jpe?g|gif|webp|svg|bmp|ico|mp3|wav|ogg|m4a|aac|flac|mp4|webm|glb|gltf|obj|fbx|ttf|woff2?)$/i;
  const achados: string[] = [];
  const andar = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) andar(p);
      else if (proibido.test(nome) && p !== atlas) achados.push(p);
    }
  };
  raizes.forEach(andar);
  assert.deepEqual(achados, []);
});

test("a biblioteca oculta apenas os dois títulos retirados da vitrine sem apagar seus IDs", () => {
  const ordem = JOGOS.map(j => j.id);
  const escolhidos = destaquesDaCentral(JOGOS);
  assert.deepEqual(escolhidos.map(j => j.id), ["bombas", "kart", "cozinha", "hexagonos", "encaixe"]);
  assert.deepEqual(JOGOS.map(j => j.id), ordem);
  assert.equal(filtrarJogos(JOGOS, FILTROS_CENTRAL, new Set()).length, JOGOS_DA_VITRINE.length);
  assert.deepEqual(JOGOS.filter(j => !JOGOS_DA_VITRINE.includes(j)).map(j => j.id), ["duelo", "reliquia"]);
  const ocultos = new Set(["duelo", "reliquia"]);
  assert.deepEqual(filtrarJogos(JOGOS, { ...FILTROS_CENTRAL, soFavoritos: true }, ocultos), []);
});

test("a curadoria nunca recomenda um título ausente ou indisponível", () => {
  const reduzido = JOGOS.filter(j => j.id !== "bombas").map(j => j.id === "kart" ? { ...j, disponivel: false } : j);
  assert.deepEqual(destaquesDaCentral(reduzido).map(j => j.id), ["cozinha", "hexagonos", "encaixe"]);
  assert.deepEqual(destaquesDaCentral([]), []);
});

test("todos os jogos da vitrine têm capa local presente no bundle", () => {
  assert.deepEqual(Object.keys(CAPAS_JOGOS).sort(), JOGOS_DA_VITRINE.map(j => j.id).sort());
  for (const j of JOGOS_DA_VITRINE) {
    const capa = CAPAS_JOGOS[j.id];
    assert.ok(capa && capa.startsWith("/games-player/capas/"), j.id);
    const bytes = readFileSync(new URL("../../../../public" + capa, import.meta.url));
    if (capa.endsWith(".svg")) {
      assert.match(bytes.toString("utf8"), /^<svg[^>]+viewBox="[^"]+"/, j.id);
      continue;
    }
    assert.equal(bytes.readUInt16BE(0), 0xffd8, j.id);
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, j.id);
  }
});

test("Wilddraw usa a capa nova e o selo Recomp sem mudar os nomes", () => {
  assert.equal(CAPAS_JOGOS.limiar, "/games-player/capas/wilddraw-portal.jpg");
  assert.equal(JOGOS.find(j => j.id === "limiar")?.recomp, true);
  assert.equal(nomeJogo("limiar"), "Wilddraw");
  const selo = readFileSync(new URL("../../../../public/games-player/recomp-gold.jpg", import.meta.url));
  assert.equal(selo.readUInt16BE(0), 0xffd8);
  assert.equal(selo.readUInt16BE(selo.length - 2), 0xffd9);
});

test("nome oficial é o mesmo no catálogo e no título da partida", () => {
  for (const jogo of JOGOS_DA_VITRINE) assert.equal(nomeJogo(jogo.id), jogo.nome);
  assert.equal(nomeJogo("inexistente"), "Jogo");
  const f = { ...FILTROS_CENTRAL, busca: "1945" };
  assert.deepEqual(filtrarJogos(JOGOS, f, new Set()).map(jogo => jogo.id), ["run"]);
});

test("capas e selos usam versão derivada dos bytes distribuídos", () => {
  for (const caminho of [...Object.values(CAPAS_JOGOS), "/games-player/recomp-gold.jpg", "/games-player/nord-edition.jpg"]) {
    assert.ok(caminho);
    const bytes = readFileSync(new URL("../../../../public" + caminho, import.meta.url));
    const hash = createHash("sha256").update(bytes).digest("hex");
    assert.equal(HASH_ARTE_JOGOS[caminho], hash);
    assert.equal(arteComVersao(caminho), `${caminho}?v=${hash}`);
  }
  assert.equal(arteComVersao(undefined), undefined);
  assert.equal(arteComVersao("/não-registrado.jpg"), undefined);
});


test("E077: conexão e recentes compõem com gênero, vagas e favoritos", () => {
  const filtro = { ...FILTROS_CENTRAL, conexao:"online" as const, soRecentes:true, jogadores:4 };
  const recentes = new Set(["nativo-cartas","nativo-kart","local-qa"]);
  const lista=filtrarJogos(JOGOS,filtro,new Set(),recentes);
  assert.deepEqual(new Set(lista.map(j=>j.id)),new Set(["cartas","kart"]));
  assert.ok(lista.every(j=>j.disponivel&&j.maxJogadores>=4));
  assert.deepEqual(filtrarJogos(JOGOS,{...filtro,soFavoritos:true},new Set(["kart"]),recentes).map(j=>j.id),["kart"]);
  assert.equal(permiteConexaoImportada("snes",true,"online"),true);
  assert.equal(permiteConexaoImportada("snes",false,"online"),false);
  assert.equal(permiteConexaoImportada("ps2",true,"online"),false);
  assert.equal(permiteConexaoImportada("ps2",true,"local"),true);
});

test("E078: 31 destaques próprios, curadoria primeiro, ocultos preservados",()=>{const curados=destaquesDaCentral(JOGOS);const todos=destaquesCompletos(JOGOS);assert.equal(todos.length,JOGOS_DA_VITRINE.filter(j=>j.disponivel).length);assert.equal(new Set(todos.map(j=>j.id)).size,todos.length);assert.deepEqual(todos.slice(0,curados.length),curados);assert.equal(todos.some(j=>j.id==="duelo"||j.id==="reliquia"),false);});
