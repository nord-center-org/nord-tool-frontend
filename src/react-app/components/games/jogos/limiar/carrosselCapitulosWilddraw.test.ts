import {test} from "node:test";
import assert from "node:assert/strict";
import {carrosselCapitulosWilddraw} from "./carrosselCapitulosWilddraw.ts";
import type {CapituloWilddraw} from "./campanhaWilddraw.ts";

const c=(capitulo:number,bioma:CapituloWilddraw["bioma"]="jardim",raiz=101)=>({capitulo,bioma,raiz});
test("capítulo inicial não navega para trás ou para futuro ainda não liberado",()=>{
  const atual=c(1), r=carrosselCapitulosWilddraw(atual,[atual,c(2)],null);
  assert.deepEqual(r.exibido,atual);assert.equal(r.anterior,undefined);assert.equal(r.proximo,undefined);
});
test("carrossel percorre histórico nos dois sentidos e conserva semente, bioma e capítulo",()=>{
  const um=c(1),dois=c(2,"geada"),tres=c(3,"eclipse"),lista=[tres,um,dois];
  const inicial=carrosselCapitulosWilddraw(tres,lista,null);
  assert.deepEqual(inicial.exibido,tres);assert.deepEqual(inicial.anterior,dois);assert.equal(inicial.proximo,undefined);
  const meio=carrosselCapitulosWilddraw(tres,lista,2);
  assert.deepEqual(meio.exibido,dois);assert.deepEqual(meio.anterior,um);assert.deepEqual(meio.proximo,tres);
  const primeiro=carrosselCapitulosWilddraw(tres,lista,1);
  assert.equal(primeiro.anterior,undefined);assert.deepEqual(primeiro.proximo,dois);
});
test("histórico incompleto ou de outra campanha não permite capítulo fantasma nem troca o atual",()=>{
  const um=c(1),atual=c(4,"eclipse");
  const r=carrosselCapitulosWilddraw(atual,[um,c(2,"geada",999),c(4,"geada"),c(7)],7);
  assert.deepEqual(r.exibido,atual);assert.deepEqual(r.anterior,um);assert.equal(r.proximo,undefined);
  assert.deepEqual(carrosselCapitulosWilddraw(atual,[um],1).proximo,atual);
});
