import test from "node:test";
import assert from "node:assert/strict";
import {avancarEnsaioWilddraw,chaveTutorialWilddraw,concluiuEnsaioWilddraw,guardarTutorialWilddraw,iniciarEnsaioWilddraw,lerTutorialWilddraw,oferecerTutorialWilddraw,veteranoWilddraw} from "./estadoTutorialWilddraw.ts";
const vazio={biomas:[],mobs:[],poderes:[]};
function loja(){let falha=false;const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{if(falha)throw Error("quota");m.set(k,v);},falhar:()=>{falha=true;},m};}
test("veteranos não são interrompidos, progresso de conta e dispensar separado de concluir",()=>{
 const s=loja();assert.ok(oferecerTutorialWilddraw(1,1,vazio,s));
 assert.ok(veteranoWilddraw(2,vazio));assert.ok(veteranoWilddraw(1,{...vazio,biomas:["jardim"]}));
 assert.equal(oferecerTutorialWilddraw(1,2,vazio,s),false);assert.equal(oferecerTutorialWilddraw(1,1,{...vazio,poderes:["x"]},s),false);
 assert.equal(oferecerTutorialWilddraw(undefined,1,vazio,s),false);
 assert.equal(guardarTutorialWilddraw(1,"concluir",iniciarEnsaioWilddraw(),s).ok,false);
 assert.deepEqual(guardarTutorialWilddraw(1,"dispensar",iniciarEnsaioWilddraw(),s),{ok:true,status:"dispensado"});
 assert.equal(oferecerTutorialWilddraw(1,1,vazio,s),false);assert.ok(oferecerTutorialWilddraw(2,1,vazio,s));
 assert.equal(lerTutorialWilddraw(1,s),"dispensado");
});
test("ensaio exige caminhar, acionar esquiva e confirmação, em ordem, sem concluir sozinho",()=>{
 const s=loja();let e=iniciarEnsaioWilddraw();
 e=avancarEnsaioWilddraw(e,{a:true,b:true},.05);assert.equal(concluiuEnsaioWilddraw(e),false);
 for(let i=0;i<8;i++)e=avancarEnsaioWilddraw(e,{a:false,b:false,eixoX:1,eixoY:1},.06);
 assert.ok(e.moveu&&e.x>.5&&e.y>.5);assert.equal(e.esquivou,false);
 e=avancarEnsaioWilddraw(e,{a:false,b:true},.04);assert.equal(e.esquivou,false);e=avancarEnsaioWilddraw(e,{a:false,b:false},.04);
 e=avancarEnsaioWilddraw(e,{a:true,b:true,eixoY:-1},.04);assert.ok(e.esquivou);assert.equal(e.confirmou,false);
 e=avancarEnsaioWilddraw(e,{a:false,b:false},.02);e=avancarEnsaioWilddraw(e,{a:true,b:false},.03);
 assert.ok(concluiuEnsaioWilddraw(e));assert.deepEqual(guardarTutorialWilddraw(1,"concluir",e,s),{ok:true,status:"concluido"});
 assert.equal(lerTutorialWilddraw(1,s),"concluido");assert.deepEqual(guardarTutorialWilddraw(1,"dispensar",e,s),{ok:true,status:"concluido"});
});
test("armazenamento falha sem simular conclusão ou sobrescrever registro inválido",()=>{
 const s=loja();s.setItem(chaveTutorialWilddraw(1),"{invalido");assert.equal(guardarTutorialWilddraw(1,"dispensar",iniciarEnsaioWilddraw(),s).ok,false);assert.equal(s.m.get(chaveTutorialWilddraw(1)),"{invalido");
 s.falhar();assert.equal(guardarTutorialWilddraw(2,"dispensar",iniciarEnsaioWilddraw(),s).ok,false);assert.equal(lerTutorialWilddraw(2,s),"novo");
});
