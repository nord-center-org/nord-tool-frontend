import assert from "node:assert/strict";
import { test } from "node:test";

import { cpuTotal, diferencaMinutos, discoPrincipal, fraseDiferenca, guardarLugares, horaEm, lerLugares, nivel } from "./widgets.ts";

const armazem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

test("lugares: padrão, só fusos conhecidos, sem repetir e até quatro", () => {
  const a = armazem();
  assert.deepEqual(lerLugares(a, 1), ["Europe/Lisbon", "America/New_York"]);
  assert.ok(guardarLugares(a, 1, ["Asia/Tokyo", "Marte/Base", "UTC", "Europe/London", "Europe/Madrid", "Europe/Berlin"]));
  assert.deepEqual(lerLugares(a, 1), ["Asia/Tokyo", "UTC", "Europe/London", "Europe/Madrid"]);
  a.setItem("nordtool:widgets:lugares:2", "{quebrado");
  assert.deepEqual(lerLugares(a, 2), ["Europe/Lisbon", "America/New_York"]);
});

test("diferença de horário e frase", () => {
  const instante = new Date("2027-01-15T15:00:00Z");
  assert.equal(diferencaMinutos("Asia/Tokyo", instante, "America/Sao_Paulo"), 12 * 60);
  assert.equal(diferencaMinutos("America/Manaus", instante, "America/Sao_Paulo"), -60);
  assert.equal(diferencaMinutos("America/Sao_Paulo", instante, "America/Sao_Paulo"), 0);
  assert.equal(fraseDiferenca(0), "Mesmo horário daqui");
  assert.equal(fraseDiferenca(720), "12h à frente");
  assert.equal(fraseDiferenca(-90), "1h30 atrás");
  assert.equal(horaEm("UTC", instante), "15:00");
});

test("cpuTotal soma os processos e ignora o ocioso", () => {
  const p = (pid: number, nome: string, t: number) => ({ pid, pai: 0, nome, caminho: "", memoria: 0, tempoCpuMs: t, sessao: null });
  const antes = { processos: [p(0, "Ocioso", 0), p(10, "a.exe", 100), p(11, "b.exe", 0)], processadores: 2, cortada: false };
  const agora = { processos: [p(0, "Ocioso", 900), p(10, "a.exe", 600), p(11, "b.exe", 400)], processadores: 2, cortada: false };
  assert.equal(cpuTotal(antes, agora, 1000), 45);
  assert.equal(cpuTotal(antes, agora, 0), 0);
});

test("discoPrincipal prefere o C: fixo", () => {
  const d = (letra: string, removivel = false, total = 100) => ({ letra, removivel, total, livre: 50 }) as never;
  assert.equal(discoPrincipal([d("D:"), d("C:"), d("E:", true)])?.letra, "C:");
  assert.equal(discoPrincipal([d("E:", true), d("D:")])?.letra, "D:");
  assert.equal(discoPrincipal([d("E:", true)]), null);
  assert.equal(nivel(50), "ok"); assert.equal(nivel(85), "alto"); assert.equal(nivel(97), "critico");
});
