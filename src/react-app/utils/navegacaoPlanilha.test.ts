import test from "node:test";
import assert from "node:assert/strict";
import {
  buscarFuncoes, exemplo, funcaoNoCursor, limitarZoom, passosDaRoda, precisaMaisLinhas, quadroInercia, rolagemDoArrasto, sintaxe,
  velocidadeAoSoltar, zoomDaPinca, type FuncaoAjuda,
} from "./navegacaoPlanilha.ts";

test("Ctrl + roda: para cima aproxima, para baixo afasta, giros pequenos se somam", () => {
  assert.deepEqual(passosDaRoda(0, -100), { passos: 2, resto: 0 });
  assert.deepEqual(passosDaRoda(0, 100), { passos: -2, resto: 0 });
  const um = passosDaRoda(0, -30);
  assert.equal(um.passos, 0);
  assert.equal(passosDaRoda(um.resto, -30).passos, 1);
  assert.equal(limitarZoom(9), 4);
  assert.equal(limitarZoom(0.01), 0.1);
  assert.equal(limitarZoom(1.04), 1);
});

test("pinça acompanha a abertura dos dedos", () => {
  assert.equal(zoomDaPinca(1, 100, 200), 2);
  assert.equal(zoomDaPinca(1, 100, 50), 0.5);
  assert.equal(zoomDaPinca(2, 100, 1000), 4);
  assert.equal(zoomDaPinca(1, 0, 50), 1);
});

test("arrasto 1 para 1: dedo para a direita mostra o que está à esquerda", () => {
  assert.deepEqual(rolagemDoArrasto({ x: 100, y: 100 }, { esquerda: 500, topo: 500 }, { x: 160, y: 40 }), { esquerda: 440, topo: 560 });
  assert.deepEqual(rolagemDoArrasto({ x: 0, y: 0 }, { esquerda: 10, topo: 10 }, { x: 50, y: 50 }), { esquerda: 0, topo: 0 });
});

test("inércia só no gesto rápido e vai parando", () => {
  const lento = [{ x: 0, y: 0, t: 0 }, { x: 0, y: 10, t: 80 }];
  assert.deepEqual(velocidadeAoSoltar(lento, 80), { vx: 0, vy: 0 });
  const rapido = [{ x: 0, y: 0, t: 0 }, { x: 0, y: 80, t: 80 }];
  assert.deepEqual(velocidadeAoSoltar(rapido, 80), { vx: 0, vy: 1 });
  assert.deepEqual(velocidadeAoSoltar(rapido, 400), { vx: 0, vy: 0 }, "parou antes de soltar");
  let v: { vx: number; vy: number } = { vx: 0, vy: 1 };
  let andou = 0, quadros = 0;
  for (;;) { const q = quadroInercia(v, 16); if (!q) break; andou += q.dy; v = q; quadros++; }
  assert.ok(quadros > 10 && quadros < 200, String(quadros));
  assert.ok(andou > 100 && andou < 400, String(andou));
});

const soma: FuncaoAjuda = { n: "SOMA", d: "Soma os números.", p: [
  { name: "valor1", detail: "", example: "A2:A100", require: "m", repeat: "n" },
  { name: "valor2", detail: "", example: "2.5", require: "o", repeat: "y" },
] };

test("ajuda: sintaxe e exemplo com ponto e vírgula", () => {
  assert.equal(sintaxe(soma), "SOMA(valor1; [valor2; …])");
  assert.equal(exemplo(soma), "=SOMA(A2:A100; 2,5)");
});

test("ajuda: função em que o cursor está", () => {
  assert.equal(funcaoNoCursor("=SE(A1>0;SOMA(B1"), "SOMA");
  assert.equal(funcaoNoCursor("=SE(A1>0;SOMA(B1);"), "SE");
  assert.equal(funcaoNoCursor("=SOMA(A1);MÉDIA("), "MÉDIA");
  assert.equal(funcaoNoCursor('=CONCATENAR("SOMA(";A1'), "CONCATENAR");
  assert.equal(funcaoNoCursor("=SOM"), "SOM");
  assert.equal(funcaoNoCursor("SOMA("), null);
  assert.equal(funcaoNoCursor("=A1+B1"), null);
});

test("ajuda: busca pelo nome sem acento e pela descrição", () => {
  const lista: FuncaoAjuda[] = [soma, { n: "SOMASE", d: "Soma com critério.", p: [] }, { n: "MÉDIA", d: "Média aritmética.", p: [] }, { n: "MÁXIMO", d: "Maior valor.", p: [] }];
  assert.deepEqual(buscarFuncoes(lista, "soma").map(f => f.n), ["SOMA", "SOMASE"]);
  assert.deepEqual(buscarFuncoes(lista, "media").map(f => f.n), ["MÉDIA"]);
  assert.deepEqual(buscarFuncoes(lista, "maior").map(f => f.n), ["MÁXIMO"]);
  assert.equal(buscarFuncoes(lista, "").length, 4);
});

test("planilha cresce perto do fim", () => {
  assert.equal(precisaMaisLinhas(95, 100), true);
  assert.equal(precisaMaisLinhas(94, 100), false);
  assert.equal(precisaMaisLinhas(0, 0), false);
});
