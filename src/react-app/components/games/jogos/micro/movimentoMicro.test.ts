import test from "node:test";
import * as T from "three";
import assert from "node:assert/strict";
import { atualizarMovimentoMicro, RAIO_RODA_MICRO } from "./movimentoMicro.ts";
const p={x:.5,y:.5,angulo:0,impacto:0};
test("roda acompanha deslocamento real, não relógio; pausa, marcha e reset",()=>{
  let a=atualizarMovimentoMicro(undefined,p,.016);a=atualizarMovimentoMicro(a,{...p,x:.5+RAIO_RODA_MICRO},.016);assert.ok(Math.abs(a.fase-(2*Math.PI-1))<1e-9);
  const parado=atualizarMovimentoMicro(a,{...p,x:.5+RAIO_RODA_MICRO},.016);assert.equal(parado.fase,a.fase);
  const voltou=atualizarMovimentoMicro(parado,p,.016);assert.ok(Math.min(voltou.fase,2*Math.PI-voltou.fase)<1e-9);
  const congelado=atualizarMovimentoMicro(a,{...p,x:.52},.016,false);assert.equal(congelado.fase,a.fase);
  const salto=atualizarMovimentoMicro(a,{...p,x:.9},.016);assert.equal(salto.fase,0);
});
test("esterço e inclinação reagem à curva/impacto e não excedem limites",()=>{
  let a=atualizarMovimentoMicro(undefined,p,.016);a=atualizarMovimentoMicro(a,{...p,x:.51,angulo:.10,impacto:12},.016);assert.ok(a.esterco<0&&a.rolagem<0&&a.esterco>=-.38);assert.ok(Math.abs(a.arfagem)<=.065);
  const b=atualizarMovimentoMicro(undefined,p,.016);const reduzido=atualizarMovimentoMicro(b,{...p,x:.51,angulo:.10,impacto:12},.016,true,true);assert.equal(reduzido.rolagem,0);assert.equal(reduzido.arfagem,0);
});

test("sinal de rotação da banda de rodagem cancela a velocidade longitudinal em contato",()=>{
  const a=atualizarMovimentoMicro(undefined,p,.016), d=.00001;
  const b=atualizarMovimentoMicro(a,{...p,x:p.x+d},.016);
  const ang=b.fase>Math.PI?b.fase-2*Math.PI:b.fase;
  const contato=new T.Vector3(0,-RAIO_RODA_MICRO,0).applyAxisAngle(new T.Vector3(0,0,1),ang);
  assert.ok(contato.x<0);assert.ok(Math.abs(contato.x+d)<1e-10);
});
