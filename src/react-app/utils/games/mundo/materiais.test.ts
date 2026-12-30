import { test } from "node:test";
import assert from "node:assert/strict";
import { CacheMateriais, LADO_POR_NIVEL, RUGOSIDADE, fbm, gerarMapas, gerarMosaico, gerarTextura, ruidoPeriodico, variacaoDoBrilho, type Material, type NivelQualidade } from "./materiais.ts";

const MATERIAIS: Material[] = ["madeira", "couro", "tecido", "metal", "pedra", "vidro", "agua", "concreto", "tijolo", "azulejo", "grama", "terra"];

test("ruído periódico repete no período, então a textura não tem emenda", () => {
  for (let i = 0; i < 50; i++) {
    const x = i * 0.37, y = i * 0.73;
    assert.ok(Math.abs(ruidoPeriodico(x, y, 8, 3) - ruidoPeriodico(x + 8, y, 8, 3)) < 1e-12);
    assert.ok(Math.abs(ruidoPeriodico(x, y, 8, 3) - ruidoPeriodico(x, y + 8, 8, 3)) < 1e-12);
    const f = fbm(i / 50, 0.3, 4, 4, 9);
    assert.ok(f >= 0 && f <= 1);
  }
});

test("os materiais saem no tamanho do nível, com a mesma semente iguais", () => {
  for (const m of MATERIAIS) {
    const a = gerarTextura(m, 0, 5), b = gerarTextura(m, 0, 5);
    assert.equal(a.lado, LADO_POR_NIVEL[0]);
    assert.equal(a.rgba.length, 64 * 64 * 4);
    assert.deepEqual(a.rgba, b.rgba);
  }
  assert.equal(gerarTextura("concreto", 2).lado, 256);
});

test("nenhum material sai liso", () => {
  for (const m of MATERIAIS) assert.ok(variacaoDoBrilho(gerarTextura(m, 1, 2)) > 4, `${m} ficou liso`);
});

test("mosaico 2×2 repete de verdade em todos os materiais e níveis, nas duas direções e nos quatro canais", () => {
  // Os níveis 0 a 2 saem da base de 256 px e o nível 3 da de 512 px, então estes dois lados cobrem os quatro níveis.
  for (const m of MATERIAIS) for (const lado of [256, 512]) {
    const t = gerarMosaico(m, 4, lado, 2), L = t.lado;
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) for (let c = 0; c < 4; c++) {
      const v = t.rgba[(y * L + x) * 4 + c];
      if (t.rgba[(y * L + x + lado) * 4 + c] !== v || t.rgba[((y + lado) * L + x) * 4 + c] !== v || t.rgba[((y + lado) * L + x + lado) * 4 + c] !== v)
        assert.fail(`${m} em ${lado} px não repete no pixel ${x},${y}`);
    }
  }
});

test("a textura do nível sai da mesma imagem base: o padrão não muda de identidade entre perfis", () => {
  const blocos = (t: { lado: number; rgba: Uint8ClampedArray }, lado: number) => {
    const f = t.lado / lado, out: number[] = [];
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      let s = 0;
      for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) { const i = ((y * f + dy) * t.lado + x * f + dx) * 4; s += t.rgba[i] * 0.299 + t.rgba[i + 1] * 0.587 + t.rgba[i + 2] * 0.114; }
      out.push(s / (f * f));
    }
    return out;
  };
  for (const m of MATERIAIS) {
    const baixo = blocos(gerarTextura(m, 0, 3), 64), alto = blocos(gerarTextura(m, 2, 3), 64);
    const dif = baixo.reduce((a, v, i) => a + Math.abs(v - alto[i]), 0) / baixo.length;
    assert.ok(dif < 1.5, `${m}: nível 0 e nível 2 diferem em média ${dif.toFixed(2)}`);
  }
});

test("trama fina do tecido não vira moiré no celular: a imagem de 64 px não tem listras falsas", () => {
  // Uma onda de 48 ciclos em 64 px dobraria para 16 ciclos. Depois do filtro, a variação entre colunas vizinhas fica pequena.
  const t = gerarTextura("tecido", 0, 1), l = t.lado;
  const colunas = Array.from({ length: l }, (_, x) => { let s = 0; for (let y = 0; y < l; y++) s += t.rgba[(y * l + x) * 4 + 2]; return s / l; });
  const amplitude = Math.max(...colunas) - Math.min(...colunas);
  assert.ok(amplitude < 12, `listras de ${amplitude.toFixed(1)} no azul`);
});

