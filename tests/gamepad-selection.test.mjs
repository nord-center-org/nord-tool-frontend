import test from "node:test";
import assert from "node:assert/strict";
import { selecionarGamepad, idDoPad, codigosPressionados, eixosDoPad } from "../public/games-player/gamepad.mjs";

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
test("SNES recebe o analógico na cruz, com diagonal e zona morta", () => {
  const controles = { buttons: [], axes: [0.4, -0.7, 0, 0] };
  const mapa = { up: "ArrowUp", right: "ArrowRight", left: "ArrowLeft" };
  assert.deepEqual([...codigosPressionados(controles,mapa)], ["ArrowUp","ArrowRight"]);
  controles.axes = [0.1, -0.1, 0, 0];
  assert.deepEqual([...codigosPressionados(controles,mapa)], []);
});
test("PS2 mantém vetores dos dois sticks separados da cruz", () => {
  const mapa = { up:"ArrowUp", lxUp:"KeyT", rxRight:"KeyL" };
  const controle = { buttons: [], axes: [0, -0.65, 0.35, 0] };
  assert.deepEqual([...codigosPressionados(controle,mapa)], ["KeyT","KeyL"]);
});
test("calibração de eixo genérico e inversão vertical", () => {
  const controle = { buttons: [], axes: [0.12,0,0,0.2,0.6,0.9] };
  const perfil = { lx:4, ly:5, rx:-1, ry:2, inverterLy:true, inverterRy:false, zona:0.3 };
  assert.deepEqual(eixosDoPad(controle,perfil), [0.6,-0.9,0,0]);
  assert.deepEqual([...codigosPressionados(controle,{up:"ArrowUp",right:"ArrowRight"},perfil)], ["ArrowUp","ArrowRight"]);
});
