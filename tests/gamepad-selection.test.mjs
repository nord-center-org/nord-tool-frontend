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

test("hot-swap do mesmo id não reaproveita eixo direito do layout padrão", () => {
  const buttons = Array.from({length: 16}, () => ({pressed:false,value:0}));
  const controle = { id:"QA layout comum", index:0, mapping:"standard", buttons, axes:[0,0,0,0] };
  const mapa = {rxLeft:"KeyJ",rxDown:"KeyK",l2:"Digit2",r2:"Digit9"};
  assert.deepEqual([...codigosPressionados(controle,mapa)],[]);
  const generico = {...controle,mapping:"",axes:[0,0,-1,1,0,0]};
  buttons[6] = {pressed:true,value:1};
  assert.deepEqual([...codigosPressionados(generico,mapa)],[]);
  buttons[6] = {pressed:false,value:0};
  assert.deepEqual([...codigosPressionados({...controle,axes:[0,0,-0.8,0.7]},mapa)],["KeyJ","KeyK"]);
});

test("gatilhos padrão têm limiar independente e não movimentam câmera", () => {
  const buttons = Array.from({length: 16}, () => ({pressed:false,value:0}));
  const controle = {id:"QA triggers standard",mapping:"standard",axes:[0,0,0,0],buttons};
  const mapa={rxRight:"KeyL",l2:"Digit2",r2:"Digit9"};
  buttons[6].value=0.54; buttons[7].value=0.55;
  assert.deepEqual([...codigosPressionados(controle,mapa)],["Digit9"]);
  buttons[6].value=0.8; buttons[7].value=0;
  assert.deepEqual([...codigosPressionados(controle,mapa)],["Digit2"]);
  buttons[6].value=0;
  assert.deepEqual([...codigosPressionados(controle,mapa)],[]);
});

test("gatilhos genéricos calibrados são independentes de Select/Start", () => {
  const buttons=Array.from({length:16},()=>({pressed:false,value:0}));
  const controle={id:"QA trigger generic",mapping:"",axes:[0,0,-1,1],buttons};
  const perfil={lx:0,ly:1,rx:-1,ry:-1,l2:8,r2:12,inverterLy:false,inverterRy:false,zona:0.25};
  const mapa={select:"Select",up:"ArrowUp",l2:"L2",r2:"R2",rxLeft:"camera"};
  buttons[8].value=1; buttons[12].value=1;
  assert.deepEqual([...codigosPressionados(controle,mapa,perfil)],["L2","R2"]);
  assert.deepEqual([...codigosPressionados(controle,{select:"Select",up:"ArrowUp"},perfil)],["Select","ArrowUp"]);
});

test("reset de perfil genérico exige calibração de câmera e gatilhos", async () => {
  const {perfilPadrao} = await import("../public/games-player/gamepad.mjs");
  const buttons=Array.from({length:16},()=>({pressed:false,value:0}));
  const pad={id:"QA reset generic",mapping:"",axes:[0,0,-1,1],buttons};
  assert.deepEqual([perfilPadrao(pad).rx,perfilPadrao(pad).ry,perfilPadrao(pad).l2,perfilPadrao(pad).r2],[-1,-1,-1,-1]);
  assert.deepEqual([perfilPadrao({...pad,mapping:"standard"}).rx,perfilPadrao({...pad,mapping:"standard"}).r2],[2,7]);
});

test("preferências do layout padrão não migram para genérico ambíguo", async () => {
  const {perfilGamepad} = await import("../public/games-player/gamepad.mjs");
  const storage = new Map([["@NordGames:calibracao:QA legacy layout", JSON.stringify({lx:1,ly:0,rx:2,ry:3,zona:0.4})]]);
  const original = globalThis.localStorage;
  globalThis.localStorage={getItem:key=>storage.get(key)??null};
  try {
    const p={id:"QA legacy layout",mapping:"standard",axes:[0,0,0,0],buttons:[]};
    assert.deepEqual([perfilGamepad(p).lx,perfilGamepad(p).zona],[1,0.4]);
    const g={...p,mapping:"",axes:[0,0,-1,-1,0,0]};
    assert.deepEqual([perfilGamepad(g).lx,perfilGamepad(g).rx,perfilGamepad(g).zona],[0,-1,0.25]);
    assert.ok(storage.has("@NordGames:calibracao:QA legacy layout"));
  } finally { if(original===undefined) delete globalThis.localStorage; else globalThis.localStorage=original; }
});
