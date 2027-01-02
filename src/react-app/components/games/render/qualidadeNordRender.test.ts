import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { ControleQualidade, PERFIS, chaveAparelho, lerEscolha, nivelPorQuadros, configurarQualidade, preferenciaQualidade, type Armazenamento, type NivelQualidade } from "./qualidadeNordRender.ts";
import { criarNordRender } from "./nordRender.ts";

const memoria = (): Armazenamento & { dados: Map<string, string> } => { const dados = new Map<string, string>(); return { dados, getItem: k => dados.get(k) ?? null, setItem: (k, v) => { dados.set(k, v); } }; };
const quadros = (ms: number, n = 200) => Array.from({ length: n }, () => ms);

test("níveis pelos quadros: 60 fps Alta, 40 Média, 20 Baixa; pouca amostra fica em Média", () => {
  assert.equal(nivelPorQuadros(quadros(16.7)), "alta");
  assert.equal(nivelPorQuadros(quadros(25)), "media");
  assert.equal(nivelPorQuadros(quadros(50)), "baixa");
  assert.equal(nivelPorQuadros([...quadros(16.7, 180), ...quadros(45, 20)]), "baixa");
  assert.equal(nivelPorQuadros(quadros(16, 5)), "media");
  assert.equal(nivelPorQuadros([...quadros(16.7), 9999]), "alta", "uma travada só não derruba o p95");
  assert.equal(nivelPorQuadros([...quadros(16.7, 180), ...quadros(400, 20)]), "baixa", "travadas de 400 ms com a aba visível contam");
  assert.equal(nivelPorQuadros([...quadros(16.7), Number.NaN, -5, Infinity]), "alta");
});

test("perfis só sobem de Baixa a Ultra e Baixa desliga a sombra antes de cortar conteúdo", () => {
  const ordem: NivelQualidade[] = ["baixa", "media", "alta", "ultra"];
  for (let i = 1; i < ordem.length; i++) {
    assert.ok(PERFIS[ordem[i]].orcamentoPixels > PERFIS[ordem[i - 1]].orcamentoPixels);
    assert.ok(PERFIS[ordem[i]].mapaSombra >= PERFIS[ordem[i - 1]].mapaSombra);
  }
  assert.equal(PERFIS.baixa.sombras, false);
  assert.equal(PERFIS.alta.orcamentoPixels, 1_130_000);
});

test("mede 3 s, decide, salva por aparelho e não mede de novo na volta", () => {
  const a = memoria(), chave = chaveAparelho("ua", 1080, 2400, 2.75), mudou: NivelQualidade[] = [];
  const c = new ControleQualidade(a, chave, n => mudou.push(n));
  assert.equal(c.nivel, "media");
  let decidiu = false;
  for (let t = 0; t < 3100 && !decidiu; t += 50) decidiu = c.registrar(50);
  assert.equal(decidiu, true);
  assert.deepEqual(mudou, ["baixa"]);
  assert.deepEqual(lerEscolha(a, chave), { nivel: "baixa", manual: false });
  const volta = new ControleQualidade(a, chave, n => mudou.push(n));
  assert.equal(volta.nivel, "baixa");
  assert.equal(volta.registrar(16), false);
  assert.ok(chave.startsWith("nordgames:qualidade:"));
  assert.notEqual(chave, chaveAparelho("ua", 1920, 1080, 1));
  assert.equal(chave, chaveAparelho("ua", 2400, 1080, 2.75));
});

test("Ultra só manual, e o automático volta a medir", () => {
  const a = memoria(), mudou: NivelQualidade[] = [];
  const c = new ControleQualidade(a, "k", n => mudou.push(n));
  for (let t = 0; t < 3100; t += 16) c.registrar(16);
  assert.equal(c.nivel, "alta");
  c.escolher("ultra");
  assert.deepEqual(lerEscolha(a, "k"), { nivel: "ultra", manual: true });
  assert.equal(c.registrar(80), false);
  c.escolher(null);
  for (let t = 0; t < 3100; t += 40) c.registrar(40);
  assert.equal(c.nivel, "baixa");
  assert.deepEqual(mudou, ["alta", "ultra", "media", "baixa"], "ao voltar ao automático passa por Média antes de medir");
  a.setItem("x", "{lixo"); assert.equal(lerEscolha(a, "x"), null);
  a.setItem("y", JSON.stringify({ nivel: "maxima" })); assert.equal(lerEscolha(a, "y"), null);
  assert.equal(lerEscolha(null, "k"), null);
});

test("definirPerfil troca sombra e mapa ao vivo e devolve a sombra ao subir", () => {
  const tela = { addEventListener() {}, removeEventListener() {}, remove() {} };
  const gl = { domElement: tela, shadowMap: { enabled: false, type: 0 }, setPixelRatio() {}, setSize() {}, render() {}, dispose() {} } as unknown as T.WebGLRenderer;
  const nord = criarNordRender({ fabrica: () => gl, dinamica: false })!;
  const cena = new T.Scene(), luz = new T.DirectionalLight(), malha = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial());
  nord.sombrear(luz, 10); cena.add(luz, malha);
  const versao = malha.material.version;
  nord.definirPerfil(PERFIS.baixa, cena);
  assert.equal(gl.shadowMap.enabled, false); assert.equal(luz.castShadow, false); assert.equal(luz.shadow.mapSize.x, 512);
  assert.ok(malha.material.version > versao);
  nord.definirPerfil(PERFIS.alta, cena);
  assert.equal(gl.shadowMap.enabled, true); assert.equal(luz.castShadow, true); assert.equal(luz.shadow.mapSize.x, 2048);
});

