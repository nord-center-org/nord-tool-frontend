import test from "node:test";
import assert from "node:assert/strict";
import { criarEstadoMicro } from "../../../../utils/games/microCorrida.ts";
import { efeitosDoPassoMicro, IntervalosSomMicro, traseiraMicro } from "./efeitosMicroRegras.ts";
test("efeitos são disparados por mudança real e ticks coalescidos, nunca por pausa/reset",()=>{
 const a=criarEstadoMicro({jogadores:2,pista:"oficina",modo:"copa"});a.passo=7;
 const b=structuredClone(a);b.passo=9;Object.assign(b.carros[0],{impacto:12,impulsionando:true,voltas:1,asfalto:false,acelerando:true,vx:.004});
 assert.deepEqual(efeitosDoPassoMicro(a,b).map(e=>e.tipo),["impacto","turbo","poeira","volta"]);assert.deepEqual(efeitosDoPassoMicro(b,b),[]);
 const c=structuredClone(b);c.passo=13;c.carros[0].impacto=11;assert.deepEqual(efeitosDoPassoMicro(b,c).map(e=>e.tipo),["turbo"]);
 c.passo=99;assert.deepEqual(efeitosDoPassoMicro(b,c),[]);
});
test("marca de pneus segue o eixo e som simultâneo tem intervalo",()=>{
 const c={x:.5,y:.5,angulo:0};assert.deepEqual(traseiraMicro(c,.025,.014),[-.025,.014]);const i=new IntervalosSomMicro();assert.ok(i.permitir("impacto",5,9));assert.equal(i.permitir("impacto",6,9),false);assert.ok(i.permitir("impacto",14,9));i.limpar();assert.ok(i.permitir("impacto",1,9));
});
