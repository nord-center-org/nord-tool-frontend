import test from "node:test";
import assert from "node:assert/strict";
import {criarCampoPartidaWilddraw} from "./campoPartidaWilddraw.ts";
import {auditarCampoWilddraw,auditarComposicaoCampoWilddraw,selecionarCampoValidadoWilddraw} from "./auditoriaCampoWilddraw.ts";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
test("480 campos dos vinte biomas passam spawn, rotas, perfil e obstáculos antes de liberar",()=>{
 for(const b of BIOMAS_JOGAVEIS)for(let i=0;i<24;i++){
   const s=i*401+11,c=criarCampoPartidaWilddraw(s,false,b),a=auditarCampoWilddraw(c);
   assert.equal(c.semente,s);assert.ok(a.valido,b+":"+s+":"+a.erros);assert.ok(a.cobertura>=.985);
 }
});
test("gate rejeita candidato com spawn inválido, seleciona outro sem trocar semente do capítulo",()=>{
 const candidato=criarCampoPartidaWilddraw(99,false,"costa-afundada");
 const r=selecionarCampoValidadoWilddraw(1214,n=>n===1214?{...candidato,centro:{x:-100,y:-100}}:candidato);
 assert.deepEqual(r.rejeitados,[1214]);assert.equal(r.campo.semente,1214);assert.ok(r.auditoria.valido);
 assert.throws(()=>selecionarCampoValidadoWilddraw(6,()=>({...candidato,centro:{x:-100,y:-100}})),/arena válida/);
});
test("sentinela sempre seca, quatro quadrantes alcançáveis em cada bioma",()=>{
 for(const b of BIOMAS_JOGAVEIS){const c=criarCampoPartidaWilddraw(81,true,b),a=auditarCampoWilddraw(c);assert.ok(a.valido,b+":"+a.erros);assert.equal(a.agua,0);assert.ok(a.quad.every(n=>n>=45));}
});
test("gate v2 valida 480 campos e composição variável em cada identidade; sentinela 220 secos",()=>{
 for(const b of BIOMAS_JOGAVEIS){const assinaturas=new Set<string>();for(let i=0;i<24;i++){const seed=i*401+11,c=criarCampoPartidaWilddraw(seed,false,b,2),a=auditarComposicaoCampoWilddraw(c,b);assert.ok(a.valido,b+":"+seed+":"+a.erros);assert.ok(a.complexidade<=12800);assert.ok(a.declives<=8);assert.equal(c.semente,seed);assinaturas.add(a.assinatura);assert.equal(a.assinatura,auditarComposicaoCampoWilddraw(criarCampoPartidaWilddraw(seed,false,b,2),b).assinatura);}assert.equal(assinaturas.size,24,b);for(let seed=1;seed<=11;seed++){const c=criarCampoPartidaWilddraw(seed,true,b,2),a=auditarComposicaoCampoWilddraw(c,b);assert.ok(a.valido,b+":"+a.erros);assert.equal(a.contagem.agua,0);}}
});
test("v2 rejeita composição plana, identidade trocada, apoio e excesso de complexidade; v1 preservado",()=>{
 const c=criarCampoPartidaWilddraw(19,false,"geada"),outro=criarCampoPartidaWilddraw(19,false,"jardim");
 const plano={...c,altura:()=>.2,solo:(x:number,y:number,r?:number)=>c.solo(x,y,r)===undefined?undefined:.2};assert.ok(auditarCampoWilddraw(plano).valido);assert.ok(auditarComposicaoCampoWilddraw(plano,"geada").erros.includes("relevo"));
 const errado={...c,perfil:outro.perfil};assert.ok(auditarComposicaoCampoWilddraw(errado,"geada").erros.includes("identidade"));
 const liso={...c,classe:()=>"terra" as const};assert.ok(auditarComposicaoCampoWilddraw(liso,"geada").erros.includes("composicao"));
 const mosaico={...c,classe:(x:number,y:number)=>((Math.floor(x*2)+Math.floor(y*2))%2?"terra":"trilha") as "terra"|"trilha"};assert.ok(auditarComposicaoCampoWilddraw(mosaico,"geada").erros.includes("orcamento"));
 const agua=Array.from({length:56*36},(_,i)=>({x:(i%56+.5)*.5,y:(Math.floor(i/56)+.5)*.5,r:.2,i})).find(p=>c.classe(p.x,p.y)==="agua")!;assert.ok(agua);assert.ok(auditarComposicaoCampoWilddraw({...c,obstaculos:[...c.obstaculos,agua]},"geada").erros.includes("apoio"));
 const r=selecionarCampoValidadoWilddraw(19,n=>n===19?plano:c,2,"geada");assert.deepEqual(r.rejeitados,[19]);assert.equal(r.campo.semente,19);assert.ok(r.composicao?.valido);
 const antigo=selecionarCampoValidadoWilddraw(19,n=>n===19?plano:c);assert.deepEqual(antigo.rejeitados,[]);assert.equal(antigo.campo.altura(1,1),.2);
 assert.throws(()=>selecionarCampoValidadoWilddraw(19,()=>plano,2,"geada"),/arena válida/);
});
