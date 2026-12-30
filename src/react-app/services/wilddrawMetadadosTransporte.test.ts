import test from "node:test";
import assert from "node:assert/strict";
import {criarTransporteMetadadosWilddraw,validarVisaoMetadadosWilddraw} from "./wilddrawMetadadosTransporte.ts";
import {capturarMetadadosPortateisWilddraw} from "../components/games/jogos/limiar/metadadosPortateisWilddraw.ts";
const s=()=>capturarMetadadosPortateisWilddraw(7,{getItem:()=>null});
test("transporte não aceita conta no corpo nem resposta após troca de conta",async()=>{
 const snapshot=await s();let cred={conta:7,token:"fixture"};const v={revisao:1,snapshot,atualizado:new Date(0).toISOString()};
 const api=criarTransporteMetadadosWilddraw({base:"http://localhost/api",conta:7,credencial:()=>cred,fetcher:async(url,init)=>{
  assert.equal(url,"http://localhost/api/games/wilddraw-save/metadados");assert.equal(init?.cache,"no-store");assert.equal(init?.redirect,"error");assert.equal(new Headers(init?.headers).get("Authorization"),"Bearer fixture");
  const body=JSON.parse(String(init?.body));assert.deepEqual(Object.keys(body).sort(),["idOperacao","revisaoBase","snapshot"].sort());cred={conta:8,token:"outra"};return new Response(JSON.stringify({nrStatus:200,body:{situacao:"salvo",idempotente:false,atual:v}}));
 }});await assert.rejects(api.salvar({idOperacao:crypto.randomUUID(),revisaoBase:0,snapshot}));
});
test("resposta com saldo, campo extra ou tentativa de restaurar checkpoint falha fechada",async()=>{
 const snapshot=await s(),v={revisao:1,snapshot,atualizado:new Date(0).toISOString()};assert.equal((await validarVisaoMetadadosWilddraw(7,v)).revisao,1);
 for(const ruim of [{...v,snapshot:{...snapshot,moedas:400}},{...v,idLease:"token"},{...v,snapshot:{...snapshot,checkpointLocal:{}}},{...v,revisao:0}])await assert.rejects(validarVisaoMetadadosWilddraw(7,ruim));
});