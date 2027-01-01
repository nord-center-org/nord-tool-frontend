import test from "node:test";
import assert from "node:assert/strict";
import {CLIMA_TYCOON,perfilLuzTycoon} from "./climaTycoon.ts";
import {escalaPorOrcamento} from "../../render/nordRender.ts";
import {NIVEIS} from "../../render/qualidadeNordRender.ts";
test("cidade usa uma direção de luz visível, sem criar novo cenário",()=>{
 assert.ok(CLIMA_TYCOON.nome.startsWith("Centro da Cidade"));
 assert.notEqual(CLIMA_TYCOON.chave,CLIMA_TYCOON.recorte);
 assert.notEqual(CLIMA_TYCOON.rua,CLIMA_TYCOON.parque);
 assert.ok(CLIMA_TYCOON.foco.every(x=>x>=0&&x<=1));
});
test("limites de qualidade reduzem efeito antes da geometria ou layout",()=>{
 for(const [w,h] of [[390,844],[844,480],[3840,2160]]) {
  let ant=0;for(const nivel of NIVEIS){const p=perfilLuzTycoon(nivel),d=escalaPorOrcamento(w,h,3,p.pixels,p.dpr);assert.ok(w*h*d*d<=p.pixels+.01);assert.ok(d>=ant);assert.ok(p.sombra<=1024);ant=d;}
 }
 assert.equal(perfilLuzTycoon("baixa").sombra,0);
});
