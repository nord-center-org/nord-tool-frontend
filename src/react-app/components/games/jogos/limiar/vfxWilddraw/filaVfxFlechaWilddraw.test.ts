import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaVfxFlechaWilddraw} from "./filaVfxFlechaWilddraw.ts";
const contato=(x=0,critico=true,inicio=10,t=.01)=>({x,y:2,t,impactoFlechaV1:{inicio,dx:1,dy:0,forca:.8,critico}});
test("Effekseer: apenas contato critico real e fresco, sem reemitir",()=>{
 const f=criarFilaVfxFlechaWilddraw();
 assert.equal(f.coletar([contato(0,false),contato(),contato(2,true,2,.2)],10,4).length,1);
 assert.equal(f.coletar([contato()],11,4).length,0);
 assert.equal(f.coletar([contato(0,true,12)],12,4).length,1);
});
test("Effekseer: cota e baixa qualidade não deixam fila residual",()=>{
 const f=criarFilaVfxFlechaWilddraw(),eventos=[0,1,2,3,4,5].map(x=>contato(x));
 assert.equal(f.coletar(eventos,10,2).length,2);
 assert.equal(f.coletar(eventos,11,4).length,0);
 assert.equal(f.coletar([contato(0,true,12)],12,0).length,0);
 assert.equal(f.coletar([contato(0,true,12)],13,4).length,0);
 f.limpar();assert.equal(f.coletar([contato()],10,4).length,1);
});
