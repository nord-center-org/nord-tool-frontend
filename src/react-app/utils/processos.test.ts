import assert from "node:assert/strict";
import { test } from "node:test";

import { agrupar, filtrarOrdenar, frase, lerLeitura, memoria, origem, porcento, usoCpu, type Processo } from "./processos.ts";

const p = (pid: number, nome: string, extra: Partial<Processo> = {}): Processo => ({ pid, pai: 0, nome, caminho: "", memoria: 0, tempoCpuMs: 0, sessao: 1, ...extra });

test("lerLeitura confere a resposta do Exe", () => {
  const l = lerLeitura({ processadores: 8, cortada: false, processos: [{ pid: 0, nome: "", sessao: 0 }, { pid: 4, nome: "System", memoria: 1024, tempo_cpu_ms: 50 }, { pid: 9, nome: "" }, "x", { pid: 12, nome: "chrome.exe", caminho: "C:\\App\\chrome.exe", memoria: -5, sessao: 1 }] });
  assert.deepEqual(l, { processadores: 8, cortada: false, processos: [
    { pid: 0, pai: 0, nome: "Ocioso", caminho: "", memoria: 0, tempoCpuMs: 0, sessao: 0 },
    { pid: 4, pai: 0, nome: "System", caminho: "", memoria: 1024, tempoCpuMs: 50, sessao: null },
    { pid: 12, pai: 0, nome: "chrome.exe", caminho: "C:\\App\\chrome.exe", memoria: 0, tempoCpuMs: 0, sessao: 1 },
  ] });
  assert.equal(lerLeitura([]), null);
  assert.equal(lerLeitura({ processadores: 0, processos: [] })!.processadores, 1);
});

test("usoCpu entre duas leituras", () => {
  const antes = [p(1, "a.exe", { tempoCpuMs: 100 }), p(2, "b.exe", { tempoCpuMs: 0 }), p(3, "c.exe", { tempoCpuMs: 500 })];
  const agora = [p(1, "a.exe", { tempoCpuMs: 600 }), p(2, "outro.exe", { tempoCpuMs: 10 }), p(3, "c.exe", { tempoCpuMs: 400 }), p(4, "novo.exe")];
  const u = usoCpu(antes, agora, 1000, 2);
  assert.equal(u.get(1), 25);
  assert.equal(u.has(2), false);
  assert.equal(u.has(3), false);
  assert.equal(u.has(4), false);
  assert.equal(usoCpu(antes, agora, 0, 2).size, 0);
  assert.equal(usoCpu([p(1, "a", { tempoCpuMs: 0 })], [p(1, "a", { tempoCpuMs: 9000 })], 1000, 1).get(1), 100);
});

test("origem e frase", () => {
  assert.equal(origem(p(1, "svchost.exe")), "windows");
  assert.equal(origem(p(1, "x.exe", { sessao: 0 })), "windows");
  assert.equal(origem(p(1, "notepad.exe", { caminho: "C:\\Windows\\System32\\notepad.exe" })), "windows");
  assert.equal(origem(p(1, "acad.exe", { caminho: "C:\\Program Files\\Autodesk\\acad.exe" })), "programa");
  assert.equal(frase("ACAD.EXE", "programa"), "O AutoCAD.");
  assert.equal(frase("qualquer.exe", "programa"), "Um programa aberto neste computador.");
  assert.equal(frase("qualquer.exe", "windows"), "Parte do Windows.");
});

test("agrupar soma e filtrarOrdenar escolhe e ordena", () => {
  const lista = [p(1, "chrome.exe", { memoria: 100, caminho: "C:\\c.exe" }), p(2, "chrome.exe", { memoria: 300 }), p(3, "svchost.exe", { memoria: 50, sessao: 0 }), p(4, "acad.exe", { memoria: 200 })];
  const g = agrupar(lista, new Map([[1, 10], [2, 5], [4, 80]]));
  const chrome = g.find(x => x.nome === "chrome.exe")!;
  assert.deepEqual([chrome.quantos, chrome.memoria, chrome.cpu, chrome.caminho, chrome.pids], [2, 400, 15, "C:\\c.exe", [1, 2]]);
  assert.deepEqual(filtrarOrdenar(g, "", "memoria", false).map(x => x.nome), ["chrome.exe", "acad.exe"]);
  assert.deepEqual(filtrarOrdenar(g, "", "cpu", true).map(x => x.nome), ["acad.exe", "chrome.exe", "svchost.exe"]);
  assert.deepEqual(filtrarOrdenar(g, "autocad", "nome", true).map(x => x.nome), ["acad.exe"]);
});

test("memória e porcentagem", () => {
  assert.equal(memoria(512 * 1024), "512 KB");
  assert.equal(memoria(300 * 1024 ** 2), "300 MB");
  assert.equal(memoria(2.5 * 1024 ** 3), "2,5 GB");
  assert.equal(porcento(null), "…");
  assert.equal(porcento(0.05), "<0,1%");
  assert.equal(porcento(12.34), "12,3%");
});
