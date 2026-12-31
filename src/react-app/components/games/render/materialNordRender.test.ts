import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { MM_GRAFOS } from "./materiais/materialMakerNord.generated.ts";
import { criarMaterialNord,sementeMaterialNord,type MaterialNord } from "./materiais/materialNordRender.ts";
test("sete grafos autorais com tres canais, sem texturas externas",()=>{
 assert.deepEqual(Object.keys(MM_GRAFOS).sort(),["agua","couro","madeira","metal","pedra","tecido","vidro"]);
 for(const g of Object.values(MM_GRAFOS)){assert.deepEqual(Object.keys(g).sort(),["altura","aspereza","cor"]);for(const s of Object.values(g)){assert.match(s,/ngSeed/);assert.doesNotMatch(s,/sampler2D|\bTIME\b/);}}
 assert.equal(sementeMaterialNord(42),sementeMaterialNord(42));assert.notEqual(sementeMaterialNord(42),sementeMaterialNord(43));assert.equal(sementeMaterialNord(NaN),sementeMaterialNord(1));
});
test("fallback mantem materiais distintos, custo baixo e descarte uma vez",()=>{
 for(const nome of Object.keys(MM_GRAFOS) as MaterialNord[]){const h=criarMaterialNord(null,nome,0,5),m=h.material;assert.equal(h.via,"fallback");assert.equal(h.lado,64);assert.equal(m.map!.colorSpace,T.SRGBColorSpace);assert.equal(m.roughnessMap!.colorSpace,T.NoColorSpace);assert.equal(m.normalMap,null);assert.ok(m.transparent===(nome==="vidro"||nome==="agua"));assert.ok(m.metalness>0.7===(nome==="metal"));let n=0;m.addEventListener("dispose",()=>n++);m.map!.addEventListener("dispose",()=>n++);h.destruir();h.destruir();assert.equal(n,2);}
 const h=criarMaterialNord(null,"pedra",NaN as 0,2);assert.equal(h.lado,64);h.destruir();assert.throws(()=>criarMaterialNord(null,"constructor" as MaterialNord,1),RangeError);
});