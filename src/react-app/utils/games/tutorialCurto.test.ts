import test from "node:test";
import assert from "node:assert/strict";
import {filtrarEntradaTutorial,avancarTutorialCurto,DURACAO_TUTORIAL_MS,etapasTutorialCurto,indiceTutorialCurto} from "./tutorialCurto.ts";
test("pilotos têm três etapas e Wilddraw aguarda a versão integral",()=>{
  for(const id of ["kart","cartas"]){const e=etapasTutorialCurto(id);assert.equal(e.length,3);assert.ok(e.every(x=>x.titulo&&x.instrucao&&x.teclado&&x.controle));}
  for(const id of ["limiar","duelo","constructor","__proto__","desconhecido"])assert.deepEqual(etapasTutorialCurto(id),[]);
});
test("transição acontece em 5 e 10 segundos, termina em 15 sem exceder",()=>{
  assert.deepEqual([0,4999,5000,9999,10000,14999,15000].map(indiceTutorialCurto),[0,0,1,1,2,2,2]);
  let t=0;for(let i=0;i<60;i++)t=avancarTutorialCurto(t,250,true);assert.equal(t,DURACAO_TUTORIAL_MS);
  assert.equal(avancarTutorialCurto(t,50,true),t);
});
test("pausa, aba oculta e delta inválido não avançam a demonstração",()=>{
  assert.equal(avancarTutorialCurto(7500,9999,false),7500);
  assert.equal(avancarTutorialCurto(7500,-10,true),7500);
  assert.equal(avancarTutorialCurto(7500,NaN,true),7500);
  assert.equal(avancarTutorialCurto(14900,500,true),15000);
  assert.equal(indiceTutorialCurto(NaN),0);
});
test("tutorial descarta comandos e só reativa depois de uma leitura neutra",()=>{
  const entrada={x:"direita",a:true,b:false,p:true,eixoX:1,eixoY:0} as const;
  const solto={x:null,a:false,b:false,p:false} as const;
  assert.deepEqual(filtrarEntradaTutorial(entrada,true,false),{entrada:solto,bloqueado:true});
  assert.deepEqual(filtrarEntradaTutorial(entrada,false,true),{entrada:solto,bloqueado:true});
  assert.deepEqual(filtrarEntradaTutorial(solto,false,true),{entrada:solto,bloqueado:false});
  assert.deepEqual(filtrarEntradaTutorial(entrada,false,false),{entrada,bloqueado:false});
});