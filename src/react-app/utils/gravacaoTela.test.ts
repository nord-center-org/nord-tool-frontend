import { test } from "node:test";
import assert from "node:assert/strict";

import { indexar, lzw, montarGif, paletaFixa } from "./gif.ts";
import { atrasoDoGif, nomeDaGravacao, relogio, restante, tamanhoDoGif } from "./gravacaoTela.ts";

/** Decodificador LZW do GIF, só para conferir a ida e a volta. */
function decodificar(b: Uint8Array): number[] {
  const min = b[0], dados: number[] = [];
  for (let p = 1; b[p]; p += b[p] + 1) dados.push(...b.slice(p + 1, p + 1 + b[p]));
  const limpar = 1 << min, fim = limpar + 1, saida: number[] = [];
  let dic: number[][] = [], anterior: number[] | null = null, acc = 0, bits = 0, w = min + 1, pos = 0;
  const reiniciar = () => { dic = Array.from({ length: limpar + 2 }, (_, i) => [i]); w = min + 1; anterior = null; };
  reiniciar();
  for (;;) {
    while (bits < w) { acc |= dados[pos++] << bits; bits += 8; }
    const c = acc & ((1 << w) - 1); acc >>>= w; bits -= w;
    if (c === limpar) { reiniciar(); continue; }
    if (c === fim) break;
    const e: number[] = dic[c] ?? [...anterior!, anterior![0]];
    saida.push(...e);
    if (anterior) { dic.push([...anterior, e[0]]); if (dic.length === 1 << w && w < 12) w++; }
    anterior = e;
  }
  return saida;
}

test("o LZW do GIF volta igual, inclusive depois de encher a tabela", () => {
  const casos = [new Uint8Array([7]), new Uint8Array(6000).fill(3), new Uint8Array(150_000).map((_, i) => ((i * 7919) % 251) ^ ((i >> 5) & 3))];
  for (const c of casos) assert.deepEqual(decodificar(lzw(c)), Array.from(c));
});

test("a paleta fixa e os índices batem nos extremos", () => {
  const p = paletaFixa();
  assert.equal(p.length, 768);
  const [branco, preto] = indexar(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]));
  assert.deepEqual([p[branco * 3], p[branco * 3 + 1], p[branco * 3 + 2]], [255, 255, 255]);
  assert.deepEqual([p[preto * 3], p[preto * 3 + 1], p[preto * 3 + 2]], [0, 0, 0]);
});

test("o GIF começa com o cabeçalho GIF89a e termina no trailer", async () => {
  const bytes = new Uint8Array(await montarGif(2, 2, [new Uint8Array([0, 1, 2, 3]), new Uint8Array(4)], 12).arrayBuffer());
  assert.equal(new TextDecoder().decode(bytes.slice(0, 6)), "GIF89a");
  assert.deepEqual([bytes[6], bytes[8]], [2, 2]);
  assert.equal(bytes.at(-1), 0x3b);
  assert.equal(new TextDecoder().decode(bytes).split("NETSCAPE2.0").length, 2);
});

test("tamanho, atraso, limite e nome da gravação", () => {
  assert.deepEqual(tamanhoDoGif(1920, 1080), { w: 480, h: 270 });
  assert.deepEqual(tamanhoDoGif(301, 201), { w: 302, h: 202 });
  assert.deepEqual(tamanhoDoGif(0, 10), { w: 0, h: 0 });
  assert.equal(atrasoDoGif(), 13);
  assert.equal(restante("gif", 25), 0);
  assert.equal(restante("video", 10.7), 290);
  assert.equal(relogio(75), "1:15");
  assert.equal(nomeDaGravacao(new Date(2027, 0, 1, 9, 5, 7), "mp4"), "gravacao-2027-01-01-09-05-07.mp4");
});
