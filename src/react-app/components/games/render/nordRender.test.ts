import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { ControleEscala, configurarRenderer, criarNordRender, escalaPorOrcamento } from "./nordRender.ts";
import { criarCenaTesteNordRender } from "./cenaTesteNordRender.ts";

function falso() {
  const ouvintes = new Map<string, (e: Event) => void>();
  const chamadas = { ratio: [] as number[], size: [] as [number, number][], render: 0, dispose: 0, removida: 0 };
  const tela = { addEventListener: (t: string, f: (e: Event) => void) => ouvintes.set(t, f), removeEventListener: (t: string) => ouvintes.delete(t), remove: () => { chamadas.removida++; } };
  const gl = { domElement: tela, shadowMap: { enabled: false, type: 0 }, outputColorSpace: "", toneMapping: 0, toneMappingExposure: 1,
    setPixelRatio: (q: number) => chamadas.ratio.push(q), setSize: (w: number, h: number) => chamadas.size.push([w, h]),
    render: () => { chamadas.render++; }, dispose: () => { chamadas.dispose++; } };
  return { gl: gl as unknown as T.WebGLRenderer, ouvintes, chamadas };
}

test("configura cor sRGB, tom ACES e sombras suaves", () => {
  const { gl } = falso();
  configurarRenderer(gl, true, 1.2);
  assert.equal(gl.outputColorSpace, T.SRGBColorSpace);
  assert.equal(gl.toneMapping, T.ACESFilmicToneMapping);
  assert.equal(gl.toneMappingExposure, 1.2);
  assert.equal(gl.shadowMap.enabled, true);
  assert.equal(gl.shadowMap.type, T.PCFSoftShadowMap);
});

test("escala respeita dpr, teto e orçamento de pixels", () => {
  assert.equal(escalaPorOrcamento(800, 450, 1), 1);
  assert.equal(escalaPorOrcamento(800, 450, 3), 1.5);
  const q = escalaPorOrcamento(2560, 1440, 2);
  assert.ok(q < 1 && Math.abs(2560 * 1440 * q * q - 1_130_000) < 1);
  assert.equal(escalaPorOrcamento(0, 400, 2), 1);
  const enorme = escalaPorOrcamento(100_000, 100_000, 2);
  assert.ok(enorme < 0.25, "sem piso fixo: o orçamento manda");
  assert.ok(100_000 * 100_000 * enorme * enorme <= 1_130_000 + 1);
  assert.equal(escalaPorOrcamento(1e9, 10, 1), 1 / 10, "piso físico de 1 pixel por lado");
});

test("escala respeita o lado máximo do buffer e ignora entrada não finita", () => {
  const larga = escalaPorOrcamento(8000, 100, 2);
  assert.ok(8000 * larga <= 4096 + 1e-9, "lado do buffer dentro do limite");
  assert.equal(escalaPorOrcamento(Infinity, 400, 2), 1);
  assert.equal(escalaPorOrcamento(800, Number.NaN, 2), 1);
  assert.equal(escalaPorOrcamento(800, 450, Number.NaN), 1, "dpr inválido vale 1");
  assert.equal(escalaPorOrcamento(800, 450, 2, Infinity, Number.NaN), 1.5, "orçamento e teto inválidos voltam ao padrão");
  for (const v of [escalaPorOrcamento(800, 450, -3, -1, -2), escalaPorOrcamento(3000, 3000, 2, Number.NaN)]) assert.ok(Number.isFinite(v) && v > 0);
});

test("escala dinâmica desce com quadro pesado e volta com folga", () => {
  const c = new ControleEscala(1000 / 60, 0.6);
  for (let i = 0; i < 200; i++) c.registrar(33);
  assert.equal(c.fator, 0.6);
  for (let i = 0; i < 2000; i++) c.registrar(8);
  assert.equal(c.fator, 1);
  assert.equal(c.registrar(400), false);
});

test("sem WebGL volta null para o jogo usar o desenho 2D", () => {
  assert.equal(criarNordRender({ fabrica: () => { throw new Error("sem WebGL"); } }), null);
});

test("ajustar só mexe no tamanho quando muda; contexto perdido não desenha", () => {
  const f = falso();
  const nord = criarNordRender({ fabrica: () => f.gl, dinamica: false })!;
  assert.equal(nord.ajustar(800, 450), true);
  assert.equal(nord.ajustar(800, 450), false);
  assert.deepEqual(f.chamadas.size, [[800, 450]]);
  assert.equal(nord.escala(), 1);
  assert.equal(nord.desenhar(new T.Scene(), new T.PerspectiveCamera()), true);
  f.ouvintes.get("webglcontextlost")!({ preventDefault() {} } as Event);
  assert.equal(nord.contextoPerdido(), true);
  assert.equal(nord.desenhar(new T.Scene(), new T.PerspectiveCamera()), false);
  f.ouvintes.get("webglcontextrestored")!({} as Event);
  assert.equal(nord.desenhar(new T.Scene(), new T.PerspectiveCamera()), true);
  nord.destruir(); nord.destruir();
  assert.equal(f.chamadas.dispose, 1); assert.equal(f.chamadas.removida, 1); assert.equal(f.ouvintes.size, 0);
});

test("cena de teste usa só o NordRender e tem sombra ligada", () => {
  const f = falso();
  const teste = criarCenaTesteNordRender({ fabrica: () => f.gl })!;
  assert.equal(f.gl.shadowMap.enabled, true);
  assert.equal(teste.luz.castShadow, true);
  assert.equal(teste.luz.shadow.mapSize.x, 1024);
  const pecas = teste.cena.children.filter((o): o is T.Mesh => o instanceof T.Mesh && !o.userData.nordLuzECeu);
  assert.equal(pecas.length, 4);
  assert.ok(pecas.filter(p => p.castShadow).length === 3 && pecas.every(p => p.receiveShadow));
  assert.equal(teste.quadro(1280, 720, 16), true);
  assert.ok(Math.abs(teste.camera.aspect - 16 / 9) < 1e-9);
  teste.destruir();
  assert.equal(f.chamadas.dispose, 1);
  assert.equal(criarCenaTesteNordRender({ fabrica: () => { throw new Error("x"); } }), null);
});
