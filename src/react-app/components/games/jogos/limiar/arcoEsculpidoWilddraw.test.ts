import type {Mesh,BufferGeometry} from "three";
import {test} from "node:test";
import assert from "node:assert/strict";
import {criarArcoEsculpidoWilddraw} from "./arcoEsculpidoWilddraw.ts";
import {perfilArcoEquipadoWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
test("dois arcos contínuos preservam extremos da corda sob tensão, sem gomos móveis",()=>{
 const a=criarArcoEsculpidoWilddraw("arco-freixo"),b=criarArcoEsculpidoWilddraw("arco-raiz-antiga");
 assert.ok(a.triangulos<5000&&b.triangulos<5000);
 const ga=(a.grupo.children[0] as Mesh<BufferGeometry>).geometry,gb=(b.grupo.children[0] as Mesh<BufferGeometry>).geometry;
 assert.equal(ga.attributes.position.count,gb.attributes.position.count);
 assert.notDeepEqual(Array.from(ga.attributes.color.array),Array.from(gb.attributes.color.array));
 assert.notDeepEqual(Array.from(ga.attributes.position.array),Array.from(gb.attributes.position.array));
 for(const [m,id] of [[a,"arco-freixo"],[b,"arco-raiz-antiga"]] as const)for(const tensao of [0,.25,.5,.75,1]){
  m.atualizar({pegada:.46,lateral:.07,altura:.58,tensao});
  for(const lado of [-1,1]){
   const p=m.ponta(lado),q=perfilArcoEquipadoWilddraw(id,1,lado,tensao);assert.deepEqual(p,{x:q.curva,y:q.lateral,z:q.altura});
  }
  assert.ok(Array.from(((m.grupo.children[0] as Mesh<BufferGeometry>).geometry.attributes.position.array as Float32Array)).every(Number.isFinite));
  assert.deepEqual(m.grupo.position.toArray(),[.46,.07,.58]);
 }
 a.destruir();b.destruir();
});
