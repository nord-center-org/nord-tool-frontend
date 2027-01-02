import test from "node:test";
import assert from "node:assert/strict";
import { teclaDaInterface } from "./tecladoInterface.ts";

const alvo = (tipo: string) => ({closest: (seletores: string) => seletores.split(", ").includes(tipo) ? {} : null}) as unknown as EventTarget;
const evento = (target: EventTarget | null, code: string, key = code, defaultPrevented = false) => ({target, code, key, defaultPrevented});
test("Enter e espaço de controle focado são reservados à interface, não ao jogo", () => {
  for (const tipo of ["button", "a[href]", "summary", '[role="button"]', '[role="tab"]']) {
    assert.equal(teclaDaInterface(evento(alvo(tipo), "Enter")), true);
    assert.equal(teclaDaInterface(evento(alvo(tipo), "Space", " ")), true);
    assert.equal(teclaDaInterface(evento(alvo(tipo), "NumpadEnter", "Enter")), true);
    assert.equal(teclaDaInterface(evento(alvo(tipo), "ArrowLeft")), false);
  }
});
test("campo de partida mantém ações; campos editáveis, modais e eventos já tratados não entram no jogo", () => {
  for (const code of ["Enter", "Space", "ArrowLeft", "KeyA"]) {
    assert.equal(teclaDaInterface(evento(alvo("canvas"), code)), false);
    assert.equal(teclaDaInterface(evento(null, code)), false);
    for (const tipo of ["input", "textarea", "select", "[data-sem-atalho]", '[contenteditable]:not([contenteditable="false"])']) assert.equal(teclaDaInterface(evento(alvo(tipo), code)), true);
    assert.equal(teclaDaInterface(evento(alvo("canvas"), code, code, true)), true);
  }
});
