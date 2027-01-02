import test from "node:test";
import assert from "node:assert/strict";
import { arrastarJoystick, raioJoystick } from "./joystickFlutuante.ts";
test("origem móvel acompanha arrasto infinito mantendo raio e inverte sem novo toque",()=>{
  const a=arrastarJoystick({x:80,y:160},{x:890,y:160},40,true)!;
  assert.deepEqual(a.centro,{x:850,y:160});assert.equal(a.eixoX,1);
  const b=arrastarJoystick(a.centro,{x:840,y:160},40,true)!;
  assert.ok(b.eixoX<0);assert.equal(b.centro.x,850);
  const c=arrastarJoystick(b.centro,{x:10,y:160},40,true)!;
  assert.equal(c.eixoX,-1);assert.equal(c.centro.x,50);
});
test("orientação diagonal radial, zona morta e modo fixo",()=>{
  assert.equal(arrastarJoystick({x:0,y:0},{x:4,y:0},40,true)!.eixoX,0);
  const a=arrastarJoystick({x:0,y:0},{x:90,y:90},40,false)!;
  assert.deepEqual(a.centro,{x:0,y:0});assert.ok(Math.abs(Math.hypot(a.dx,a.dy)-40)<1e-6);
  assert.ok(Math.abs(Math.hypot(a.eixoX,a.eixoY)-1)<.02);
  assert.equal(arrastarJoystick({x:0,y:0},{x:Infinity,y:0},40,true),null);
});
test("raio por tamanho CSS e viewport, não devicePixelRatio bruto",()=>{
  assert.ok(raioJoystick("g",390,844)>raioJoystick("p",390,844));
  assert.ok(raioJoystick("g",180,180)<raioJoystick("g",390,844));
  assert.equal(raioJoystick("m",844,390),raioJoystick("m",390,844));
});
