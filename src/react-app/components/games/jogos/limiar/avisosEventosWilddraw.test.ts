import test from "node:test";
import assert from "node:assert/strict";
import {atualizarAvisosEventosWilddraw,configurarAvisosEventosWilddraw,dispensarAvisosEventosWilddraw,lerAvisosEventosWilddraw} from "./avisosEventosWilddraw.ts";
function storage(){const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};}
const jan={edicao:"mensal-2027-01",nome:"Vigília de Janeiro"},fev={edicao:"mensal-2027-02",nome:"Vigília de Fevereiro"},festa={edicao:"sazonal-2027-02",nome:"Festival"};
test("avisos de eventos começam desligados e não reproduzem a edição vigente ao ativar",()=>{
 const s=storage();assert.equal(atualizarAvisosEventosWilddraw(1,[jan],s).pendentes.length,0);
 assert.ok(configurarAvisosEventosWilddraw(1,true,[jan],s));
 assert.equal(atualizarAvisosEventosWilddraw(1,[jan],s).pendentes.length,0);
 const a=atualizarAvisosEventosWilddraw(1,[fev,festa],s);assert.deepEqual(a.pendentes,[fev,festa]);
 assert.deepEqual(atualizarAvisosEventosWilddraw(1,[fev,festa],s).pendentes,[fev,festa]);
 assert.equal(lerAvisosEventosWilddraw(2,s).pendentes.length,0);
});
test("dispensar, expirar, voltar a uma edição anterior e desativar não recriam avisos",()=>{
 const s=storage();configurarAvisosEventosWilddraw(1,true,[jan],s);
 atualizarAvisosEventosWilddraw(1,[fev,festa],s);
 assert.deepEqual(atualizarAvisosEventosWilddraw(1,[fev],s).pendentes,[fev]);
 assert.ok(dispensarAvisosEventosWilddraw(1,s));assert.equal(atualizarAvisosEventosWilddraw(1,[fev,festa],s).pendentes.length,0);
 assert.ok(configurarAvisosEventosWilddraw(1,false,[fev],s));assert.equal(atualizarAvisosEventosWilddraw(1,[jan],s).pendentes.length,0);
 assert.ok(configurarAvisosEventosWilddraw(1,true,[fev],s));assert.equal(atualizarAvisosEventosWilddraw(1,[fev],s).pendentes.length,0);
});
