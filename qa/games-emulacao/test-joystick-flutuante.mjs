import test from "node:test";
import assert from "node:assert/strict";
import {deslocarJoystick,raioFisico,preferenciaJoystick} from "../../public/games-player/joystick-flutuante.mjs";
import {direcoesDoToque} from "../../public/games-player/snes/touch-controls.mjs";
test("origem dinâmica, saturação, inversão sem levantar",()=>{
 let a=deslocarJoystick({x:20,y:50},{x:20,y:50},40,.12);assert.equal(a.x,0);
 a=deslocarJoystick(a.origem,{x:400,y:50},40,.12);assert.equal(a.x,1);assert.equal(a.origem.x,360);
 a=deslocarJoystick(a.origem,{x:330,y:50},40,.12);assert.ok(a.x<-.6);assert.deepEqual(direcoesDoToque(a.x,a.y,0),[6]);
});
test("raio CSS aproximado, deadzone calibrável, preferência fixa preservada",()=>{
 assert.ok(raioFisico(10,390,844)>35);assert.ok(raioFisico(12,160,120)<=24);
 assert.equal(deslocarJoystick({x:0,y:0},{x:3,y:0},40,.1).x,0);
 assert.deepEqual(preferenciaJoystick({dinamico:false,zona:.5,raio:2,opacidade:2}),{dinamico:false,zona:.15,raio:8,opacidade:1});
 assert.equal(deslocarJoystick({x:0,y:0},{x:Infinity,y:0},40),null);
});

import {codigosPressionados} from "../../public/games-player/gamepad.mjs";
test("mapeamento genérico desconhecido não movimenta a câmera, padrão mantém eixo direito",()=>{
 const base={axes:[0,0,1,-1],buttons:[]},mapa={right:"right",rxRight:"camera",rxUp:"camera-up"};
 assert.deepEqual([...codigosPressionados({...base,id:"QA generic",mapping:""},mapa)],[]);
 assert.deepEqual([...codigosPressionados({...base,id:"QA standard",mapping:"standard"},mapa)],["camera","camera-up"]);
});
