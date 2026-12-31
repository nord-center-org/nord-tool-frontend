import test from "node:test";import assert from "node:assert/strict";import{readFileSync}from "node:fs";import{createHash}from "node:crypto";import{validarGlbNord,escolherModelo,type RefModelo}from "./modelos/glbNord.ts";
function bin(nome:string){const b=readFileSync(new URL(`./modelos/${nome}.glb`,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer;}
const manifest=JSON.parse(readFileSync(new URL("./modelos/arco-manifesto.json",import.meta.url),"utf8")) as (RefModelo&{nome:string})[];
test("tres modelos originais meshopt possuem hashes e pesos declarados",()=>{
 for(const m of manifest){const b=bin(m.nome),v=validarGlbNord(b);assert.equal(v.bytes,m.bytes);assert.equal(createHash("sha256").update(new Uint8Array(b)).digest("hex"),m.sha256);assert.ok(v.decoded>=m.decoded);}
 assert.ok(manifest[0].tri>manifest[1].tri&&manifest[1].tri>manifest[2].tri);assert.ok(manifest[0].bytes>manifest[1].bytes&&manifest[1].bytes>manifest[2].bytes);const refs=[{...manifest[0],url:manifest[0].nome},{...manifest[1],url:manifest[1].nome},{...manifest[2],url:manifest[2].nome}] satisfies [RefModelo,RefModelo,RefModelo];assert.equal(escolherModelo(0,refs),refs[2]);assert.equal(escolherModelo(1,refs),refs[1]);assert.equal(escolherModelo(3,refs),refs[0]);
});
test("recusa cabecalho adulterado, buffer truncado e descompressao acima do limite",()=>{
 const b=bin("arco-baixa");assert.throws(()=>validarGlbNord(b.slice(0,90)));assert.throws(()=>validarGlbNord(b,1000),RangeError);const v=new DataView(b);v.setUint32(0,0,true);assert.throws(()=>validarGlbNord(b));
});