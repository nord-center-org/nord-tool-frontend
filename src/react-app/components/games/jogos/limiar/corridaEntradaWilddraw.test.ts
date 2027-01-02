import {test} from "node:test";
import assert from "node:assert/strict";
import {amostrarCorridaEntradaWilddraw,criarCorridaEntradaWilddraw} from "./corridaEntradaWilddraw.ts";
test("corrida tem contato alternado, voo curto, flexão da ponta e subida do calcanhar",()=>{
 const amostras=Array.from({length:240},(_,i)=>amostrarCorridaEntradaWilddraw(i/240));
 const voo=amostras.filter(x=>!x.pes[0].contato&&!x.pes[1].contato).length/amostras.length;
 assert.ok(voo>.08&&voo<.14,voo.toString());
 assert.ok(amostras.every(x=>!(x.pes[0].contato&&x.pes[1].contato)));
 assert.ok(amostras.some(x=>x.pes[0].rolagem>.78));
 assert.ok(amostras.some(x=>x.pes[0].rolagem<-.30));
 assert.ok(amostras.some(x=>x.pes[0].elevacao>.23));
 assert.ok(amostras.every(x=>x.pes.every(p=>!p.contato||p.elevacao===0)));
 assert.ok(Math.max(...amostras.map(x=>x.altura))-Math.min(...amostras.map(x=>x.altura))>.06);
});
test("fase inicial já corre, mesma cadência em 30, 60 e 120 fps",()=>{
 const executar=(fps:number)=>{const c=criarCorridaEntradaWilddraw();let a=c.atualizar(0);assert.equal(a.intensidade,1);for(let i=0;i<fps*4;i++)a=c.atualizar(1/fps);return a;};
 const a=executar(30),b=executar(60),c=executar(120);
 assert.ok(Math.abs(a.fase-b.fase)<1e-9&&Math.abs(a.fase-c.fase)<1e-9);
 assert.ok(Math.abs(a.pes[1].elevacao-c.pes[1].elevacao)<1e-9);
});
test("ciclo não salta na fronteira de apoio ou no reinício",()=>{
 for(const fim of [.445,1]){const a=amostrarCorridaEntradaWilddraw(fim-1e-6).pes[0],b=amostrarCorridaEntradaWilddraw(fim+1e-6).pes[0];assert.ok(Math.abs(a.dx-b.dx)<.00001);assert.ok(Math.abs(a.elevacao-b.elevacao)<.00001);assert.ok(Math.abs(a.rolagem-b.rolagem)<.00001);}
});
