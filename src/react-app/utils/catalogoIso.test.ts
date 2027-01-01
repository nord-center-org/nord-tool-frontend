import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import {
  CHAVE, LIMITE_ITENS, calcularSha256, catalogoEmCsv, conferir, guardarCatalogo, guardarItem, lerCatalogo, lerSomas,
  normalizarSoma, repetidas, somaPara, tamanho, tipoDaSoma, type ItemIso,
} from "./catalogoIso.ts";
import { Sha256 } from "./sha256.ts";

const S = "a".repeat(64), T = "b".repeat(64);
const item = (nome: string, sha256 = S, esperado: string | null = null): ItemIso => ({ nome, bytes: 10, sha256, esperado, conferidoEm: "2027-01-01T12:00:00Z", nota: "" });

describe("sha256 em partes", () => {
  it("bate com os vetores oficiais e com o node em qualquer corte", () => {
    const enc = new TextEncoder();
    assert.equal(new Sha256().update(enc.encode("abc")).digest(), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert.equal(new Sha256().digest(), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    const dados = new Uint8Array(200_003).map((_, i) => (i * 37) & 255);
    for (const corte of [1, 55, 64, 65, 4099]) {
      const h = new Sha256();
      for (let i = 0; i < dados.length; i += corte) h.update(dados.subarray(i, i + corte));
      assert.equal(h.digest(), createHash("sha256").update(dados).digest("hex"), `corte ${corte}`);
    }
    for (const n of [55, 56, 63, 64, 119, 120]) assert.equal(new Sha256().update(dados.subarray(0, n)).digest(), createHash("sha256").update(dados.subarray(0, n)).digest("hex"));
  });

  it("calcula de um Blob com avanço e respeita o cancelamento", async () => {
    const dados = new Uint8Array(1234).fill(7);
    const avancos: number[] = [];
    assert.equal(await calcularSha256(new Blob([dados]), f => avancos.push(f)), createHash("sha256").update(dados).digest("hex"));
    assert.equal(avancos.at(-1), 1);
    const c = new AbortController(); c.abort();
    await assert.rejects(calcularSha256(new Blob([dados]), undefined, c.signal), { name: "AbortError" });
  });
});

describe("somas esperadas", () => {
  it("normaliza, reconhece o tipo e lê os formatos comuns", () => {
    assert.equal(normalizarSoma(` ${"AB".repeat(32)} `), "ab".repeat(32));
    assert.equal(normalizarSoma("abc"), null);
    assert.equal(tipoDaSoma("a".repeat(40)), "sha1");
    assert.equal(tipoDaSoma("zz"), null);
    const somas = lerSomas(`${S}  ubuntu.iso\n${T} *./isos/Win11.iso\nSHA256 (debian.iso) = ${"C".repeat(64)}\nlixo`);
    assert.equal(somas.get("ubuntu.iso"), S);
    assert.equal(somas.get("win11.iso"), T);
    assert.equal(somas.get("debian.iso"), "c".repeat(64));
    assert.equal(somaPara("WIN11.iso", somas), T);
    assert.equal(somaPara("outra.iso", somas), null);
    assert.equal(somaPara("qualquer.iso", new Map([["x.iso", S]])), S);
  });

  it("confere e acha a mesma imagem guardada duas vezes", () => {
    assert.equal(conferir(item("a", S, S)), "confere");
    assert.equal(conferir(item("a", S, T)), "diferente");
    assert.equal(conferir(item("a")), "sem-soma");
    assert.deepEqual(repetidas([item("a"), item("b"), item("c", T)]).map(g => g.map(i => i.nome)), [["a", "b"]]);
  });
});

describe("catálogo guardado", () => {
  it("troca o item do mesmo nome e tamanho, limita e ignora o que não é válido", () => {
    let lista = guardarItem([item("a")], item("a", T));
    assert.equal(lista.length, 1);
    assert.equal(lista[0].sha256, T);
    for (let i = 0; i < LIMITE_ITENS + 5; i++) lista = guardarItem(lista, item(`x${i}`));
    assert.equal(lista.length, LIMITE_ITENS);
    const mem = new Map<string, string>();
    const arm = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    guardarCatalogo(arm, [item("a")]);
    assert.equal(lerCatalogo(arm)[0].nome, "a");
    mem.set(CHAVE, JSON.stringify([item("ok"), { nome: "ruim", sha256: "x" }]));
    assert.deepEqual(lerCatalogo(arm).map(i => i.nome), ["ok"]);
    mem.set(CHAVE, "{quebrado");
    assert.deepEqual(lerCatalogo(arm), []);
  });

  it("escreve o tamanho e o CSV sem fórmula", () => {
    assert.equal(tamanho(512), "512 B");
    assert.equal(tamanho(4_700_000_000), "4,38 GB");
    const csv = catalogoEmCsv([{ ...item("=HIPERLINK.iso", S, T), nota: "a;b" }]);
    assert.match(csv, /'=HIPERLINK\.iso;10;a{64};b{64};DIFERENTE;/);
    assert.match(csv, /"a;b"$/);
  });
});
