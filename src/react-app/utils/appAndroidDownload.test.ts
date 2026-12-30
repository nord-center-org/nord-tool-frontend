import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// O APK é um zip por dentro: sem o tipo do Android, o celular o salvava como "nordtool.zip".
const raiz = new URL("../../../", import.meta.url);

test("o Caddy serve o APK com o tipo do Android e como download", () => {
  const caddy = readFileSync(new URL("Caddyfile", raiz), "utf8").replace(/\r\n/g, "\n");
  const bloco = /@apk path \*\.apk\n\theader @apk \{([\s\S]*?)\n\t\}/.exec(caddy)?.[1] ?? "";
  assert.match(bloco, /Content-Type application\/vnd\.android\.package-archive/);
  assert.match(bloco, /Content-Disposition attachment/);
});

test("o nginx da imagem do CI faz o mesmo", () => {
  const nginx = readFileSync(new URL("nginx.conf", raiz), "utf8").replace(/\r\n/g, "\n");
  const bloco = /location ~\* \\\.apk\$ \{([\s\S]*?)\n {4}\}/.exec(nginx)?.[1] ?? "";
  assert.match(bloco, /application\/vnd\.android\.package-archive apk/);
  assert.match(bloco, /Content-Disposition "attachment"/);
});
