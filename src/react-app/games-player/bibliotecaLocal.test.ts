import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

const caminho = new URL("../../../public/games-player/biblioteca.mjs", import.meta.url).href;
const { validarArquivo }: { validarArquivo(f: File): Promise<"snes" | "ps2"> } = await import(caminho);

test("aceita os dois formatos de cartucho e rejeita arquivo vazio ou extensão inválida", async () => {
  assert.equal(await validarArquivo(new File([new Uint8Array(32768)], "jogo.sfc")), "snes");
  assert.equal(await validarArquivo(new File([new Uint8Array(32768 + 512)], "JOGO.SMC")), "snes");
  await assert.rejects(validarArquivo(new File([], "jogo.smc")), /tamanho/);
  await assert.rejects(validarArquivo(new File([new Uint8Array(32768)], "jogo.zip")), /cartucho/);
});
test("valida o identificador ISO9660 sem ler o disco todo", async () => {
  const bytes = new Uint8Array(65536);
  const invalido = new File([bytes], "jogo.iso");
  await assert.rejects(validarArquivo(invalido), /ISO9660/);
  bytes.set([1,...new TextEncoder().encode("CD001"),1], 32768);
  assert.equal(await validarArquivo(new File([bytes], "jogo.iso")), "ps2");
});
test("o Caddy isola o player PS2 e não aplica os mesmos headers na SPA", () => {
  const arquivo = readFileSync("Caddyfile", "utf8");
  const ps2 = arquivo.split("handle /games-player/ps2/*")[1].split("handle /games-player/*")[0];
  assert.match(ps2, /Cross-Origin-Opener-Policy same-origin/);
  assert.match(ps2, /Cross-Origin-Embedder-Policy require-corp/);
  assert.doesNotMatch(arquivo.replace(ps2, ""), /Cross-Origin-Embedder-Policy/);
  assert.match(arquivo.split("handle /games-player/snes/*")[1].split("handle /games-player/ps2/*")[0], /connect-src 'none'/);
});
