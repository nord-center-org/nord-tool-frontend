import test from "node:test";import assert from "node:assert/strict";
import {orcamentoVfxWilddraw} from "./orcamentoVfxWilddraw.ts";
test("não reduz qualidade em combate leve e degrada só detalhes conforme carga conjunta",()=>{
 const leve=orcamentoVfxWilddraw(7,8,3,1),medio=orcamentoVfxWilddraw(90,39,24,3),alto=orcamentoVfxWilddraw(315,70,100,8);
 assert.equal(leve.nivel,0);assert.equal(leve.faiscas,10);assert.equal(leve.rastro,7);
 assert.equal(medio.nivel,1);assert.equal(alto.nivel,2);
 assert.ok(alto.criticos<medio.criticos&&medio.criticos<leve.criticos);
 assert.ok(alto.meteor>medio.meteor&&alto.lamina>medio.lamina);
 assert.equal(alto.rastro,315);
});