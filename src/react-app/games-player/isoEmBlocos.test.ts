import assert from "node:assert/strict";
import test from "node:test";
import { contarBlocosIso, enviarIsoEmBlocos, hashBlocoIso, ISO_BLOCO, ISO_MAXIMO, receberIsoEmBlocos } from "./isoEmBlocos.ts";

const iso = () => new Blob([new Uint8Array(ISO_BLOCO), new Uint8Array(65536).fill(7)]);

test("trata 9 GiB sem truncar numeros e valida setores", () => {
  assert.equal(contarBlocosIso(ISO_MAXIMO), 2304);
  assert.throws(() => contarBlocosIso(ISO_MAXIMO + 2048));
  assert.throws(() => contarBlocosIso(65537));
});

test("retoma o envio sem reenviar blocos conferidos", async () => {
  const arquivo = iso();
  const hash = await hashBlocoIso(arquivo.slice(0, ISO_BLOCO));
  const enviados: number[] = [];
  const manifesto = await enviarIsoEmBlocos(arquivo, [hash, null], async (n, blob) => {
    assert.equal(blob.size, 65536); enviados.push(n);
  });
  assert.deepEqual(enviados, [1]);
  assert.equal(manifesto.hashes.length, 2);
  await assert.rejects(enviarIsoEmBlocos(arquivo, ["0".repeat(64)], async () => {}), /mesma ISO/);
});

test("escreve um bloco por vez e recusa corrupcao sem escrever o bloco invalido", async () => {
  const arquivo = iso();
  const blocos: Blob[] = [];
  const manifesto = await enviarIsoEmBlocos(arquivo, [], async (n, bloco) => { blocos[n] = bloco; });
  const escritos: number[] = [];
  await receberIsoEmBlocos(manifesto, async n => blocos[n], async (_, inicio) => { escritos.push(inicio); });
  assert.deepEqual(escritos, [0, ISO_BLOCO]);
  escritos.length = 0;
  await assert.rejects(receberIsoEmBlocos(manifesto, async n => n ? new Blob([new Uint8Array(65536)]) : blocos[0], async (_, inicio) => { escritos.push(inicio); }), /conferencia/);
  assert.deepEqual(escritos, [0]);
});

test("cancelamento nao inicia outro pedido", async () => {
  const ctrl = new AbortController();
  const pedidos: number[] = [];
  await assert.rejects(enviarIsoEmBlocos(iso(), [], async n => { pedidos.push(n); ctrl.abort(); }, { signal: ctrl.signal }), { name: "AbortError" });
  assert.deepEqual(pedidos, [0]);
});
