import test from "node:test";
import assert from "node:assert/strict";
import { EfeitosSpaceRun, nivelEfeitosEspaciais, type EfeitoEspacial } from "./efeitosSpaceRun.ts";
const tipos:EfeitoEspacial[]=["tiro","explodiu","atordoou","anel","rocha","cristal"];
test("Space Run emits six different bounded effects",()=>{
 const e=new EfeitosSpaceRun(); for(const tipo of tipos){const antes=e.quantidade;e.emitir(tipo,2,3);assert.ok(e.quantidade>antes);}
 assert.equal(e.quantidadeHalos,6);
 for(let i=0;i<100;i++)e.emitir("explodiu",2,3);
 assert.ok(e.quantidade<=150);assert.equal(e.quantidadeHalos,24);
 e.definirNivel(nivelEfeitosEspaciais("ultra"));for(let i=0;i<100;i++)e.emitir("explodiu",2,3);
 assert.ok(e.quantidade>150&&e.quantidade<=2500);
 e.definirNivel(nivelEfeitosEspaciais(undefined));assert.equal(e.quantidade,150);
 e.emitir("tiro",NaN,3);assert.equal(e.quantidade,150);
});
test("Space Run audio repetition is throttled by event and resets on a new run",()=>{
 const e=new EfeitosSpaceRun();assert.equal(e.somPermitido("tiro",100),true);
 assert.equal(e.somPermitido("tiro",100),false);assert.equal(e.somPermitido("rocha",100),true);
 assert.equal(e.somPermitido("tiro",103),false);assert.equal(e.somPermitido("tiro",104),true);
 e.limpar();assert.equal(e.somPermitido("tiro",104),true);assert.equal(e.quantidade,0);assert.equal(e.quantidadeHalos,0);
});
test("Space Run effects fade and respect pause without simulation changes",()=>{
 const e=new EfeitosSpaceRun();e.emitir("explodiu",1,2);
 let saves=0,arcos=0;const ctx={save(){saves++},restore(){saves--},beginPath(){},arc(){arcos++},stroke(){},fill(){}} as unknown as CanvasRenderingContext2D;
 const antes=e.quantidade;e.desenhar(ctx,20,0);assert.equal(e.quantidade,antes);assert.ok(arcos>0);assert.equal(saves,0);
 for(let i=0;i<10;i++)e.desenhar(ctx,20,.10);
 assert.equal(e.quantidade,0);assert.equal(e.quantidadeHalos,0);assert.equal(saves,0);
});
