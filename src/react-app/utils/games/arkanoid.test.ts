import { quadroArk, aplicarQuadroArk, visaoArk } from "./visaoArk.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { ARK_DURACAO, criarEstadoArk, passoArk } from "./arkanoid.ts";

test("inicia até oito pistas com vidas e formação de blocos",()=>{const e=criarEstadoArk({jogadores:8,modo:"duelo"});assert.equal(e.jogadores.length,8);assert.equal(e.jogadores[0].vidas,3);assert.ok(e.jogadores[0].blocos.length>30);});
test("ação lança bola e a barra move dentro dos limites",()=>{const e=passoArk(criarEstadoArk({jogadores:1,modo:"duelo"}),[{x:1,acao:true}]);assert.equal(e.jogadores[0].bolas[0].presa,false);assert.ok(e.jogadores[0].paddle<.6);});
test("o limite rápido é de 120 segundos e desempata pela pontuação",()=>{let e=criarEstadoArk({jogadores:2,modo:"duelo"});e.restante=1;e.jogadores[1].pontos=50;e=passoArk(e,[]);assert.equal(e.terminou,true);assert.equal(e.vencedor,1);assert.equal(ARK_DURACAO,7200);});
test("o estado final não muda depois da partida",()=>{const e=criarEstadoArk({jogadores:1,modo:"muralha"});e.terminou=true;const n=passoArk(e,[]);assert.equal(n.passo,e.passo);});

test("bot prevê retorno com rebote e reage sem seguir cada frame", async () => {
 const { preverRetornoArk, entradaNpcArk, memoriaArkNpc } = await import("./arkanoid.ts");
 const e = criarEstadoArk({ jogadores: 2, modo: "duelo" });
 const p = e.jogadores[1], m = memoriaArkNpc();
 p.bolas[0] = { x: .90, y: .45, vx: .009, vy: .008, presa: false, perfurante: false };
 const retorno = preverRetornoArk(p.bolas[0]);
 assert.ok(retorno > .5 && retorno < .75);
 const antes = entradaNpcArk(p, 0, "medio", m);
 const alvoAntes = m.alvo;
 p.bolas[0].vx = -.009;
 assert.deepEqual(entradaNpcArk(p, 1, "medio", m), antes);
 entradaNpcArk(p, m.proxima, "medio", m);
 assert.notEqual(m.alvo, alvoAntes);
});

test("Arka-Nord: celular recebe somente sua pista e preserva a vaga original",()=>{
  const e=criarEstadoArk({jogadores:8,modo:"duelo"});
  e.jogadores[3].paddle=.6821;e.jogadores[3].blocos[1].hp=0;e.jogadores[0].pontos=9798;
  const pacote=quadroArk(e,3);
  assert.ok(JSON.stringify(pacote).length<600);
  assert.ok(!JSON.stringify(pacote).includes("9798"));
  const espelho=criarEstadoArk({jogadores:8,modo:"duelo"});
  assert.equal(aplicarQuadroArk(espelho,2,pacote),null);
  const atualizado=aplicarQuadroArk(espelho,3,pacote)!;
  assert.equal(visaoArk(atualizado,3).jogadores.length,1);
  assert.equal(visaoArk(atualizado,3).jogadores[0].id,3);
  assert.equal(visaoArk(atualizado,3).jogadores[0].paddle,.6821);
  assert.equal(visaoArk(atualizado,3).jogadores[0].blocos[1].hp,0);
  assert.equal(visaoArk(e,-1).jogadores.length,8);
});
