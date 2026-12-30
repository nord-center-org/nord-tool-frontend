import {test} from "node:test";
import assert from "node:assert/strict";
import {Box3,Vector3} from "three";
import {criarModeloArmaFantasiaWilddraw} from "./modelosArmasFantasiaWilddraw.ts";
import {MODELOS_NOVOS_ARMAS_WILDDRAW} from "./catalogoArmasFantasiaWilddraw.ts";
import {poseArmaFantasiaWilddraw} from "./poseArmasFantasiaWilddraw.ts";
test("três armas têm malhas finitas, boa escala, pegadas no modelo e orçamento compacto",()=>{
 const dimensoes=[];
 for(const tipo of MODELOS_NOVOS_ARMAS_WILDDRAW){
  const a=criarModeloArmaFantasiaWilddraw(tipo),s=a.estatisticas;
  assert.ok(s.triangulos>500&&s.triangulos<9000,tipo+":"+s.triangulos);assert.ok(s.chamadas<=7);
  const caixa=new Box3().setFromObject(a.grupo,true),dim=caixa.getSize(new Vector3());dimensoes.push(dim.toArray());
  assert.ok(caixa.containsPoint(new Vector3()),tipo+": empunhadura");assert.ok(dim.length()<1.5&&dim.length()>.4);
  const inicial=a.ancorasPosadas();assert.deepEqual(inicial.pegada.toArray(),[0,0,0]);
  if(inicial.apoio)assert.ok(caixa.containsPoint(inicial.apoio),tipo+": apoio");
  for(const t of [0,.23,.45,.67,1]){a.posar(poseArmaFantasiaWilddraw(tipo,t));const v=a.ancorasPosadas();assert.ok(v.emissao.toArray().every(Number.isFinite));assert.ok(Math.abs(v.pegada.distanceTo(v.emissao)-inicial.pegada.distanceTo(inicial.emissao))<1e-8);}
  a.destruir();
 }
 assert.equal(new Set(dimensoes.map(d=>JSON.stringify(d))).size,3);
});
