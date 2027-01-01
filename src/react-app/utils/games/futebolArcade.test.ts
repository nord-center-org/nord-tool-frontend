import test from "node:test";import assert from "node:assert/strict";import {FUT_TEMPO,criarEstadoFut,passoFut,pensarBotFut} from "./futebolArcade.ts";
test("cria dois times em campo responsivo",()=>{const e=criarEstadoFut({jogadores:4,modo:"partida",campo:"society"});assert.equal(e.jogadores.length,4);assert.equal(e.jogadores[0].time,0);assert.equal(e.jogadores[1].time,1);});
test("jogador se aproxima da bola e a recolhe",()=>{let e=criarEstadoFut({jogadores:2,modo:"partida",campo:"gramado"});e.jogadores[0].x=.49;e.jogadores[0].y=.5;e=passoFut(e,[{x:0,y:0,chute:false,carrinho:false}]);assert.equal(e.bola.dono,0);});
test("após 120 segundos, empate na Copa ativa gol de ouro",()=>{let e=criarEstadoFut({jogadores:2,modo:"copa",campo:"praia"});e.restante=1;e=passoFut(e,[]);assert.equal(e.golDeOuro,true);assert.equal(e.terminou,false);assert.equal(FUT_TEMPO,7200);});
test("o gol de ouro encerra ao marcar",()=>{let e=criarEstadoFut({jogadores:2,modo:"copa",campo:"gramado"});e.golDeOuro=true;e.goleiros=[.1,.1];e.bola={x:.99,y:.5,vx:.02,vy:0,dono:null};e=passoFut(e,[]);assert.equal(e.terminou,true);assert.equal(e.gols[0],1);});

test("coop coloca as vagas humanas no mesmo time contra bots",()=>{const e=criarEstadoFut({jogadores:2,modo:"coop",campo:"society"});assert.equal(e.jogadores.length,4);assert.deepEqual(e.jogadores.map(p=>p.time),[0,0,1,1]);assert.ok(e.jogadores.slice(2).every(p=>p.bot!==null));});


test("bot mais próximo pressiona e o companheiro abre opção no lado oposto", () => {
  const e=criarEstadoFut({jogadores:4,modo:"partida",campo:"praia",bots:["medio",null,"medio",null]});
  Object.assign(e.bola,{ x:.5,y:.5,dono:1 });
  Object.assign(e.jogadores[0],{ x:.53,y:.5 }); Object.assign(e.jogadores[2],{ x:.25,y:.73 });
  const perto=e.jogadores[0], longe=e.jogadores[2];
  assert.ok(pensarBotFut(e,perto).x<0);
  assert.ok(pensarBotFut(e,longe).y<0);
  const tentativas=Array.from({length:96},(_,passo)=>pensarBotFut({...e,passo},perto).carrinho);
  assert.ok(tentativas.some(Boolean) && tentativas.filter(Boolean).length<=8);
  assert.ok(tentativas.every((a,i)=>!a || !tentativas[i+1]));
});

test("CPU fácil e difícil mantêm velocidades distintas; nenhuma mudança na entrada humana",()=>{
  const e=criarEstadoFut({jogadores:2,modo:"partida",campo:"gramado",bots:["facil",null]});
  const p=e.jogadores[0];
  const q=pensarBotFut(e,p), d=pensarBotFut(e,{ ...p,bot:"dificil" });
  assert.ok(Math.hypot(q.x,q.y)<Math.hypot(d.x,d.y));
  const ins=[{x:0,y:0,chute:false,carrinho:false},{x:1,y:0,chute:false,carrinho:false}];
  const n=passoFut(e,ins);
  assert.ok(n.jogadores[1].x>e.jogadores[1].x);
  assert.deepEqual(passoFut(e,ins),n);
});

test("goleiro defensor bloqueia nos dois lados, com rebote dentro do campo",()=>{
 for(const lado of [0,1] as const){
  const e=criarEstadoFut({jogadores:2,modo:"copa",campo:"gramado"});e.golDeOuro=true;
  e.goleiros=lado===0?[.48,.62]:[.62,.48];
  e.bola={x:lado===0?.011:.989,y:.48,vx:lado===0?-.015:.015,vy:0,dono:null};
  const n=passoFut(e,[]);assert.deepEqual(n.gols,[0,0]);assert.equal(n.terminou,false);
  assert.ok(n.bola.x>=.015&&n.bola.x<=.985);assert.ok(lado===0?n.bola.vx>0:n.bola.vx<0);
  assert.deepEqual(passoFut(n,[]).gols,[0,0]);
  e.goleiros=lado===0?[.62,.48]:[.48,.62];const gol=passoFut(e,[]);
  assert.equal(gol.gols[1-lado],1);assert.ok(gol.terminou);assert.deepEqual(passoFut(gol,[]),gol);
 }
});
test("bola que retorna do limite não marca gol",()=>{
 const e=criarEstadoFut({jogadores:2,modo:"partida",campo:"society"});e.goleiros=[.62,.62];e.bola={x:.005,y:.48,vx:.002,vy:0,dono:null};assert.deepEqual(passoFut(e,[]).gols,[0,0]);
});
test("spawn único em todas as modalidades e eixos não finitos neutros",()=>{
 for(const modo of ["partida","copa","coop"] as const)for(let jogadores=1;jogadores<=8;jogadores++){
  const e=criarEstadoFut({jogadores,modo,campo:"gramado"});assert.equal(new Set(e.jogadores.map(p=>[p.x,p.y].join("/"))).size,e.jogadores.length);
  const n=passoFut(e,[{x:NaN,y:Infinity,chute:false,carrinho:false}]);assert.equal(n.jogadores[0].x,e.jogadores[0].x);assert.equal(n.jogadores[0].y,e.jogadores[0].y);
 }
});
