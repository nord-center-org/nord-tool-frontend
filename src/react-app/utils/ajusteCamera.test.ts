import test from "node:test";
import assert from "node:assert/strict";
import {
  arrastar, dimensoesGiradas, gravarAjuste, ajusteDe, limitarDeslocamento, proximaRotacao, recorteComZoom, transformacaoCss, CHAVE_AJUSTES,
} from "./ajusteCamera.ts";

test("girar passa por 90, 180, 270 e volta a 0; deitada troca largura e altura", () => {
  assert.deepEqual([0, 90, 180, 270].map(r => proximaRotacao(r as 0)), [90, 180, 270, 0]);
  assert.deepEqual(dimensoesGiradas(1920, 1080, 90), { w: 1080, h: 1920 });
  assert.deepEqual(dimensoesGiradas(1920, 1080, 180), { w: 1920, h: 1080 });
});

test("deslocamento só existe com zoom e para na borda", () => {
  assert.deepEqual(limitarDeslocamento({ x: 0.3, y: -0.3 }, 1), { x: 0, y: 0 });
  assert.deepEqual(limitarDeslocamento({ x: 0.3, y: -0.3 }, 2), { x: 0.25, y: -0.25 });
  // arrastar 100 px numa área de 400 px com zoom 2 anda 1/8 do quadro
  assert.deepEqual(arrastar({ x: 0, y: 0 }, 100, -40, 400, 200, 2), { x: 0.125, y: -0.1 });
  assert.deepEqual(arrastar({ x: 0.2, y: 0 }, 1000, 0, 400, 200, 2), { x: 0.25, y: 0 });
});

test("recorte do arquivo segue o que a prévia mostra", () => {
  assert.deepEqual(recorteComZoom(1920, 1080, 1, { x: 0.2, y: 0 }), { sx: 0, sy: 0, sw: 1920, sh: 1080 });
  assert.deepEqual(recorteComZoom(1920, 1080, 2, { x: 0, y: 0 }), { sx: 480, sy: 270, sw: 960, sh: 540 });
  // arrastou para a direita (x>0): aparece a parte esquerda da imagem
  assert.deepEqual(recorteComZoom(1920, 1080, 2, { x: 0.25, y: -0.25 }), { sx: 0, sy: 540, sw: 960, sh: 540 });
});

test("CSS da prévia: zoom, deslocamento, girar cabendo na área e espelhar", () => {
  assert.equal(transformacaoCss({ rotacao: 0, espelho: false }), undefined);
  assert.equal(transformacaoCss({ rotacao: 90, espelho: true }), "rotate(90deg) scale(0.5625) scaleX(-1)");
  assert.equal(transformacaoCss({ rotacao: 180, espelho: false }, 2, { x: 0.1, y: 0 }), "scale(2) translate(10.000%, 0.000%) rotate(180deg)");
});

test("ajustes ficam guardados por nome da câmera; o padrão não ocupa espaço", () => {
  const dados = new Map<string, string>();
  const a = { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => { dados.set(k, v); } };
  assert.deepEqual(ajusteDe("Bateria", a), { rotacao: 0, espelho: false });
  gravarAjuste("Bateria", { rotacao: 270, espelho: true }, a);
  assert.deepEqual(ajusteDe("Bateria", a), { rotacao: 270, espelho: true });
  gravarAjuste("Bateria", { rotacao: 0, espelho: false }, a);
  assert.equal(dados.get(CHAVE_AJUSTES), "{}");
  dados.set(CHAVE_AJUSTES, '{"X":{"rotacao":45,"espelho":"sim"}}');
  assert.deepEqual(ajusteDe("X", a), { rotacao: 0, espelho: false });
});
