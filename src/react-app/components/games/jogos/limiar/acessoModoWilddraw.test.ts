import {test} from "node:test";
import assert from "node:assert/strict";
import {acessoModoWilddraw} from "./acessoModoWilddraw.ts";
test("campanha, Cerco, Relicario e Sentinela ficam disponiveis desde o inicio",()=>{
 for(const modo of ["expedicao","surto","selo"] as const) assert.equal(acessoModoWilddraw(modo,1).liberado,true);
});
test("Objetivos abre apos uma conclusao, Arena solo ou em equipe apos duas",()=>{
 assert.equal(acessoModoWilddraw("objetivos",1).progresso,true);
 assert.equal(acessoModoWilddraw("objetivos",2).liberado,true);
 assert.equal(acessoModoWilddraw("arena",2).liberado,false);
 assert.equal(acessoModoWilddraw("arena",3).progresso,false);
 assert.equal(acessoModoWilddraw("arena",3).liberado,true);
 assert.equal(acessoModoWilddraw("arena",120).liberado,true);
});
test("progresso ausente ou malformado nao libera desafios avancados",()=>{
 for(const n of [NaN,Infinity,-1,0,2.7,Number.MAX_SAFE_INTEGER+1]){
  assert.equal(acessoModoWilddraw("objetivos",n).liberado,false);
  assert.equal(acessoModoWilddraw("arena",n).concluidos,0);
 }
});
