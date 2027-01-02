import test from "node:test";
import assert from "node:assert/strict";
import {entradaInicial,transicaoEntrada} from "./entradaAtiva.ts";
test("touch, gamepad e desktop mudam em tempo real; desconectar volta à entrada anterior",()=>{
  let e=entradaInicial(true,0);assert.equal(e.modo,"touch");
  e=transicaoEntrada(e,{tipo:"pad-conexao",quantidade:1});assert.equal(e.modo,"gamepad");
  e=transicaoEntrada(e,{tipo:"desktop"});assert.equal(e.modo,"desktop");
  e=transicaoEntrada(e,{tipo:"pad-acao"});assert.equal(e.modo,"gamepad");
  e=transicaoEntrada(e,{tipo:"pad-conexao",quantidade:0});assert.equal(e.modo,"desktop");
});
test("mais controles não causam saída de gamepad nem ativa pad inexistente",()=>{
  let e=entradaInicial(false,2);
  e=transicaoEntrada(e,{tipo:"pad-conexao",quantidade:1});assert.equal(e.modo,"gamepad");
  e=transicaoEntrada(e,{tipo:"touch"});assert.equal(e.modo,"touch");
  e=transicaoEntrada(e,{tipo:"pad-conexao",quantidade:0});assert.equal(e.modo,"touch");
  assert.equal(transicaoEntrada(e,{tipo:"pad-acao"}).modo,"touch");
});
