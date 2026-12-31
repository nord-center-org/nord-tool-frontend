import test from "node:test";import assert from "node:assert/strict";import {FUT_TPS,FUT_TEMPO,criarEstadoFut,passoFut,pensarBotFut,resultadoFut} from "./futebolArcade.ts";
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

test("Copa encerra o gol de ouro em 60 segundos, sem criar gol fictício", () => {
  for (const x of [.42, .5, .58]) {
    let e = criarEstadoFut({jogadores:2,modo:"copa",campo:"gramado"});
    e.restante = 1;
    e.bola.x = x;
    e = passoFut(e, []);
    assert.equal(e.golDeOuro, true);
    for (let t=0;t<60*FUT_TPS-1;t++) e=passoFut(e,[]);
    assert.equal(e.terminou,false);
    e=passoFut(e,[]);
    assert.equal(e.terminou,true);
    assert.equal(e.vencedor,x===.5?null:x>.5?0:1);
    const resultado=resultadoFut(e,2);
    assert.equal(resultado?.vencedor,e.vencedor);
    assert.equal(resultado?.time,e.vencedor);
    assert.deepEqual(resultado?.vencedores,e.vencedor===null?[]:[e.vencedor]);
    assert.deepEqual(e.gols,[0,0]);
    assert.equal(passoFut(e,[]),e);
  }
});

test("partida comum empatada não recebe prorrogação da Copa", () => {
  const e=criarEstadoFut({jogadores:2,modo:"partida",campo:"society"});
  e.restante=1;
  const fim=passoFut(e,[]);
  assert.equal(fim.terminou,true);
  assert.equal(fim.golDeOuro,false);
  assert.equal(fim.vencedor,null);
});

test("fadiga do goleiro é própria do gol de ouro da Copa", () => {
  const e=criarEstadoFut({jogadores:2,modo:"copa",campo:"gramado"});
  e.golDeOuro=true;
  e.goleiros=[.5,.5];
  e.bola={x:.99,y:.55,vx:.02,vy:0,dono:null};
  const cedo=passoFut(e,[]);
  assert.equal(cedo.terminou,false);
  assert.deepEqual(cedo.gols,[0,0]);
  const tarde=passoFut({...e,ouro:40*FUT_TPS},[]);
  assert.equal(tarde.terminou,true);
  assert.equal(tarde.gols[0],1);
});
