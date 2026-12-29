import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { ControleQualidade, PERFIS, chaveAparelho, lerEscolha, nivelPorQuadros, type Armazenamento, type NivelQualidade } from "./qualidadeNordRender.ts";
import { criarNordRender } from "./nordRender.ts";

const memoria = (): Armazenamento & { dados: Map<string, string> } => { const dados = new Map<string, string>(); return { dados, getItem: k => dados.get(k) ?? null, setItem: (k, v) => { dados.set(k, v); } }; };
const quadros = (ms: number, n = 200) => Array.from({ length: n }, () => ms);

test("níveis pelos quadros: 60 fps Alta, 40 Média, 20 Baixa; pouca amostra fica em Média", () => {
  assert.equal(nivelPorQuadros(quadros(16.7)), "alta");
  assert.equal(nivelPorQuadros(quadros(25)), "media");
  assert.equal(nivelPorQuadros(quadros(50)), "baixa");
  assert.equal(nivelPorQuadros([...quadros(16.7, 180), ...quadros(45, 20)]), "baixa");
  assert.equal(nivelPorQuadros(quadros(16, 5)), "media");
  assert.equal(nivelPorQuadros([...quadros(16.7), 9999]), "alta");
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
  assert.deepEqual(mudou, ["alta", "ultra", "baixa"]);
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
