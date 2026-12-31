import { test } from "node:test";
import assert from "node:assert/strict";
import { atalhoDoTeclado, buscarPreferencias, criarPontoRestauracao, definirAtalho, lerPreferencias, motivoDoErro, mostrarAtalho } from "./preferenciasExe.ts";

const tecla = (code: string, mods: Partial<Record<"ctrlKey" | "altKey" | "shiftKey" | "metaKey", boolean>> = {}) =>
  ({ code, ctrlKey: false, altKey: false, shiftKey: false, metaKey: false, ...mods });

test("monta o atalho no formato do Tauri e exige modificador", () => {
  assert.equal(atalhoDoTeclado(tecla("KeyN", { ctrlKey: true, altKey: true })), "Ctrl+Alt+N");
  assert.equal(atalhoDoTeclado(tecla("F9", { shiftKey: true })), "Shift+F9");
  assert.equal(atalhoDoTeclado(tecla("Digit4", { metaKey: true })), "Super+4");
  assert.equal(atalhoDoTeclado(tecla("KeyN")), null);
  assert.equal(atalhoDoTeclado(tecla("ControlLeft", { ctrlKey: true })), null);
  assert.equal(atalhoDoTeclado(tecla("Escape", { ctrlKey: true })), null);
});

test("mostra o atalho em português", () => {
  assert.equal(mostrarAtalho("Super+Shift+Space"), "Win + Shift + Espaço");
  assert.equal(mostrarAtalho(null), "Desligado");
});

test("lê as preferências só no formato certo", () => {
  assert.deepEqual(lerPreferencias({ inicio: false, atalho: "Ctrl+Alt+N", padrao: "Ctrl+Alt+N" }), { inicio: false, atalho: "Ctrl+Alt+N", padrao: "Ctrl+Alt+N" });
  assert.deepEqual(lerPreferencias({ inicio: true, atalho: null, padrao: "Ctrl+Alt+N" })?.atalho, null);
  assert.equal(lerPreferencias({ inicio: "sim", padrao: "x" }), null);
  assert.equal(lerPreferencias(null), null);
});

test("fala com os comandos do exe e repassa o motivo do erro", async () => {
  const chamadas: unknown[] = [];
  const invocar = async (c: string, a?: Record<string, unknown>) => { chamadas.push([c, a]); return c === "exe_atalho" ? a?.atalho ?? null : { inicio: false, atalho: null, padrao: "Ctrl+Alt+N" }; };
  assert.equal((await buscarPreferencias(invocar))?.padrao, "Ctrl+Alt+N");
  assert.equal(await definirAtalho(invocar, "Shift+F9"), "Shift+F9");
  assert.deepEqual(chamadas[1], ["exe_atalho", { atalho: "Shift+F9" }]);
  assert.equal(await buscarPreferencias(async () => { throw new Error("fora do exe"); }), null);
  assert.equal(motivoDoErro("esse atalho já é usado por outro programa"), "esse atalho já é usado por outro programa");
  assert.equal(motivoDoErro(undefined), "não deu para salvar agora");
});

test("pede o ponto de restauração ao auxiliar de administrador com a ação da lista", async () => {
  let pedido: unknown;
  await criarPontoRestauracao(async (c, a) => { pedido = [c, a]; return null; });
  assert.deepEqual(pedido, ["admin_executar", { acao: { acao: "ponto-restauracao", descricao: "Feito pelo NordTool" } }]);
});
