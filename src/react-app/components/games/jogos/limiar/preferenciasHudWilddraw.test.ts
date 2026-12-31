import test from "node:test";
import assert from "node:assert/strict";
import {chaveHudWilddraw,lerHudWilddraw,salvarHudWilddraw,normalizarHudWilddraw,resumoEsquivaHudWilddraw} from "./preferenciasHudWilddraw.ts";
import {criarLimiar,passoLimiar} from "../../../../utils/games/limiar.ts";
const loja=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};};
test("HUD configura densidade e opacidade por conta sem alterar outras preferências",()=>{
 const s=loja();assert.deepEqual(lerHudWilddraw(1,s),{densidade:"compacto",opacidade:90});
 assert.deepEqual(salvarHudWilddraw({densidade:"completo",opacidade:65},1,s),{densidade:"completo",opacidade:65});
 assert.deepEqual(lerHudWilddraw(1,s),{densidade:"completo",opacidade:65});assert.equal(lerHudWilddraw(2,s).opacidade,90);assert.equal(lerHudWilddraw(undefined,s).densidade,"compacto");
 salvarHudWilddraw({opacidade:100},1,s);assert.equal(lerHudWilddraw(1,s).densidade,"completo");
 s.setItem(chaveHudWilddraw(3),"invalid");assert.equal(lerHudWilddraw(3,s).opacidade,90);
 assert.deepEqual(normalizarHudWilddraw({densidade:"x",opacidade:-5}),{densidade:"compacto",opacidade:65});
 assert.equal(normalizarHudWilddraw({opacidade:87}).opacidade,85);assert.equal(normalizarHudWilddraw({opacidade:200}).opacidade,100);
});
test("cargas e recarga refletem motor real, sem inventar prazo para snapshot remoto",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,bots:[null],fluxoV2:true,combateV3:true});
 const j=e.jogadores[0];assert.equal(resumoEsquivaHudWilddraw(j,e.passo,false,false).curto,"Esq. 2/2");
 for(let i=0;i<100&&e.fase!=="batalha";i++)passoLimiar(e,[{direcao:null,a:i%2===0,b:false}]);
 assert.equal(e.fase,"batalha");
 passoLimiar(e,[{direcao:"baixo",eixoY:1,a:false,b:true}]);assert.equal(j.cargasEsquiva,1);
 assert.match(resumoEsquivaHudWilddraw(j,e.passo,false,false).curto,/Esq\. 1\/2 · [1-3]s/);
 assert.equal(resumoEsquivaHudWilddraw(j,e.passo,false,true).curto,"Esq. 1/2");
 assert.match(resumoEsquivaHudWilddraw(j,e.passo,true,true).detalhe,/Proteção 1\/2 · recarga em andamento/);
 for(let i=0;i<160;i++)passoLimiar(e,[{direcao:null,a:false,b:false}]);
 assert.equal(j.cargasEsquiva,2);assert.equal(resumoEsquivaHudWilddraw(j,e.passo,false,false).curto,"Esq. 2/2");
});