test("voltar ao automático e recarregar antes de medir mede de novo, não fica no Ultra", () => {
  const a = memoria(), mudou: NivelQualidade[] = [];
  const c = new ControleQualidade(a, "k", n => mudou.push(n));
  c.escolher("ultra");
  c.escolher(null);
  assert.deepEqual(lerEscolha(a, "k"), { nivel: "media", manual: false, pendente: true });
  const recarregado = new ControleQualidade(a, "k", n => mudou.push(n));
  let decidiu = false;
  for (let t = 0; t < 3100 && !decidiu; t += 40) decidiu = recarregado.registrar(40);
  assert.equal(decidiu, true, "voltou a medir depois do recarregamento");
  assert.equal(recarregado.nivel, "baixa");
  assert.deepEqual(lerEscolha(a, "k"), { nivel: "baixa", manual: false });
});

test("aba oculta e dt inválido não contam; janela limitada", () => {
  const a = memoria();
  const c = new ControleQualidade(a, "k", () => {});
  assert.equal(c.registrar(5000, false), false);
  assert.equal(c.registrar(Number.NaN), false);
  assert.equal(c.registrar(-16), false);
  assert.equal(c.registrar(Infinity), false);
  for (let t = 0; t < 2900; t += 16) assert.equal(c.registrar(16), false);
  assert.equal(c.registrar(3000, false), false, "aba oculta não completa a janela");
  let decidiu = false;
  for (let i = 0; i < 20 && !decidiu; i++) decidiu = c.registrar(16);
  assert.equal(decidiu, true);
  assert.equal(c.nivel, "alta");
  const longo = new ControleQualidade(memoria(), "k", () => {}, 60_000);
  for (let i = 0; i < 5000; i++) longo.registrar(4);
  assert.equal(longo.nivel, "media", "ainda medindo, sem guardar quadros sem fim");
});

test("voltar ao automático desce para Média na hora e mede a partir dela, antes e depois de recarregar", () => {
  const a = memoria(); const k = "k-neutro"; const mudou: NivelQualidade[] = [];
  const c = new ControleQualidade(a, k, n => mudou.push(n), 100);
  c.escolher("ultra");
  c.escolher(null);
  assert.equal(c.nivel, "media", "o diagnóstico não roda em Ultra");
  assert.deepEqual(mudou, ["ultra", "media"], "o jogo é avisado na hora");
  assert.deepEqual(lerEscolha(a, k), { nivel: "media", manual: false, pendente: true });
  const recarregado = new ControleQualidade(a, k, () => {}, 300);
  assert.equal(recarregado.nivel, "media");
  for (let i = 0; i < 30; i++) recarregado.registrar(16);
  assert.equal(recarregado.nivel, "alta");
});

test("Ultra automático salvo é inválido e faz medir de novo a partir de Média", () => {
  const a = memoria(); const k = "k-ultra";
  a.setItem(k, JSON.stringify({ nivel: "ultra", manual: false }));
  assert.equal(lerEscolha(a, k), null);
  const c = new ControleQualidade(a, k, () => {}, 100);
  assert.equal(c.nivel, "media");
  assert.equal(c.registrar(200), true, "mediu de novo");
  a.setItem(k, JSON.stringify({ nivel: "alta", manual: false, pendente: true }));
  assert.equal(new ControleQualidade(a, k, () => {}, 100).nivel, "media", "pendente recomeça em Média");
});

test("aparelho muito lento com seis quadros em três segundos não fica em Média", () => {
  const a = memoria(), c = new ControleQualidade(a, "lento", () => {});
  for (let i = 0; i < 5; i++) assert.equal(c.registrar(500), false);
  assert.equal(c.registrar(500), true);
  assert.equal(c.nivel, "baixa");
  assert.deepEqual(lerEscolha(a, "lento"), { nivel: "baixa", manual: false });
});

test("preferência do painel vale na arena atual e na próxima, só neste aparelho", () => {
  const a = memoria(), muda: NivelQualidade[] = [];
  const c = new ControleQualidade(a, "painel-a", n => muda.push(n));
  const outro = new ControleQualidade(a, "painel-b", () => {});
  configurarQualidade(a, "painel-a", "ultra");
  c.registrar(0); // Mesmo com a partida pausada.
  assert.equal(c.nivel, "ultra");
  assert.equal(outro.nivel, "media");
  assert.equal(preferenciaQualidade(a, "painel-a"), "ultra");
  assert.equal(new ControleQualidade(a, "painel-a", () => {}).nivel, "ultra");
  configurarQualidade(a, "painel-a", null);
  c.registrar(0);
  assert.equal(c.nivel, "media");
  assert.equal(c.manual, false);
  for (let i = 0; i < 100; i++) c.registrar(40);
  assert.deepEqual(muda, ["ultra", "media", "baixa"]);
  assert.equal(preferenciaQualidade(a, "painel-a"), null);
  assert.equal(new ControleQualidade(a, "painel-a", () => {}).nivel, "baixa");
});

test("preferência explícita ainda funciona sem localStorage", () => {
  configurarQualidade(null, "painel-sem-storage", "alta");
  assert.equal(preferenciaQualidade(null, "painel-sem-storage"), "alta");
  assert.equal(new ControleQualidade(null, "painel-sem-storage", () => {}).nivel, "alta");
  configurarQualidade(null, "painel-sem-storage", null);
  assert.equal(new ControleQualidade(null, "painel-sem-storage", () => {}).nivel, "media");
});

test("voltar ao automático na sessão prevalece mesmo se o storage não aceitar gravação", () => {
  const a = { getItem: () => JSON.stringify({ nivel: "ultra", manual: true }), setItem: () => { throw new Error("quota"); } };
  configurarQualidade(a, "painel-quota", null);
  const c = new ControleQualidade(a, "painel-quota", () => {});
  assert.equal(c.manual, false);
  assert.equal(c.nivel, "media");
});
