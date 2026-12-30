import test from "node:test";
import assert from "node:assert/strict";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
import {ATMOSFERAS_HUB_WILDDRAW,particulasHubWilddraw} from "./atmosferaHubWilddraw.ts";
test("20 biomas têm motivo próprio, desenho e movimento não apenas recoloração",()=>{
 assert.equal(Object.keys(ATMOSFERAS_HUB_WILDDRAW).length,20);
 const a=BIOMAS_JOGAVEIS.map(id=>ATMOSFERAS_HUB_WILDDRAW[id]);assert.equal(new Set(a.map(x=>x.nome)).size,20);assert.equal(new Set(a.map(x=>x.traco)).size,20);
 for(const x of a){assert.match(x.cor,/^#[0-9a-f]{6}$/i);assert.ok(x.segundos>=7&&x.segundos<=17&&Math.abs(x.dx)<=32&&Math.abs(x.dy)<=27);}
});
test("disposição previsível, pequena e periférica, sem preencher área da maquete",()=>{
 for(const id of BIOMAS_JOGAVEIS)for(const seed of [0,1,42,4294967295]){
 const a=particulasHubWilddraw(id,seed);assert.deepEqual(a,particulasHubWilddraw(id,seed));assert.equal(a.particulas.length,8);
 for(const p of a.particulas){assert.ok(p.x>=4&&p.x<=16||p.x>=84&&p.x<=96);assert.ok(p.y>=15&&p.y<=82&&p.tamanho>=12&&p.tamanho<=18&&p.atraso<=0);}
 }
 assert.notDeepEqual(particulasHubWilddraw("jardim",1).particulas,particulasHubWilddraw("jardim",42).particulas);
});
