import test from "node:test";
import assert from "node:assert/strict";
import {CLIMAS_DOMINO,climaDomino,perfilLuzDomino} from "./climaDomino.ts";
import {escalaPorOrcamento} from "../../render/nordRender.ts";
import {NIVEIS} from "../../render/qualidadeNordRender.ts";
test("cada cenário já cadastrado tem identidade de luz e superfície distinta; legado seguro",()=>{
  assert.equal(climaDomino("madeira"),CLIMAS_DOMINO.madeira);
  assert.equal(climaDomino("feltro"),CLIMAS_DOMINO.feltro);
  for(const t of [null,undefined,"duplas","__proto__","x"])assert.equal(climaDomino(t),CLIMAS_DOMINO.feltro);
  assert.notDeepEqual(CLIMAS_DOMINO.madeira.foco,CLIMAS_DOMINO.feltro.foco);
  assert.notDeepEqual(CLIMAS_DOMINO.madeira.superficie,CLIMAS_DOMINO.feltro.superficie);
  assert.equal(CLIMAS_DOMINO.madeira.fibra,true);assert.equal(CLIMAS_DOMINO.feltro.fibra,false);
});
test("perfis limitam DPR, pixels e sombra nos três tamanhos",()=>{
 for(const [w,h] of [[844,480],[390,844],[3840,2160]]){
  let ant=0;for(const nivel of NIVEIS){const p=perfilLuzDomino(nivel),dpr=escalaPorOrcamento(w,h,3,p.pixels,p.dpr);assert.ok(w*h*dpr*dpr<=p.pixels+.01);assert.ok(dpr>=ant);assert.ok(p.sombra<=1024);ant=dpr;}
 }
 assert.equal(perfilLuzDomino("baixa").sombra,0);
});
