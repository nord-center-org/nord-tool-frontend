import test from "node:test";
import assert from "node:assert/strict";
import {selecionarSaqueVfxWilddraw,type SaqueVfxWilddraw} from "./filaVfxSaqueWilddraw.ts";
const item=(id:number,x:number):SaqueVfxWilddraw=>({id,x,y:0,z:.2,cor:"#59aafa"});
test("saque usa orcamento, proximidade e preserva handles vivos sem piscar",()=>{
 const itens=[item(1,9),item(2,2),item(3,4),item(4,1)],j=[{x:0,y:0}];
 assert.deepEqual(selecionarSaqueVfxWilddraw(itens,j,new Set(),0),[]);
 assert.deepEqual(selecionarSaqueVfxWilddraw(itens,j,new Set(),1).map(s=>s.id),[4]);
 assert.deepEqual(selecionarSaqueVfxWilddraw(itens,j,new Set([1]),2).map(s=>s.id),[1,4]);
 assert.deepEqual(selecionarSaqueVfxWilddraw(itens.slice(1),j,new Set([1]),2).map(s=>s.id),[4,2]);
});
test("saque rejeita identidade duplicada, coordenadas/cores invalidas e limita cota",()=>{
 const itens=[item(1,1),item(1,0),item(2,2),{...item(3,1),cor:"blue"},{...item(4,1),z:NaN},{...item(-1,1)}];
 assert.deepEqual(selecionarSaqueVfxWilddraw(itens,[],new Set(),99).map(s=>s.id),[1,2]);
 assert.equal(itens[0].x,1);
});
