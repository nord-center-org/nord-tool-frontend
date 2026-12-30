import test from "node:test";
import assert from "node:assert/strict";
import {atualizarAvisosDiarioWilddraw,configurarAvisoDiarioWilddraw,dispensarAvisosDiarioWilddraw,lerAvisosDiarioWilddraw,totalAvisosDiarioWilddraw} from "./avisosDiarioWilddraw.ts";
import {lerDiarioMissoesWilddraw,atualizarDiarioMissoesWilddraw} from "./missoesWilddraw.ts";
import {salvarCapituloWilddraw} from "./campanhaWilddraw.ts";
const id=444,d=new Date("2026-12-23T12:00:00Z");
const loja=()=>{const dados=new Map<string,string>();let cont=0;return {getItem:(k:string)=>dados.get(k)??null,setItem(k:string,v:string){dados.set(k,v);cont++;},get writes(){return cont}};};
test("Avisos desligados por padrão, opt-in não avisa o histórico, novos fatos agregados sem repetir",()=>{
 const s=loja();salvarCapituloWilddraw(s,String(id),{raiz:81,capitulo:5,bioma:"jardim"});const antes=atualizarDiarioMissoesWilddraw(id,d,s);
 const w=s.writes;assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,antes,s)),0);assert.equal(s.writes,w);
 assert.ok(configurarAvisoDiarioWilddraw(id,"progresso",true,antes,s));assert.ok(configurarAvisoDiarioWilddraw(id,"conquistas",true,antes,s));assert.equal(totalAvisosDiarioWilddraw(lerAvisosDiarioWilddraw(id,antes,s)),0);
 salvarCapituloWilddraw(s,String(id),{raiz:81,capitulo:6,bioma:"geada"});const depois=atualizarDiarioMissoesWilddraw(id,d,s);
 const a=atualizarAvisosDiarioWilddraw(id,depois,s);assert.equal(a.pendentes.progresso,1);assert.equal(a.pendentes.conquistas,1);assert.equal(a.pendentes.contratos,0);
 const escritas=s.writes;assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,depois,s)),2);assert.equal(s.writes,escritas);
 atualizarAvisosDiarioWilddraw(id,antes,s);assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,depois,s)),2);
 assert.ok(dispensarAvisosDiarioWilddraw(id,depois,s));assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,depois,s)),0);
 assert.equal(totalAvisosDiarioWilddraw(lerAvisosDiarioWilddraw(id+1,lerDiarioMissoesWilddraw(id+1,d,s),s)),0);
 assert.ok(configurarAvisoDiarioWilddraw(id,"conquistas",false,depois,s));assert.equal(lerAvisosDiarioWilddraw(id,depois,s).habilitados.conquistas,false);
});
test("Avisos de contratos isolados, renovação de período não notifica; visitante/erro não gravam",()=>{
 const s=loja(),a=lerDiarioMissoesWilddraw(id,d,s);assert.ok(configurarAvisoDiarioWilddraw(id,"contratos",true,a,s));
 const concluido={...a,contratos:a.contratos.map((c,i)=>i===0?{...c,contrato:{versao:1 as const,periodo:c.missao.periodo,id:c.missao.id,base:0,progresso:c.missao.meta,concluido:true}}:c)};
 const b=atualizarAvisosDiarioWilddraw(id,concluido,s);assert.equal(b.pendentes.contratos,1);assert.equal(b.pendentes.progresso,0);
 assert.ok(dispensarAvisosDiarioWilddraw(id,concluido,s));assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,a,s)),0);assert.equal(totalAvisosDiarioWilddraw(atualizarAvisosDiarioWilddraw(id,concluido,s)),0);
 assert.equal(configurarAvisoDiarioWilddraw(undefined,"contratos",true,a,s),false);assert.equal(configurarAvisoDiarioWilddraw(id,"contratos",true,a,{getItem:()=>null,setItem(){throw Error("quota")}}),false);
});
