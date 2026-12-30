import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// Logo do NordTool (app-android v19): ícones, favicon e a imagem de compartilhamento que o WhatsApp mostra.
const raiz = new URL("../../../", import.meta.url);
const html = readFileSync(new URL("index.html", raiz), "utf8");
const publico = (caminho: string) => new URL(`public${caminho.split("?")[0]}`, raiz);
const meta = (atributo: string, nome: string) => html.match(new RegExp(`<meta ${atributo}="${nome}" content="([^"]+)"`))?.[1];

/** Largura e altura de um PNG (cabeçalho IHDR). */
function tamanhoPng(arquivo: Buffer): [number, number] {
  assert.equal(arquivo.toString("latin1", 1, 4), "PNG", "não é PNG");
  return [arquivo.readUInt32BE(16), arquivo.readUInt32BE(20)];
}

/** Largura e altura de um JPEG (primeiro bloco SOF). */
function tamanhoJpeg(arquivo: Buffer): [number, number] {
  assert.equal(arquivo.readUInt16BE(0), 0xffd8, "não é JPEG");
  let p = 2;
  while (p < arquivo.length) {
    const marca = arquivo.readUInt16BE(p);
    if (marca >= 0xffc0 && marca <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marca)) return [arquivo.readUInt16BE(p + 7), arquivo.readUInt16BE(p + 5)];
    p += 2 + arquivo.readUInt16BE(p + 2);
  }
  throw new Error("JPEG sem tamanho");
}

test("imagem de compartilhamento: endereço absoluto, 1200x630 e menor que 300 KB", () => {
  const imagem = meta("property", "og:image");
  assert.ok(imagem?.startsWith("https://"), "o WhatsApp só lê og:image com endereço absoluto");
  assert.equal(meta("name", "twitter:image"), imagem);
  assert.equal(meta("property", "og:image:width"), "1200");
  assert.equal(meta("property", "og:image:height"), "630");
  assert.equal(meta("name", "twitter:card"), "summary_large_image");
  const caminho = new URL(imagem!).pathname;
  const arquivo = readFileSync(publico(caminho));
  assert.deepEqual(tamanhoJpeg(arquivo), [1200, 630]);
  assert.ok(arquivo.length < 300 * 1024, `${arquivo.length} bytes: o WhatsApp descarta imagem grande`);
  assert.ok(meta("property", "og:title") && meta("property", "og:description") && meta("property", "og:url")?.startsWith("https://"));
});

test("favicon e ícones existem nos tamanhos declarados", () => {
  const icones = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g)].map(m => m[0]);
  assert.ok(icones.length >= 5);
  for (const tag of icones) {
    const href = tag.match(/href="([^"]+)"/)![1];
    assert.ok(existsSync(publico(href)), `${href} não existe`);
    const tamanho = tag.match(/sizes="(\d+)x(\d+)"/);
    if (tamanho) assert.deepEqual(tamanhoPng(readFileSync(publico(href))), [Number(tamanho[1]), Number(tamanho[2])], href);
  }
  assert.ok(existsSync(new URL("public/favicon.ico", raiz)), "o navegador pede /favicon.ico sozinho");
  const manifesto = JSON.parse(readFileSync(new URL("public/manifest.webmanifest", raiz), "utf8")) as { icons: { src: string; sizes: string }[] };
  for (const i of manifesto.icons) {
    const [l, a] = i.sizes.split("x").map(Number);
    assert.deepEqual(tamanhoPng(readFileSync(publico(i.src))), [l, a], i.src);
  }
  const versoes = new Set([...html.matchAll(/\?v=(\d+)/g)].map(m => m[1]));
  assert.equal(versoes.size, 1, "todos os ícones com a mesma versão de cache");
});
