import test from "node:test";
import assert from "node:assert/strict";
import {HORARIOS_WILDDRAW,horarioCapituloWilddraw} from "./iluminacaoCapituloWilddraw.ts";
import {sementeDoAndarWilddraw} from "./mapaPartidaWilddraw.ts";
test("horário é estável ao reabrir capítulo, afeta somente apresentação",()=>{
 const raiz=3195,cap=7,seed=sementeDoAndarWilddraw(raiz,cap),hora=horarioCapituloWilddraw(seed);
 for(let onda=1;onda<=20;onda++)assert.equal(horarioCapituloWilddraw(sementeDoAndarWilddraw(raiz,cap)),hora);
 assert.ok(HORARIOS_WILDDRAW.includes(hora));assert.ok(hora.ambiente>=1.2&&hora.intensidade>=1.3);
});
test("a geração infinita realmente varia quatro horários e mantém determinismo",()=>{
 const ids=new Set(Array.from({length:220},(_,i)=>horarioCapituloWilddraw(sementeDoAndarWilddraw(83,i+1)).id));
 assert.equal(ids.size,4);assert.equal(horarioCapituloWilddraw(0),horarioCapituloWilddraw(0x100000000));
});