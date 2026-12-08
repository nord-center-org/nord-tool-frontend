import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { APRESENTACAO, quadroDeApresentacao, siglaDoNome, slugDeApresentacao } from "./apresentacao.ts";

function infoWebp(buf: Buffer) {
  assert.equal(buf.toString("ascii", 0, 4), "RIFF");
  assert.equal(buf.toString("ascii", 8, 12), "WEBP");
  if (buf.toString("ascii", 12, 16) === "VP8L") {
    assert.equal(buf[20], 0x2f);
    const bits = buf.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >>> 14) & 0x3fff) + 1,
      alfa: Boolean((bits >>> 28) & 1), animado: false };
  }
  assert.equal(buf.toString("ascii", 12, 16), "VP8X");
  return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1,
    alfa: Boolean(buf[20] & 16), animado: Boolean(buf[20] & 2) };
}

test("seis folhas transparentes de 32 poses com a mesma proporção do retrato", async () => {
  const { largura, altura, colunas, quadros } = APRESENTACAO;
  assert.equal(largura / altura, 224 / 256);
  for (const slug of ["rodolfo", "livia-guedes", "helena-cifra", "bento-vilar", "tomas-nogueira", "clara-sampaio"]) {
    assert.ok(slugDeApresentacao(slug));
    const base = "../../../../public/assets/team/";
    assert.deepEqual(infoWebp(await readFile(new URL(`${base}apresentacao-${slug}.webp`, import.meta.url))),
      { w: 224, h: 256, alfa: true, animado: false });
    const folha = await readFile(new URL(`${base}apresentacao-${slug}-movimento32.webp`, import.meta.url));
    assert.deepEqual(infoWebp(folha), { w: largura * colunas, h: altura * quadros / colunas, alfa: true, animado: false });
    assert.ok(folha.length < 260_000);
  }
  assert.equal(slugDeApresentacao("alguem-novo"), false);
  assert.equal(siglaDoNome("  Clara   Sampaio  "), "CS");
});

test("passagem do tempo seleciona a pose atual sem acumular quadros atrasados", () => {
  const { duracao, quadros } = APRESENTACAO;
  assert.equal(quadroDeApresentacao(-1), 0);
  assert.equal(quadroDeApresentacao(0), 0);
  assert.equal(quadroDeApresentacao(duracao / 2), 16);
  assert.equal(quadroDeApresentacao(duracao), 31);
  assert.equal(quadroDeApresentacao(duracao * 3), 31);
  const vistos = Array.from({ length: quadros }, (_, i) => quadroDeApresentacao(i * duracao / (quadros - 1)));
  assert.equal(new Set(vistos).size, quadros);
});
