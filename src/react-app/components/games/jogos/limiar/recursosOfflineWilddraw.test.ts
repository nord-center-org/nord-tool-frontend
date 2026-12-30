import test from "node:test";
import assert from "node:assert/strict";
import {criarCacheArteOfflineWilddraw,arquivosBiomasOfflineWilddraw} from "./recursosOfflineWilddraw.ts";
test("arte dos 20 biomas permanece disponível sem rede, sem refetch ou dados privados",async()=>{
 let rede=true,calls=0;const c=criarCacheArteOfflineWilddraw(async(path,init)=>{assert.match(String(path),/^\/games-player\/wilddraw\/[a-z-]+\.(glb|webp|svg)$/);assert.equal(init?.credentials,"omit");calls++;if(!rede)throw Error("offline");return new Response(new Uint8Array([1,2,3]));});
 for(const a of arquivosBiomasOfflineWilddraw)await Promise.all([c.carregar(`${a}.glb`),c.carregar(`${a}.glb`)]);
 const abertura=await c.imagem("abertura-paisagem.svg");assert.ok(abertura.startsWith("blob:"));
 rede=false;assert.equal(await c.imagem("abertura-paisagem.svg"),abertura);for(const a of arquivosBiomasOfflineWilddraw)assert.equal((await c.carregar(`${a}.glb`)).byteLength,3);
 assert.equal(calls,21);assert.equal(c.total(),63);await assert.rejects(c.carregar("../api/contas"));assert.equal(calls,21);
});
test("falha transitória não invalida o cache depois do retorno da rede",async()=>{
 let rede=false;const c=criarCacheArteOfflineWilddraw(async()=>{if(!rede)throw Error("offline");return new Response(new Uint8Array([7]));});
 await assert.rejects(c.carregar("jardim-ruinas.glb"));rede=true;assert.equal(new Uint8Array(await c.carregar("jardim-ruinas.glb"))[0],7);
});