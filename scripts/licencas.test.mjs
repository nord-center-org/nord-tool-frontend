import { test } from "node:test";
import assert from "node:assert/strict";
import { classificar, conferir, dependenciasCargo, dependenciasNpm, excecaoDe } from "./licencas.mjs";

test("classifica licenças simples e expressões SPDX", () => {
  assert.equal(classificar("MIT"), "permitida");
  assert.equal(classificar("Apache-2.0 WITH LLVM-exception"), "permitida");
  assert.equal(classificar("(MIT OR GPL-3.0-or-later)"), "permitida");
  assert.equal(classificar("MIT AND Zlib"), "permitida");
  assert.equal(classificar("Apache-2.0 AND LGPL-3.0-or-later"), "revisar");
  assert.equal(classificar("GPL-3.0-only"), "proibida");
  assert.equal(classificar("AGPL-3.0"), "proibida");
  assert.equal(classificar("MIT AND (GPL-2.0 OR LGPL-2.1)"), "revisar");
  assert.equal(classificar(""), "revisar");
  assert.equal(classificar("MPL-2.0"), "revisar");
});

test("lê só as dependências de produção do package-lock", () => {
  const lock = { packages: {
    "": { name: "app" },
    "node_modules/react": { version: "19.0.0", license: "MIT" },
    "node_modules/vite": { version: "7.0.0", license: "MIT", dev: true },
    "node_modules/@x/y": { version: "1.0.0", license: { type: "ISC" } },
    "node_modules/a/node_modules/b": { version: "2.0.0" },
  } };
  assert.deepEqual(dependenciasNpm(lock), [
    { origem: "npm", nome: "react", versao: "19.0.0", licenca: "MIT" },
    { origem: "npm", nome: "@x/y", versao: "1.0.0", licenca: "ISC" },
    { origem: "npm", nome: "b", versao: "2.0.0", licenca: "" },
  ]);
});

test("lê os crates do cargo metadata sem o próprio exe", () => {
  const metadata = { resolve: { root: "raiz" }, packages: [
    { id: "raiz", name: "nordtool-exe", version: "0.1.0", license: null },
    { id: "k", name: "keyring", version: "3.6.0", license: "MIT OR Apache-2.0" },
    { id: "u", name: "unicode-ident", version: "1.0.0", license: "(MIT OR Apache-2.0) AND Unicode-3.0" },
    { id: "v", name: "velho", version: "0.1.0", license: "MIT/Apache-2.0" },
  ] };
  const lista = dependenciasCargo(metadata);
  assert.deepEqual(lista.map(d => d.nome), ["keyring", "unicode-ident", "velho"]);
  assert.equal(lista[2].licenca, "MIT OR Apache-2.0");
  assert.ok(lista.every(d => classificar(d.licenca) === "permitida"));
});

test("reprova proibida sempre e a revisar sem exceção", () => {
  const deps = [
    { origem: "npm", nome: "livre", versao: "1", licenca: "MIT" },
    { origem: "npm", nome: "copyleft", versao: "1", licenca: "GPL-3.0" },
    { origem: "npm", nome: "@img/sharp-linux-x64", versao: "1", licenca: "LGPL-3.0" },
    { origem: "npm", nome: "sem-licenca", versao: "1", licenca: "" },
  ];
  const excecoes = [
    { pacote: "@img/sharp-*", motivo: "binário nativo só do Node, fora do navegador" },
    { pacote: "copyleft", motivo: "tentativa de liberar licença proibida" },
  ];
  const erros = conferir(deps, excecoes);
  assert.equal(erros.length, 2);
  assert.match(erros[0], /copyleft.*proibida/);
  assert.match(erros[1], /sem-licenca.*revisar/);
});

test("exceção sem motivo reprova, e o prefixo vale só com *", () => {
  assert.equal(excecaoDe([{ pacote: "@img/sharp-*", motivo: "x" }], "@img/sharp-win32-x64")?.pacote, "@img/sharp-*");
  assert.equal(excecaoDe([{ pacote: "duck", motivo: "x" }], "duckdb"), undefined);
  assert.match(conferir([], [{ pacote: "x", motivo: "curto" }])[0], /sem motivo/);
});
