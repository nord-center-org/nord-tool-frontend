import {test} from "node:test";
import assert from "node:assert/strict";
import {consultarCapacidadesWilddraw,validarCapacidadesWilddraw} from "./wilddrawCapacidades.ts";

const todas={save:true,campanha:true,versoes:true,emitir:true,loja:true,mercadores:true,oficina:true,descarte:true,reforco:true,forjaRegional:true,aprimoramento:true,reliquia:true,competicao:true};

test("capacidade é fechada, imutável e respeita dependências de rotas",()=>{
 const r=validarCapacidadesWilddraw(todas);assert.deepEqual(r,todas);assert.ok(Object.isFrozen(r));
 for(const v of [{...todas,save:false},{...todas,versoes:false},{...todas,mercadores:false},{...todas,competicao:false},{...todas,emitir:1},{...todas,token:"x"},null])assert.equal(validarCapacidadesWilddraw(v),null);
 assert.ok(validarCapacidadesWilddraw({...todas,emitir:false}));
 const desligadas=Object.fromEntries(Object.keys(todas).map(k=>[k,false]));assert.deepEqual(validarCapacidadesWilddraw(desligadas),desligadas);
});

const resposta=()=>new Response(JSON.stringify({nrStatus:200,body:todas}),{status:200});
test("leitura autenticada sem cache, sem corpo e sem aceitar resposta de outra sessão",async()=>{
 let credencial={conta:2,token:"a"};
 let soltar:()=>void=()=>{};
 const atraso=new Promise<void>(r=>{soltar=r;});
 const pedido=consultarCapacidadesWilddraw({base:"http://localhost/api/",conta:2,credencial:()=>credencial,fetcher:async(url,op)=>{
  assert.equal(url,"http://localhost/api/games/wilddraw-capacidades");assert.equal(op?.method,"GET");
  assert.equal(op?.cache,"no-store");assert.equal(op?.redirect,"error");assert.equal(new Headers(op?.headers).get("Authorization"),"Bearer a");assert.equal(op?.body,undefined);
  await atraso;return resposta();
 }});
 credencial={conta:3,token:"b"};soltar();assert.equal(await pedido,null);
 assert.equal(await consultarCapacidadesWilddraw({base:"x",conta:2,credencial:()=>credencial,fetcher:async()=>{throw Error("não deve consultar");}}),null);
 credencial={conta:2,token:"a"};assert.deepEqual(await consultarCapacidadesWilddraw({base:"x",conta:2,credencial:()=>credencial,fetcher:async()=>resposta()}),todas);
});

test("sem rede, 401, 404, resposta malformada e cancelamento falham fechados",async()=>{
 const base={base:"http://localhost",conta:2,credencial:()=>({conta:2,token:"a"})};
 for(const status of [401,404,503])assert.equal(await consultarCapacidadesWilddraw({...base,fetcher:async()=>new Response(null,{status})}),null);
 assert.equal(await consultarCapacidadesWilddraw({...base,fetcher:async()=>{throw Error("offline");}}),null);
 assert.equal(await consultarCapacidadesWilddraw({...base,fetcher:async()=>new Response(JSON.stringify({nrStatus:200,body:{save:true}}))}),null);
 const abort=new AbortController();abort.abort();assert.equal(await consultarCapacidadesWilddraw({...base,signal:abort.signal,fetcher:async()=>resposta()}),null);
});

test("metadados são opcionais para servidor anterior e exigem save",()=>{assert.equal(validarCapacidadesWilddraw({...todas,metadados:true})?.metadados,true);assert.equal(validarCapacidadesWilddraw({...todas,metadados:1}),null);assert.equal(validarCapacidadesWilddraw({...Object.fromEntries(Object.keys(todas).map(k=>[k,false])),metadados:true}),null);});
test("comercio opcional exige campanha; servidor anterior intacto",()=>{assert.equal(validarCapacidadesWilddraw({...todas,comercio:true,metadados:true})?.comercio,true);assert.equal(validarCapacidadesWilddraw({...todas,comercio:true,campanha:false}),null);assert.equal(validarCapacidadesWilddraw({...todas,comercio:1}),null);assert.deepEqual(validarCapacidadesWilddraw(todas),todas);});
