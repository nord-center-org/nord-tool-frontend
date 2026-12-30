import test from "node:test";
import assert from "node:assert/strict";
import {capturarMetadadosPortateisWilddraw,projetarChavesMetadadosWilddraw} from "./metadadosPortateisWilddraw.ts";
import {conciliarMetadadosWilddraw,resolverMetadadosWilddraw} from "./conciliarMetadadosWilddraw.ts";
const vazio=()=>capturarMetadadosPortateisWilddraw(7,{getItem:()=>null});
test("combina duas edições disjuntas e descobertas em ordem validada",async()=>{
 const base=await vazio(),a=structuredClone(base),b=structuredClone(base);a.preferencias.camera.zoom=1.24;b.preferencias.som.volumeEfeitos=20;
 a.descobertas.biomas=["eclipse"];b.descobertas.biomas=["jardim"];const c=conciliarMetadadosWilddraw(base,a,b);assert.ok(c);assert.equal(c.preferencias.camera.zoom,1.24);assert.equal(c.preferencias.som.volumeEfeitos,20);assert.deepEqual(c.descobertas.biomas,["jardim","eclipse"]);await projetarChavesMetadadosWilddraw(7,c);
});
test("conflito da mesma preferência não sobrescreve; escolha une a coleção",async()=>{
 const base=await vazio(),a=structuredClone(base),b=structuredClone(base);a.preferencias.camera.zoom=1.12;b.preferencias.camera.zoom=1.24;a.descobertas.biomas=["jardim"];b.descobertas.biomas=["geada"];
 assert.equal(conciliarMetadadosWilddraw(base,a,b),null);assert.equal(conciliarMetadadosWilddraw(null,a,b),null);const c=resolverMetadadosWilddraw(a,b,"local");assert.ok(c);assert.equal(c.preferencias.camera.zoom,1.12);assert.deepEqual(c.descobertas.biomas,["jardim","geada"]);
});