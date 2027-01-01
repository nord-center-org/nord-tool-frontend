import test from "node:test";import assert from "node:assert/strict";import {FIGHT_TEMPO,criarEstadoFight,passoFight,pensarBotFight} from "./arenaFighter.ts";
test("arena cria lutadores com elementos, energia, vidas e tempo Copa",()=>{const e=criarEstadoFight({jogadores:4,modo:"copa",arena:"vulcao",seed:42});assert.equal(e.jogadores.length,4);assert.equal(e.jogadores[0].elemento,"brasa");assert.equal(e.jogadores[1].elemento,"folha");assert.equal(FIGHT_TEMPO,5940);});
test("ataque próximo causa dano e carrega energia",()=>{const e=criarEstadoFight({jogadores:2,modo:"versus",arena:"glaciar",seed:1});e.jogadores[0].x=0;e.jogadores[1].x=.1;e.jogadores[1].z=e.jogadores[0].z;const n=passoFight(e,[{x:0,z:0,jump:false,attack:true,special:false}, {x:0,z:0,jump:false,attack:false,special:false}]);assert.ok(n.jogadores[1].dano>0);assert.ok(n.jogadores[0].energia>0);});
test("100 de energia transforma com invulnerabilidade",()=>{const e=criarEstadoFight({jogadores:1,modo:"copa",arena:"industria",seed:1});e.jogadores[0].energia=100;const n=passoFight(e,[{x:0,z:0,jump:false,attack:false,special:true}]);assert.ok(n.jogadores[0].transformAte>0);assert.equal(n.jogadores[0].energia,0);});
test("o limite da Copa é 99 segundos e encerra a partida",()=>{const e=criarEstadoFight({jogadores:2,modo:"copa",arena:"vulcao",seed:1});e.restante=1;const n=passoFight(e,[]);assert.equal(n.terminou,true);});


test("bots da arena deixam de pular no primeiro frame e têm pausas reais entre ataques", () => {
  const e=criarEstadoFight({jogadores:2,modo:"versus",arena:"vulcao",seed:42,bots:["medio",null]});
  const p=e.jogadores[0], t=e.jogadores[1];
  assert.equal(pensarBotFight({...e,passo:1},p).jump,false);
  t.x=p.x-.11; t.z=p.z;
  const a=Array.from({length:160},(_,i)=>pensarBotFight({...e,passo:i},p));
  assert.ok(a.some(q=>q.attack));
  assert.ok(a.filter(q=>q.attack).length<20);
  assert.ok(a.every((q,i)=>!q.attack || !a[i+1]?.attack));
  p.ataqueAte=200;
  assert.ok(Array.from({length:100},(_,passo)=>pensarBotFight({...e,passo},p)).every(q=>!q.attack));
});

test("arena: ação humana é preservada e o CPU é reproduzível", () => {
  const e=criarEstadoFight({jogadores:2,modo:"versus",arena:"industria",seed:42,bots:["facil",null]});
  const ins=[{x:0,z:0,jump:false,attack:false,special:false},{x:-1,z:0,jump:true,attack:false,special:false}];
  const n=passoFight(e,ins);
  assert.ok(n.jogadores[1].x<e.jogadores[1].x && n.jogadores[1].y>0);
  assert.deepEqual(n,passoFight(e,ins));
});

test("8 posições únicas, eixos inválidos neutralizados e finitos preservados",()=>{
 const e=criarEstadoFight({jogadores:8,modo:"versus",arena:"vulcao",seed:1});
 assert.equal(new Set(e.jogadores.map(p=>[p.x,p.z].join("/"))).size,8);
 const n=passoFight(e,[{x:NaN,z:Infinity,jump:false,attack:false,special:false}]);assert.equal(n.jogadores[0].x,e.jogadores[0].x);assert.equal(n.jogadores[0].z,e.jogadores[0].z);
 const m=passoFight(e,[{x:1,z:Infinity,jump:false,attack:false,special:false}]);assert.ok(m.jogadores[0].x>e.jogadores[0].x);assert.equal(m.jogadores[0].z,e.jogadores[0].z);
});
test("ring-out, respawn 90 ticks e proteção absoluta 120; forma protege 30",()=>{
 const criar=()=>criarEstadoFight({jogadores:2,modo:"versus",arena:"vulcao",seed:1});
 let e=criar();Object.assign(e.jogadores[0],{x:1.1,vx:.003,vz:.002,vy:-.05});e=passoFight(e,[]);assert.equal(e.jogadores[0].stocks,2);assert.equal(e.jogadores[0].respawn,90);
 for(let i=0;i<91;i++)e=passoFight(e,[]);const p=e.jogadores[0];assert.equal(p.fora,false);assert.deepEqual([p.vx,p.vz,p.vy],[0,0,0]);let t=0;while(e.jogadores[0].invulneravel>e.passo){t++;e=passoFight(e,[]);}assert.equal(t,120);
 e=criar();e.jogadores[0].energia=100;e=passoFight(e,[{x:0,z:0,jump:false,attack:false,special:true}]);t=0;while(e.jogadores[0].invulneravel>e.passo){t++;e=passoFight(e,[]);}assert.equal(t,30);assert.equal(e.jogadores[0].transformAte,330);
});
test("projétil atinge uma vez na altura do alvo e permite esquivar no salto",()=>{
 const criar=()=>{const e=criarEstadoFight({jogadores:2,modo:"versus",arena:"vulcao",seed:1});Object.assign(e.jogadores[1],{x:0,z:0});e.projeteis=[{dono:0,x:-.014,z:0,y:.1,vx:.014,vz:0,vida:90,dano:14}];return e;};
 const e=criar();e.jogadores[1].y=.48;let n=passoFight(e,[]);assert.equal(n.jogadores[1].hp,100);assert.equal(n.projeteis.length,1);
 n=passoFight(criar(),[]);assert.equal(n.jogadores[1].hp,86);assert.equal(n.projeteis.length,0);assert.equal(passoFight(n,[]).jogadores[1].hp,86);
});
