import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../scripts/vulnerabilidades.mjs", import.meta.url));
const HOJE = "2026-12-18";

function rodar(arquivos, ...args) {
  const pasta = mkdtempSync(join(tmpdir(), "vulns-"));
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    writeFileSync(join(pasta, nome), typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo));
  }
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: pasta, env: { ...process.env, HOJE }, encoding: "utf8" });
  return { status: r.status, saida: r.stdout + r.stderr };
}

const aviso = (severity, ghsa) => ({ source: 1, name: "pacote", title: "falha", url: `https://github.com/advisories/${ghsa}`, severity, range: "<2" });
const auditCom = (...vias) => ({ vulnerabilities: { pacote: { severity: "high", range: "<2", via: vias }, pai: { severity: "high", range: "*", via: ["pacote"] } } });
const GHSA = "GHSA-4x5r-pxfx-6jf8";
const excecao = (campos) => ({ excecoes: [{ id: GHSA, motivo: "sem correção publicada", validade: "2027-01-10", ...campos }] });

test("audit sem avisos passa", () => {
  const r = rodar({ "a.json": { vulnerabilities: {} } }, "audit", "a.json");
  assert.equal(r.status, 0, r.saida);
});

test("audit com aviso moderado passa", () => {
  const r = rodar({ "a.json": auditCom(aviso("moderate", GHSA)) }, "audit", "a.json");
  assert.equal(r.status, 0, r.saida);
});

test("audit com aviso high ou critical reprova e cita o GHSA uma vez", () => {
  for (const nivel of ["high", "critical"]) {
    const r = rodar({ "a.json": auditCom(aviso(nivel, GHSA), aviso(nivel, GHSA)) }, "audit", "a.json");
    assert.equal(r.status, 1, r.saida);
    assert.equal(r.saida.split(GHSA).length - 1, 1, r.saida);
  }
});

test("audit com exceção válida passa e avisa a exceção aplicada", () => {
  const r = rodar({ "a.json": auditCom(aviso("high", GHSA)), "vulnerabilidades-excecoes.json": excecao({}) }, "audit", "a.json");
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /Exceção aplicada/);
});

test("audit com exceção vencida, longa ou sem motivo reprova", () => {
  for (const campos of [{ validade: "2026-12-17" }, { validade: "2027-01-18" }, { motivo: " " }]) {
    const r = rodar({ "a.json": auditCom(aviso("high", GHSA)), "vulnerabilidades-excecoes.json": excecao(campos) }, "audit", "a.json");
    assert.equal(r.status, 1, `${JSON.stringify(campos)}: ${r.saida}`);
  }
});

test("audit que não rodou (erro de rede) reprova", () => {
  const r = rodar({ "a.json": { error: { code: "ENOTFOUND", summary: "sem rede" } } }, "audit", "a.json");
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /sem rede/);
});

test("audit com saída ilegível reprova", () => {
  const r = rodar({ "a.json": "não é json" }, "audit", "a.json");
  assert.equal(r.status, 1, r.saida);
});

test("excecoes sem arquivos ou só com modelos passa", () => {
  assert.equal(rodar({}, "excecoes").status, 0);
  const r = rodar({ "vulnerabilidades-excecoes.json": { excecoes: [] }, ".trivyignore": "# modelo\n# CVE-AAAA-NNNNN exp:AAAA-MM-DD\n" }, "excecoes");
  assert.equal(r.status, 0, r.saida);
});

test("excecoes aceita validade de hoje até 30 dias", () => {
  for (const validade of ["2026-12-18", "2027-01-17"]) {
    const r = rodar({ "vulnerabilidades-excecoes.json": excecao({ validade }) }, "excecoes");
    assert.equal(r.status, 0, `${validade}: ${r.saida}`);
  }
});

test("excecoes reprova validade vencida, longa, ausente ou inválida", () => {
  for (const validade of ["2026-12-17", "2027-01-18", undefined, "10/01/2027"]) {
    const r = rodar({ "vulnerabilidades-excecoes.json": excecao({ validade }) }, "excecoes");
    assert.equal(r.status, 1, `${validade}: ${r.saida}`);
  }
});

test("excecoes reprova identificador inválido, JSON inválido e lista ausente", () => {
  assert.equal(rodar({ "vulnerabilidades-excecoes.json": excecao({ id: "lodash" }) }, "excecoes").status, 1);
  assert.equal(rodar({ "vulnerabilidades-excecoes.json": "{" }, "excecoes").status, 1);
  assert.equal(rodar({ "vulnerabilidades-excecoes.json": { outras: [] } }, "excecoes").status, 1);
});

test("trivyignore exige justificativa e validade de até 30 dias", () => {
  const ok = "# Sem correção na base alpine; a imagem só serve arquivos estáticos.\nCVE-2026-12345 exp:2027-01-10\n";
  assert.equal(rodar({ ".trivyignore": ok }, "excecoes").status, 0);
  assert.equal(rodar({ ".trivyignore": "CVE-2026-12345 exp:2027-01-10\n" }, "excecoes").status, 1);
  assert.equal(rodar({ ".trivyignore": "# motivo\nCVE-2026-12345\n" }, "excecoes").status, 1);
  assert.equal(rodar({ ".trivyignore": "# motivo\nCVE-2026-12345 exp:2027-02-01\n" }, "excecoes").status, 1);
  assert.equal(rodar({ ".trivyignore": "# motivo\n\nCVE-2026-12345 exp:2027-01-10\n" }, "excecoes").status, 1);
});

test("uso errado sai com 2", () => {
  assert.equal(rodar({}, "audit").status, 2);
  assert.equal(rodar({}, "outro").status, 2);
});
