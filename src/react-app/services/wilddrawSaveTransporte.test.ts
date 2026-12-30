import test from "node:test";
import assert from "node:assert/strict";
import {criarTransporteSaveWilddraw,ErroTransporteSaveWilddraw} from "./wilddrawSaveTransporte.ts";
const token="token-ficticio",lease="00000000-0000-4000-8000-000000000001",id="00000000-0000-4000-8000-000000000002";
const visao={revisao:1,schema:1,snapshot:{preferencias:{}},atualizado:"2026-12-28T12:00:00Z",ocupada:true};
const resposta=(status:number,body:unknown)=>new Response(JSON.stringify({nrStatus:status,body}),{status});
const ativa={situacao:"ativa",idLease:lease,epoch:1,expiraEm:"2026-12-28T12:01:30Z",atual:visao};
const ocupada={situacao:"ocupada",idLease:null,epoch:null,expiraEm:null,atual:visao};
test("save vinculado à conta, bearer e allowlist sem id de usuário",async()=>{
 const chamadas:{url:string;init?:RequestInit}[]=[];
 const f:typeof fetch=async(url,init)=>{chamadas.push({url:String(url),init});return chamadas.length===1?resposta(200,ativa):resposta(200,{situacao:"salvo",revisaoAplicada:1,idempotente:false,leaseVigente:true,atual:visao});};
 const t=criarTransporteSaveWilddraw({base:"/api/v1/nord-tool",conta:7,credencial:()=>({conta:7,token}),fetcher:f});
 const a=await t.assumir(id,0,false);assert.equal(a.situacao,"ativa");assert.equal(a.idLease,lease);
 const v={idOperacao:id,revisaoBase:0,schema:1,idLease:lease,epoch:1,snapshot:visao.snapshot,usuario:8};
 assert.equal((await t.salvar(v)).situacao,"salvo");
 assert.equal(chamadas[0].url,"/api/v1/nord-tool/games/wilddraw-save/lease/assumir");
 assert.equal(new Headers(chamadas[0].init?.headers).get("Authorization"),"Bearer "+token);
 assert.equal(chamadas[0].init?.cache,"no-store");assert.equal(chamadas[0].init?.redirect,"error");
 assert.equal(chamadas[1].url,"/api/v1/nord-tool/games/wilddraw-save");assert.equal(chamadas[1].init?.method,"PUT");
 assert.deepEqual(Object.keys(JSON.parse(String(chamadas[1].init?.body))).sort(),["epoch","idLease","idOperacao","revisaoBase","schema","snapshot"]);
});
test("409 preserva save atual, não aceita autorização contraditória",async()=>{
 let r=resposta(409,ocupada);
 const t=criarTransporteSaveWilddraw({base:"",conta:7,credencial:()=>({conta:7,token}),fetcher:async()=>r});
 const a=await t.assumir(id,0,false);assert.equal(a.situacao,"ocupada");assert.equal(a.idLease,null);assert.equal(a.atual.revisao,1);
 for(const x of [resposta(409,ativa),resposta(200,ocupada),resposta(409,{...ocupada,idLease:lease}),resposta(409,null)]){
  r=x;await assert.rejects(t.assumir(id,0,false),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="resposta");
 }
});
test("resposta atrasada nunca chega a outra conta ou encerra sua sessão",async()=>{
 let conta=7,expirou=0,liberar:(r:Response)=>void=()=>{};
 const t=criarTransporteSaveWilddraw({base:"",conta:7,credencial:()=>({conta,token}),fetcher:()=>new Promise(r=>{liberar=r;}),aoExpirar:()=>expirou++});
 const p=t.ler();conta=8;liberar(resposta(401,null));
 await assert.rejects(p,(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="sessao");assert.equal(expirou,0);
 await assert.rejects(t.ler(),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="sessao");
});
test("API desativada ou resposta adulterada nunca vira save vazio",async()=>{
 let r=resposta(404,null);
 const t=criarTransporteSaveWilddraw({base:"",conta:7,credencial:()=>({conta:7,token}),fetcher:async()=>r});
 await assert.rejects(t.ler(),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="indisponivel");
 for(const x of [resposta(200,{...visao,revisao:0}),resposta(200,{...visao,revisao:Number.MAX_SAFE_INTEGER+1}),resposta(200,{...visao,atualizado:null}),resposta(200,{...visao,snapshot:null})]){
  r=x;await assert.rejects(t.ler(),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="resposta");
 }
});

test("liberação só confirma lease inativa e nunca vaza token no corpo da resposta",async()=>{
 let r=resposta(200,{situacao:"liberada",idLease:null,epoch:null,expiraEm:null,atual:{...visao,ocupada:false}}),chamada="";
 const t=criarTransporteSaveWilddraw({base:"",conta:7,credencial:()=>({conta:7,token}),fetcher:async(u,i)=>{chamada=String(u);assert.deepEqual(JSON.parse(String(i?.body)),{idLease:lease,epoch:1});return r;}});
 assert.equal((await t.liberar(lease,1)).situacao,"liberada");assert.ok(chamada.endsWith("/lease/liberar"));
 r=resposta(409,{situacao:"lease_perdido",idLease:null,epoch:null,expiraEm:null,atual:visao});assert.equal((await t.liberar(lease,1)).situacao,"lease_perdido");
 r=resposta(200,{situacao:"liberada",idLease:null,epoch:null,expiraEm:null,atual:visao});
 await assert.rejects(t.liberar(lease,1),(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&e.motivo==="resposta");
});
