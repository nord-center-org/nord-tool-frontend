import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { MICRO_PISTAS } from "../../../../utils/games/microCorrida.ts";
import { INCLINACAO_MICRO, pontosCircuitoMicro, projetarMicro, enquadramentoMicro, orientacaoMicro, suavizarEnquadramentoMicro } from "./cameraMicro.ts";

test("20 circuitos, quatro tamanhos e carros nas extremidades: não cortar pista nem carro no frustum real",()=>{
  const carros=[{x:.035,y:.035},{x:.965,y:.965},{x:.035,y:.965},{x:.965,y:.035}];
  for(const pista of MICRO_PISTAS)for(const [w,h] of [[390,844],[844,390],[768,1024],[1280,800]]){
    const p=pontosCircuitoMicro(pista),yaw=orientacaoMicro(p,w,h),alvo=enquadramentoMicro(p,carros,w,h,yaw),aspect=w/h;
    const c=new T.OrthographicCamera(-alvo*aspect,alvo*aspect,alvo,-alvo,.03,8),r=2.8*Math.tan(INCLINACAO_MICRO);c.position.set(Math.sin(yaw)*r,2.8,Math.cos(yaw)*r);c.lookAt(0,0,0);c.updateMatrixWorld();
    for(const v of [...p,...carros.map(c=>({x:c.x-.5,y:.06,z:c.y-.5}))]){
      const q=new T.Vector3(v.x,v.y,v.z).project(c),puro=projetarMicro(v,yaw);assert.ok(Math.abs(q.x-puro.x/(alvo*aspect))<1e-9);assert.ok(Math.abs(q.y-puro.y/alvo)<1e-9);assert.ok(Math.abs(q.x)<.92&&Math.abs(q.y)<.83,pista);
    }
  }
});
test("orientação favorece o retângulo da Oficina e zoom nunca corta alvo",()=>{
  const p=pontosCircuitoMicro("oficina");assert.equal(orientacaoMicro(p,1280,800),0);assert.equal(orientacaoMicro(p,390,844),Math.PI/2);
  assert.equal(suavizarEnquadramentoMicro(.40,.50,.016),.50);const s=suavizarEnquadramentoMicro(.50,.30,.016);assert.ok(s>.30&&s<.50);assert.equal(suavizarEnquadramentoMicro(.50,.30,0),.50);assert.equal(suavizarEnquadramentoMicro(.50,.30,.016,true),.30);
});
