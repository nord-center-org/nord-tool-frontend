import test from "node:test";
import assert from "node:assert/strict";
import {pixelsCeuFutebol,pixelsLuzFutebol,pixelsSombraFutebol,TAM_CEU_FUT,TAM_LUZ_FUT,TAM_SOMBRA_FUT,CLIMA_FUTEBOL} from "./luzFutebol.ts";
test("céu e luz de três campos são determinísticos, distintos e compactos",()=>{
 for(const campo of ["gramado","society","praia"] as const){const ceu=pixelsCeuFutebol(campo),l=pixelsLuzFutebol(campo);assert.equal(ceu.length,TAM_CEU_FUT[0]*TAM_CEU_FUT[1]*4);assert.equal(l.length,TAM_LUZ_FUT[0]*TAM_LUZ_FUT[1]*4);assert.deepEqual(ceu,pixelsCeuFutebol(campo));assert.deepEqual(l,pixelsLuzFutebol(campo));assert.ok(l.every((n,i)=>i%4!==3||n<=64));}
 assert.notDeepEqual(pixelsCeuFutebol("gramado"),pixelsCeuFutebol("praia"));assert.notDeepEqual(pixelsLuzFutebol("society"),pixelsLuzFutebol("praia"));assert.equal(CLIMA_FUTEBOL.society.cor,"frio");
});
test("sombra é suave, transparente na borda e opaca no centro",()=>{const n=TAM_SOMBRA_FUT,p=pixelsSombraFutebol();assert.equal(p.length,n*n*4);assert.equal(p[3],0);assert.ok(p[((n/2*n+n/2)*4)+3]>190);});
