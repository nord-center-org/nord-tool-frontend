import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

// O app confere public/app/versao.json para se atualizar sozinho: tem que bater com a versão do APK publicado.
const raiz = new URL("../../../", import.meta.url);
const gradle = readFileSync(new URL("android/app/build.gradle", raiz), "utf8");
const versao = JSON.parse(readFileSync(new URL("public/app/versao.json", raiz), "utf8")) as { versionCode: number; versionName: string };
const apk = readFileSync(new URL("public/app/nordtool.apk", raiz));

// Lê um arquivo de dentro do APK (um zip) pelo diretório central.
function entradaDoZip(zip: Buffer, nome: string): Buffer {
  let fim = zip.length - 22;
  while (fim >= 0 && zip.readUInt32LE(fim) !== 0x06054b50) fim--;
  assert.ok(fim >= 0, "o APK não é um zip válido");
  let p = zip.readUInt32LE(fim + 16);
  for (let i = zip.readUInt16LE(fim + 10); i > 0; i--) {
    assert.equal(zip.readUInt32LE(p), 0x02014b50, "diretório central do APK corrompido");
    const metodo = zip.readUInt16LE(p + 10), tamanho = zip.readUInt32LE(p + 20);
    const n = zip.readUInt16LE(p + 28), extra = zip.readUInt16LE(p + 30), comentario = zip.readUInt16LE(p + 32);
    if (zip.toString("utf8", p + 46, p + 46 + n) === nome) {
      const local = zip.readUInt32LE(p + 42);
      const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const dados = zip.subarray(inicio, inicio + tamanho);
      return metodo === 8 ? inflateRawSync(dados) : dados;
    }
    p += 46 + n + extra + comentario;
  }
  assert.fail(`${nome} não está no APK`);
}

// Lê versionCode e versionName da tag <manifest> do AndroidManifest.xml compilado (XML binário do Android).
function versaoDoApk(apk: Buffer): { versionCode: number; versionName: string } {
  const xml = entradaDoZip(apk, "AndroidManifest.xml");
  const textos: string[] = [];
  for (let p = 8; p < xml.length; p += xml.readUInt32LE(p + 4)) {
    const tipo = xml.readUInt16LE(p), cabecalho = xml.readUInt16LE(p + 2);
    if (tipo === 0x0001) {
      const qtd = xml.readUInt32LE(p + 8), utf8 = (xml.readUInt32LE(p + 16) & 0x100) !== 0, base = p + xml.readUInt32LE(p + 20);
      for (let i = 0; i < qtd; i++) {
        let s = base + xml.readUInt32LE(p + cabecalho + 4 * i);
        if (utf8) {
          s += xml[s] & 0x80 ? 2 : 1;
          let n = xml[s++];
          if (n & 0x80) n = ((n & 0x7f) << 8) | xml[s++];
          textos.push(xml.toString("utf8", s, s + n));
        } else {
          let n = xml.readUInt16LE(s);
          s += 2;
          if (n & 0x8000) { n = ((n & 0x7fff) << 16) | xml.readUInt16LE(s); s += 2; }
          textos.push(xml.toString("utf16le", s, s + 2 * n));
        }
      }
    } else if (tipo === 0x0102 && textos[xml.readUInt32LE(p + 20)] === "manifest") {
      const atributos: Record<string, number | string> = {};
      for (let i = 0, a = p + 36; i < xml.readUInt16LE(p + 28); i++, a += 20) {
        const bruto = xml.readUInt32LE(a + 8);
        atributos[textos[xml.readUInt32LE(a + 4)]] = bruto !== 0xffffffff ? textos[bruto] : xml.readUInt32LE(a + 16);
      }
      return { versionCode: Number(atributos.versionCode), versionName: String(atributos.versionName) };
    }
  }
  assert.fail("tag <manifest> não encontrada no APK");
}

test("versao.json acompanha a versão do app no build.gradle", () => {
  const codigo = Number(/versionCode\s+(\d+)/.exec(gradle)?.[1]);
  const nome = /versionName\s+"([^"]+)"/.exec(gradle)?.[1];
  assert.ok(codigo > 0, "versionCode no build.gradle");
  assert.equal(versao.versionCode, codigo, "aumente o versionCode de public/app/versao.json junto com o do app");
  assert.equal(versao.versionName, nome);
  // Desde o versionCode 21 o nome são os dígitos do total de PRs mesclados nos quatro repositórios, com pontos (1100 → 1.1.0.0).
  assert.match(versao.versionName, /^\d+\.\d+\.\d+\.\d+$/, "versionName no formato 0.0.0.0");
});

test("o APK está publicado ao lado do versao.json", () => {
  assert.ok(apk.length > 10_000);
});

// Sem isto, um versao.json à frente do APK faz o app instalado baixar a mesma versão para sempre.
test("o APK publicado é a versão anunciada no versao.json", () => {
  const publicado = versaoDoApk(apk);
  assert.equal(
    publicado.versionCode,
    versao.versionCode,
    `public/app/nordtool.apk é a versão ${publicado.versionName}: gere o APK assinado da versão ${versao.versionName} e copie-o para public/app/ no mesmo PR`,
  );
  assert.equal(publicado.versionName, versao.versionName);
});
