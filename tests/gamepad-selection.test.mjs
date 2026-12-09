import test from "node:test";
import assert from "node:assert/strict";
import { selecionarGamepad, idDoPad } from "../public/games-player/gamepad.mjs";

const pad = (id,index,mapping = "standard") => ({id,index,mapping});
test("mantém a seleção explícita mesmo quando há outro controle", () => {
  const xbox = pad("Xbox",0), ctrl = pad("PS",1);
  assert.deepEqual(selecionarGamepad([xbox,ctrl],idDoPad(ctrl)),{pad:ctrl,alternativa:false});
});
test("reconhece o mesmo controle quando muda de índice", () => {
  const original = pad("PS",1), reconectado = pad("PS",2), xbox = pad("Xbox",0);
  assert.deepEqual(selecionarGamepad([xbox,reconectado],idDoPad(original)),{pad:reconectado,alternativa:false});
});
test("usa um controle disponível se o preferido não está conectado", () => {
  const gen = pad("Generic",1,""), xbox = pad("Xbox",2);
  assert.deepEqual(selecionarGamepad([gen,xbox],idDoPad(pad("PS",0))),{pad:xbox,alternativa:true});
});
test("não confunde controles idênticos com a escolha anterior", () => {
  const xbox = pad("Xbox",0), a = pad("Gen",1,""), b = pad("Gen",2,"");
  assert.deepEqual(selecionarGamepad([a,b,xbox],idDoPad(pad("Gen",3,""))),{pad:xbox,alternativa:true});
});
test("prefere layout padrão em modo automático e tolera preferência corrompida", () => {
  const gen = pad("Generic",0,""), xbox = pad("Xbox",1);
  assert.deepEqual(selecionarGamepad([gen,xbox],""),{pad:xbox,alternativa:false});
  assert.deepEqual(selecionarGamepad([gen,xbox],"not-json"),{pad:xbox,alternativa:true});
  assert.deepEqual(selecionarGamepad([],idDoPad(xbox)),{pad:undefined,alternativa:false});
});