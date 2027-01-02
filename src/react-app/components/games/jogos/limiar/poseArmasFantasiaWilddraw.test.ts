import {test} from "node:test";
import assert from "node:assert/strict";
import {ARMAS_FANTASIA_WILDDRAW,MODELOS_NOVOS_ARMAS_WILDDRAW,TEMPO_TROCA_ARMA_WILDDRAW,LIMITE_ARMAS_PREPARADAS_WILDDRAW,armaFantasiaValida} from "./catalogoArmasFantasiaWilddraw.ts";
import {ANCORAS_ARMAS_WILDDRAW,poseArmaFantasiaWilddraw} from "./poseArmasFantasiaWilddraw.ts";
test("catálogo proposto distingue perfis, limita duas armas e tempo de troca",()=>{
 assert.equal(LIMITE_ARMAS_PREPARADAS_WILDDRAW,2);assert.ok(TEMPO_TROCA_ARMA_WILDDRAW>.3);
 assert.equal(new Set(Object.values(ARMAS_FANTASIA_WILDDRAW).map(a=>a.alcance)).size,Object.keys(ARMAS_FANTASIA_WILDDRAW).length);
 assert.equal(new Set(Object.values(ARMAS_FANTASIA_WILDDRAW).map(a=>a.intervalo)).size,Object.keys(ARMAS_FANTASIA_WILDDRAW).length);
 assert.equal(new Set(Object.values(ARMAS_FANTASIA_WILDDRAW).map(a=>a.dano)).size,Object.keys(ARMAS_FANTASIA_WILDDRAW).length);
 assert.equal(armaFantasiaValida("espada-curta"),true);assert.equal(armaFantasiaValida("constructor"),false);
});
test("três sequências visuais têm antecipação, impulso, retorno e pegadas invariantes",()=>{
 const pos=[];
 for(const tipo of MODELOS_NOVOS_ARMAS_WILDDRAW){
  const inicial=poseArmaFantasiaWilddraw(tipo,0),fim=poseArmaFantasiaWilddraw(tipo,1);
  assert.deepEqual(inicial.pegada,fim.pegada);assert.deepEqual(inicial.pegada,[0,0,0]);assert.deepEqual(inicial.apoio,ANCORAS_ARMAS_WILDDRAW[tipo].apoio);
  assert.ok(fim.posicao.every(x=>Math.abs(x)<.0001));assert.ok(fim.rotacao.every(x=>Math.abs(x)<.0001));assert.equal(fim.recuperacao,1);
  const p=Array.from({length:61},(_,i)=>poseArmaFantasiaWilddraw(tipo,i/60));assert.ok(p.some(x=>x.impulso>.9));assert.ok(p.some(x=>x.preparo===1));assert.ok(p.every(x=>x.efeito>=0&&x.efeito<=1));
  pos.push(p[25].rotacao);
 }
 assert.equal(new Set(pos.map(p=>JSON.stringify(p))).size,3);
 assert.equal(ANCORAS_ARMAS_WILDDRAW["espada-curta"].apoio,undefined);
});
