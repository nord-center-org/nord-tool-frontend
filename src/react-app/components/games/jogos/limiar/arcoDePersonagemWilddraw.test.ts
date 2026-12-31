import {test} from "node:test";
import assert from "node:assert/strict";
import {Group,Vector3} from "three";
import {criarArcoDePersonagemWilddraw} from "./arcoDePersonagemWilddraw.ts";
test("arco e corda herdam o mesmo giro, escala e elevação da mão do ator",()=>{
 for(const id of ["arco-freixo","arco-raiz-antiga"]){
  const a=criarArcoDePersonagemWilddraw(id),ator=new Group();ator.add(a.grupo);ator.position.set(4,-3,2.3);ator.rotation.z=.8;ator.scale.setScalar(.67);
  const v={pegada:.46-.02,altura:.62,tensao:.75,corda:.20,nock:.8};a.atualizar(v);ator.updateMatrixWorld(true);
  const atual=a.modelo.grupo.getWorldPosition(new Vector3()),esperado=ator.localToWorld(new Vector3(v.pegada,.07,v.altura));
  assert.ok(atual.distanceTo(esperado)<1e-8);
  const pt=a.modelo.ponta(-1),ponta=ator.localToWorld(new Vector3(v.pegada+pt.x,.07+pt.y,v.altura+pt.z)),m=a.segmentos[0],end=m.localToWorld(new Vector3(0,-.5,0));assert.ok(ponta.distanceTo(end)<1e-7);
  const geo=a.segmentos[0].geometry,antes=a.modelo.grupo.children[0];
  for(let i=0;i<60;i++)a.atualizar({...v,tensao:i/60,nock:i/60});
  assert.equal(a.modelo.grupo.children[0],antes);assert.equal(a.segmentos[0].geometry,geo);
  a.atualizar({...v,visivel:false});assert.equal(a.grupo.visible,false);
  let dispose=0;geo.addEventListener("dispose",()=>dispose++);a.destruir();a.destruir();assert.equal(dispose,1);assert.equal(ator.children.length,0);
  assert.ok(a.triangulos<5000&&a.chamadas<15);
 }
});
