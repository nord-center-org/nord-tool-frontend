import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BIOMAS_WILDDRAW, BIOMAS_JOGAVEIS, ehBiomaWilddraw, sortearBiomaWilddraw } from "./catalogoBiomasWilddraw.ts";

test("os vinte biomas têm identificadores distintos e estão no sorteio jogável", () => {
  assert.equal(BIOMAS_WILDDRAW.length, 20);
  assert.equal(new Set(BIOMAS_WILDDRAW.map(b => b.id)).size, 20);
  assert.equal(new Set(BIOMAS_WILDDRAW.map(b => b.asset)).size, 20);
  assert.deepEqual(BIOMAS_WILDDRAW.map(b=>b.jogavel),BIOMAS_JOGAVEIS);
  assert.deepEqual(Array.from({length:20},(_,i)=>sortearBiomaWilddraw(()=>(i+.5)/20)),BIOMAS_JOGAVEIS);
  assert.ok(BIOMAS_JOGAVEIS.every(ehBiomaWilddraw));assert.equal(ehBiomaWilddraw("inexistente"),false);
});

test("cada bioma tem GLB autocontido e prévia WebP leve", () => {
  for (const b of BIOMAS_WILDDRAW) {
    const base = "public/games-player/wilddraw/" + b.asset;
    const glb = readFileSync(base + ".glb");
    const webp = readFileSync(base + ".webp");
    assert.equal(glb.toString("ascii", 0, 4), "glTF", b.id);
    assert.equal(glb.readUInt32LE(4), 2, b.id);
    assert.equal(glb.readUInt32LE(8), glb.length, b.id);
    const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
    assert.ok(json.meshes.length >= 2 && json.buffers.every((buffer: { uri?: string }) => !buffer.uri), b.id);
    assert.ok(!json.extensionsRequired?.length, b.id);
    assert.ok(glb.length < (b.jogavel ? 2_000_000 : 1_300_000), b.id);
    assert.equal(webp.toString("ascii", 8, 12), "WEBP", b.id);
    assert.ok(webp.length < 85_000, b.id);
  }
});
