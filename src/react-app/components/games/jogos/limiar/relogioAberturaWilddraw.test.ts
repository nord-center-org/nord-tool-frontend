import {test} from "node:test";
import assert from "node:assert/strict";
import {criarRelogioAberturaWilddraw,deltaAberturaWilddraw,TEMPO_MONTAGEM_WILDDRAW,TEMPO_TRAVESSIA_WILDDRAW} from "./relogioAberturaWilddraw.ts";
test("quadro longo e aba invisível não pulam etapas ou fazem tempo voltar",()=>{
 assert.equal(deltaAberturaWilddraw(600,true),64);assert.equal(deltaAberturaWilddraw(600,false),0);assert.equal(deltaAberturaWilddraw(-1,true),0);
 const r=criarRelogioAberturaWilddraw(),a=r.montar(0);r.avancar(a,16,true,"montagem");r.avancar(a,600,true,"montagem");r.avancar(a,3000,false,"montagem");assert.equal(r.ler().montagem,80);
 r.avancar(a,16,true,"travessia");assert.equal(r.ler().travessia,0);
});
test("troca Suspense→Hub continua quadro, duas montagens não duplicam tempo",()=>{
 const r=criarRelogioAberturaWilddraw(),a=r.montar(0);for(let i=0;i<60;i++)r.avancar(a,16,true,"montagem");
 const b=r.montar(980);r.avancar(a,16,true,"montagem");assert.equal(r.ler().montagem,960);r.avancar(b,16,true,"montagem");assert.equal(r.ler().montagem,976);
 r.desmontar(a,990);r.desmontar(b,1000);const c=r.montar(1100);assert.equal(r.ler().montagem,976);r.desmontar(c,1200);
 const d=r.montar(2000);assert.equal(r.ler().montagem,0);assert.ok(r.possui(d));
});
test("revelação só avança depois da montagem e finaliza uma vez, reabrir começa preto",()=>{
 const r=criarRelogioAberturaWilddraw(),a=r.montar(0);
 for(let i=0;i<200;i++)r.avancar(a,16,true,"montagem");assert.equal(r.ler().montagem,TEMPO_MONTAGEM_WILDDRAW);
 for(let i=0;i<80;i++)r.avancar(a,16,true,"travessia");assert.equal(r.ler().travessia,TEMPO_TRAVESSIA_WILDDRAW);
 assert.equal(r.finalizar(a),true);assert.equal(r.finalizar(a),false);r.desmontar(a,4020);
 const b=r.montar(4030);assert.deepEqual(r.ler(),{montagem:0,travessia:0,finalizada:false});r.cancelar(b);assert.equal(r.ler().finalizada,true);
});
