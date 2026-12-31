import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lerEvento, validarManifesto } from "../scripts/motores/contrato.mjs";
import { executarMotor, prepararMotor } from "../scripts/motores/executar.mjs";

const FALSO = fileURLToPath(new URL("./motores/falso.mjs", import.meta.url));
const rodar = (entrada, extra = {}) => executarMotor({ comando: process.execPath, argumentos: [FALSO], entrada, tempoMaximoMs: 5000, prazoCancelarMs: 500, ...extra });
const valido = { id: "motor-teste", nome: "Motor de teste", versao: "1.0.0", licenca: "MIT", fonte: "https://exemplo.invalid/motor",
  sha256: "a".repeat(64), executavel: "bin/motor.exe", permissoes: ["arq.ler", "motor"], tempoMaximoSeg: 60 };

test("manifesto: aceita o válido e aponta cada campo errado", () => {
  assert.deepEqual(validarManifesto(valido), []);
  assert.equal(validarManifesto(null).length, 1);
  const ruim = validarManifesto({ ...valido, id: "Motor X", fonte: "http://x/y", sha256: "abc", executavel: "../fora.exe", permissoes: ["root"], tempoMaximoSeg: 0 });
  assert.equal(ruim.length, 6);
  assert.match(validarManifesto({ ...valido, executavel: "C:\\motor.exe" })[0], /relativo/);
  assert.match(validarManifesto({ ...valido, permissoes: ["motor", "motor"] })[0], /repetição/);
});

test("eventos: lê os quatro tipos e recusa o resto", () => {
  assert.deepEqual(lerEvento('{"tipo":"progresso","porcentagem":40}'), { evento: { tipo: "progresso", porcentagem: 40 } });
  assert.ok(lerEvento('{"tipo":"aviso","mensagem":"lento"}').evento);
  assert.ok(lerEvento('{"tipo":"resultado","saida":{}}').evento);
  assert.ok(lerEvento('{"tipo":"erro","codigo":"FALHA_INTERNA","mensagem":"x"}').evento);
  for (const ruim of ["oi", "[]", '{"tipo":"progresso","porcentagem":101}', '{"tipo":"erro","codigo":"CONTRATO","mensagem":"x"}', '{"tipo":"log"}', '{"tipo":"resultado"}'])
    assert.ok(lerEvento(ruim).falha, ruim);
});

test("sucesso: progresso, resultado, pasta temporária própria e apagada", async () => {
  const progresso = [];
  const r = await rodar({ modo: "ok", valor: 21 }, { aoEvento: e => e.tipo === "progresso" && progresso.push(e.porcentagem) });
  assert.equal(r.ok, true);
  assert.deepEqual(r.saida, { dobro: 42, pasta: true });
  assert.deepEqual(progresso, [0, 50, 100]);
  assert.equal(existsSync(r.pastaTemp), false);
});

test("falhas: erro do motor, queda, saída sem resultado, lixo e progresso voltando", async () => {
  assert.deepEqual((await rodar({ modo: "erro" })).erro, { codigo: "ENTRADA_INVALIDA", mensagem: "valor faltando" });
  assert.equal((await rodar({ modo: "cai" })).erro.codigo, "FALHA_INTERNA");
  assert.equal((await rodar({ modo: "mudo" })).erro.codigo, "CONTRATO");
  const lixo = await rodar({ modo: "lixo" });
  assert.equal(lixo.erro.codigo, "CONTRATO");
  assert.equal(existsSync(lixo.pastaTemp), false);
  assert.match((await rodar({ modo: "volta" })).erro.mensagem, /voltando/);
});

test("cancelar: o motor sai sozinho, ou é morto depois do prazo", async () => {
  const controle = new AbortController();
  const pedido = rodar({ modo: "lento" }, { sinal: controle.signal, aoEvento: () => controle.abort() });
  assert.equal((await pedido).erro.codigo, "CANCELADO");
  const teimoso = new AbortController();
  const inicio = Date.now();
  const r = await rodar({ modo: "teimoso" }, { sinal: teimoso.signal, aoEvento: () => teimoso.abort() });
  assert.equal(r.erro.codigo, "CANCELADO");
  assert.ok(Date.now() - inicio < 3000);
  assert.equal(existsSync(r.pastaTemp), false);
});

test("tempo máximo: vira TEMPO_ESGOTADO e o processo é encerrado", async () => {
  const r = await rodar({ modo: "teimoso" }, { tempoMaximoMs: 200 });
  assert.equal(r.erro.codigo, "TEMPO_ESGOTADO");
});

test("preparar: confere o sha256 e recusa executável trocado", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "motor-manifesto-"));
  writeFileSync(join(pasta, "motor.bin"), "conteudo");
  const sha256 = createHash("sha256").update(readFileSync(join(pasta, "motor.bin"))).digest("hex");
  writeFileSync(join(pasta, "motor.json"), JSON.stringify({ ...valido, executavel: "motor.bin", sha256 }));
  assert.equal((await prepararMotor(join(pasta, "motor.json"))).manifesto.id, "motor-teste");
  writeFileSync(join(pasta, "motor.bin"), "trocado");
  await assert.rejects(prepararMotor(join(pasta, "motor.json")), /sha256/);
});