test("mapas de rugosidade e normal: faixa certa, normal unitária e sem emenda, e o cache não gera de novo", () => {
  for (const m of MATERIAIS) {
    const { normal, rugosidade } = gerarMapas(m, 1, 2), l = normal.lado;
    let soma = 0;
    for (let i = 0; i < l * l; i++) {
      const nx = normal.rgba[i * 4] / 127.5 - 1, ny = normal.rgba[i * 4 + 1] / 127.5 - 1, nz = normal.rgba[i * 4 + 2] / 127.5 - 1;
      assert.ok(Math.abs(Math.hypot(nx, ny, nz) - 1) < 0.03 && nz > 0);
      soma += rugosidade.rgba[i * 4 + 1] / 255;
    }
    assert.ok(Math.abs(soma / (l * l) - RUGOSIDADE[m]) < 0.12, `${m}: rugosidade média ${soma / (l * l)}`);
  }
  assert.ok(RUGOSIDADE.metal < RUGOSIDADE.concreto && RUGOSIDADE.vidro < RUGOSIDADE.metal);
  const cache = new CacheMateriais();
  const a = cache.obter("pedra", 1), b = cache.obter("pedra", 1);
  assert.equal(a, b);
  assert.equal(cache.geracoes, 1);
  cache.obter("pedra", 2);
  assert.equal(cache.geracoes, 2);
});

test("todos os níveis saem no lado certo", () => {
  for (const n of [0, 1, 2, 3] as NivelQualidade[]) {
    const t = gerarTextura("tijolo", n, 1);
    assert.equal(t.lado, LADO_POR_NIVEL[n]);
    assert.equal(t.rgba.length, LADO_POR_NIVEL[n] ** 2 * 4);
  }
});

test("a borda do ladrilho não salta mais que a pior coluna ou linha de dentro, em todos os materiais e níveis", () => {
  for (const m of MATERIAIS) for (const n of [0, 1, 2, 3] as NivelQualidade[]) {
    const t = gerarTextura(m, n, 6), l = t.lado;
    // Salto médio (RGB) entre a coluna x e a seguinte; a de índice l - 1 é a emenda com a coluna 0.
    const saltoColuna = (x: number) => { let s = 0; for (let y = 0; y < l; y++) for (let c = 0; c < 3; c++) s += Math.abs(t.rgba[(y * l + (x + 1) % l) * 4 + c] - t.rgba[(y * l + x) * 4 + c]); return s / (l * 3); };
    const saltoLinha = (y: number) => { let s = 0; for (let x = 0; x < l; x++) for (let c = 0; c < 3; c++) s += Math.abs(t.rgba[(((y + 1) % l) * l + x) * 4 + c] - t.rgba[(y * l + x) * 4 + c]); return s / (l * 3); };
    let piorColuna = 0, piorLinha = 0, mediaColuna = 0, mediaLinha = 0;
    for (let i = 0; i < l - 1; i++) {
      piorColuna = Math.max(piorColuna, saltoColuna(i)); piorLinha = Math.max(piorLinha, saltoLinha(i));
      mediaColuna += saltoColuna(i) / (l - 1); mediaLinha += saltoLinha(i) / (l - 1);
    }
    // Sem junta de propósito, a emenda tem de parecer uma coluna qualquer: no máximo o dobro do salto médio.
    if (m !== "tijolo" && m !== "azulejo") {
      assert.ok(saltoColuna(l - 1) <= mediaColuna * 2, `${m} nível ${n}: emenda vertical ${(saltoColuna(l - 1) / mediaColuna).toFixed(2)}× a média`);
      assert.ok(saltoLinha(l - 1) <= mediaLinha * 2, `${m} nível ${n}: emenda horizontal ${(saltoLinha(l - 1) / mediaLinha).toFixed(2)}× a média`);
    }
    assert.ok(saltoColuna(l - 1) <= piorColuna + 1e-9, `${m} nível ${n}: emenda vertical de ${saltoColuna(l - 1).toFixed(2)}, pior de dentro ${piorColuna.toFixed(2)}`);
    assert.ok(saltoLinha(l - 1) <= piorLinha + 1e-9, `${m} nível ${n}: emenda horizontal de ${saltoLinha(l - 1).toFixed(2)}, pior de dentro ${piorLinha.toFixed(2)}`);
  }
});

test("o cache guarda no máximo o limite e tira o usado há mais tempo", () => {
  const cache = new CacheMateriais(2);
  cache.obter("pedra", 0); cache.obter("metal", 0);
  cache.obter("pedra", 0); // pedra passa a ser a mais recente
  cache.obter("vidro", 0); // sai o metal
  assert.equal(cache.quantidade, 2);
  const antes = cache.geracoes;
  cache.obter("pedra", 0);
  assert.equal(cache.geracoes, antes);
  cache.obter("metal", 0);
  assert.equal(cache.geracoes, antes + 1);
  // Limite inválido volta ao padrão em vez de deixar o cache sem teto.
  for (const ruim of [Number.NaN, Infinity, 0, -3, 2.5]) {
    const c = new CacheMateriais(ruim);
    for (const m of MATERIAIS.slice(0, 3)) c.obter(m, 0, 9);
    assert.equal(c.quantidade, 3);
  }
  // Sementes diferentes ficam separadas no cache.
  const s = new CacheMateriais();
  assert.notEqual(s.obter("pedra", 0, 1), s.obter("pedra", 0, 2));
  assert.equal(s.geracoes, 2);
});
