import test from "node:test";
import assert from "node:assert/strict";
import { criarTycoon,jogarDados,construir,negociar,hipotecar,leiloar,aplicarCarta,rolarDadosTycoon,patrimonio } from "./tycoon.ts";

test("dados inválidos, troca negativa/NaN e operações após fim não alteram estado",()=>{
 const e=criarTycoon(2,"tabuleiro",1);
 assert.equal(jogarDados(e,0,-1,0,true),e);assert.equal(jogarDados(e,0,1,7,true),e);assert.equal(jogarDados(e,0,NaN,1,true),e);
 for(const dinheiroDe of [-100,NaN,Infinity])assert.equal(negociar(e,{de:0,para:1,terrenosDe:[],terrenosPara:[],dinheiroDe,dinheiroPara:0}),e);
 assert.equal(aplicarCarta(e,0,"taxa",NaN),e);
 e.lotes[0].dono=0;e.terminou=true;
 assert.equal(hipotecar(e,0,0),e);assert.equal(construir(e,0,0),e);assert.equal(leiloar(e,1,[300,400]),e);assert.equal(aplicarCarta(e,0,"bonus",100),e);
});
test("aliança compartilha falência e termina por equipe, não jogador; protege o mínimo de dois pares",()=>{
 const e=criarTycoon(2,"alianca",1);assert.equal(e.jogadores.length,4);
 e.jogadores[0].saldo=e.jogadores[1].saldo=1;e.lotes[2].dono=2;
 const r=jogarDados(e,0,1,1,true);
 assert.deepEqual(r.jogadores.slice(0,2).map(p=>p.falido),[true,true]);assert.ok(r.terminou);assert.equal(r.vencedor,2);assert.equal(r.jogadores[0].saldo,r.jogadores[1].saldo);
 assert.equal(patrimonio(r,2),patrimonio(r,3));
 assert.equal(hipotecar(r,0,0),r);
});
test("dados por estado variam, permitem duplas e repetem a trajetória pelo seed",()=>{
 let e=criarTycoon(4,"tabuleiro",93);const seq=[];let duplas=0;const faces=new Set<number>();
 for(let i=0;i<240;i++){const d=rolarDadosTycoon(e);assert.ok([d.d1,d.d2].every(x=>x>=1&&x<=6));if(d.d1===d.d2)duplas++;faces.add(d.d1);faces.add(d.d2);seq.push(d);e={...e,seed:d.seed};}
 assert.equal(faces.size,6);assert.ok(duplas>10);
 e=criarTycoon(4,"tabuleiro",93);for(const d of seq){assert.deepEqual(rolarDadosTycoon(e),d);e={...e,seed:d.seed};}
});
