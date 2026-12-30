import assert from "node:assert/strict";
import test from "node:test";
import {FAMILIARES_PERMANENTES_WILDDRAW} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {criarModeloFamiliarPermanenteWilddraw} from "./modelosFamiliaresPermanentesWilddraw.ts";
import {poseEfeitoFamiliarPermanenteWilddraw,poseProjetilFamiliarPermanenteWilddraw,DURACAO_EFEITO_FAMILIAR_PERMANENTE} from "./efeitosFamiliaresPermanentesWilddraw.ts";
test("6 modelos distintos, marcha/voo e ataque articulados, 1 draw por familiar e orçamento limitado",()=>{
 const assinaturas=new Set<string>();
 for(const f of FAMILIARES_PERMANENTES_WILDDRAW){
  const a=criarModeloFamiliarPermanenteWilddraw(f.id),b=criarModeloFamiliarPermanenteWilddraw(f.id,f.equipamento.id),c=criarModeloFamiliarPermanenteWilddraw(f.id,"equip-inexistente");
  assert.ok(a&&b&&c);assert.equal(a.chamadas,1);assert.equal(b.chamadas,1);assert.ok(b.triangulos>a.triangulos);assert.equal(c.triangulos,a.triangulos);
  assert.ok(b.triangulos<8500,f.id+" "+b.triangulos);assert.ok(b.ossos>=4);
  assinaturas.add(Array.from(b.nomes).join("|"));
  const pos=b.malha.geometry.attributes.position;assert.ok(Array.from(pos.array).every(Number.isFinite));assert.ok(pos.count>0);
  b.animar({tempo:.12,andar:0,ataque:0});assert.ok(b.malha.skeleton.boneMatrices);const antes=Array.from(b.malha.skeleton.boneMatrices);
  b.animar({tempo:.43,andar:.8,ataque:.6});assert.ok(b.malha.skeleton.boneMatrices);const depois=Array.from(b.malha.skeleton.boneMatrices);
  assert.ok(depois.every(Number.isFinite));assert.notDeepEqual(antes,depois,f.id);
  a.destruir();b.destruir();c.destruir();
 }
 assert.equal(assinaturas.size,6);assert.equal(criarModeloFamiliarPermanenteWilddraw("inventado"),undefined);
});
test("seis efeitos específicos, cadência finita e sem impacto antes da hora",()=>{
 const o={x:1,y:2,z:.3},a={x:3,y:5,z:.1},assinaturas=new Set<string>();
 for(const f of FAMILIARES_PERMANENTES_WILDDRAW){
  assert.deepEqual(poseEfeitoFamiliarPermanenteWilddraw(f.id,o,a,-.1),[]);
  assert.deepEqual(poseEfeitoFamiliarPermanenteWilddraw(f.id,o,a,DURACAO_EFEITO_FAMILIAR_PERMANENTE+.01),[]);
  const p=poseEfeitoFamiliarPermanenteWilddraw(f.id,o,a,.4);
  assert.ok(p.length>=5&&p.length<=16);assert.ok(p.every(q=>[q.x,q.y,q.z,q.sx,q.sy,q.sz,q.giro,q.op].every(Number.isFinite)));
  assinaturas.add(p.map(x=>x.forma+x.cor).join("|"));
 }
 assert.equal(assinaturas.size,6);
 const p={x:10,y:5,vx:.2,vy:0};for(const id of ["familiar-raposa-musgo","familiar-coruja-geada"] as const){const q=poseProjetilFamiliarPermanenteWilddraw(id,p,.25,3);assert.equal(q[0].x,p.x);assert.equal(q[0].y,p.y);assert.ok(q.every(k=>k.x>=p.x-.25001&&k.x<=p.x));}
});
