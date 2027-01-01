import test from "node:test";
import assert from "node:assert/strict";
import { MICRO_LARGADA, MICRO_MEIA_PISTA, MICRO_SETOR, MICRO_TEMPO, MICRO_VOLTAS, MICRO_PISTAS, PISTAS_MICRO, classificacaoMicro, criarEstadoMicro, entradaMicro,
  diferencaAngularMicro, desvioPistaMicro, passoMicro, pontoPistaMicro, type PistaMicro, type EstadoMicro } from "./microCorrida.ts";

const pistas: PistaMicro[] = ["oficina", "cafe", "brinquedo"];
const iniciar = (pista: PistaMicro = "oficina") => criarEstadoMicro({jogadores:1, modo:"voltas", pista});
const velocidade = (e: EstadoMicro) => Math.hypot(e.carros[0].vx, e.carros[0].vy);

test("o grid alterna faixas sem começar fora do asfalto e não conta volta na largada", () => {
  for (const pista of pistas) {
    const e = criarEstadoMicro({jogadores:8, modo:"voltas", pista});
    assert.equal(e.carros.length,8);
    assert.ok(e.carros.every(c => c.checkpoint === 1 && c.voltas === 0 && c.asfalto));
    for (const [i, c] of e.carros.entries()) for (const outro of e.carros.slice(i + 1)) {
      assert.ok(Math.hypot(c.x - outro.x, c.y - outro.y) >= .033);
    }
  }
});

test("turbo é acionado ao acelerar e freio B desacelera sem inverter", () => {
  let e = iniciar();
  for(let i=0;i<6;i++) e=passoMicro(e,[entradaMicro("cima",undefined,undefined,true)]);
  assert.ok(velocidade(e) > 0 && e.carros[0].turbo < 100 && e.carros[0].impulsionando);
  const antes = velocidade(e);
  for(let i=0;i<10;i++) e=passoMicro(e,[entradaMicro("cima",undefined,undefined,false,true)]);
  assert.ok(velocidade(e) < antes && e.carros[0].turbo > 90);
  assert.equal(velocidade(e),0);
});

test("na grama há menos aderência longitudinal, sem disparar o turbo", () => {
  const e = iniciar();
  e.carros[0].vx = .009;
  const terra = structuredClone(e);
  terra.carros[0].x = terra.carros[0].y = .5;
  const comando = [{x:0,y:-1,turbo:true}];
  const passo = passoMicro(terra,comando);
  assert.ok(velocidade(passo) < velocidade(passoMicro(e,comando)));
  assert.ok(!passo.carros[0].asfalto && !passo.carros[0].impulsionando);
});

test("gate em contramão, checkpoint fora da pista ou cruzar apenas a largada não dá vantagem", () => {
  for (const [setor, sentido, faixa] of [[0,1,0],[1,-1,0],[1,1,.085]]) {
    const e = iniciar();
    const a = MICRO_LARGADA + MICRO_SETOR * setor;
    const p = pontoPistaMicro(e.pista, a - sentido*.005, faixa);
    const q = pontoPistaMicro(e.pista, a + sentido*.028, faixa);
    const angulo = Math.atan2(q.y - p.y, q.x - p.x);
    Object.assign(e.carros[0],p,{angulo,vx:Math.cos(angulo)*.01,vy:Math.sin(angulo)*.01});
    const resultado = passoMicro(e,[{x:0,y:-1,turbo:false}]).carros[0];
    assert.equal(resultado.checkpoint,1);
    assert.equal(resultado.voltas,0);
  }
});

test("três voltas finalizam com bandeirada e guardam a melhor volta em todos os circuitos", () => {
  for(const pista of pistas) {
    let e = criarEstadoMicro({jogadores:3, modo:"voltas", pista, bots:["facil","medio","dificil"]});
    for(let i=0;i<MICRO_TEMPO&&!e.terminou;i++) e=passoMicro(e,[]);
    const lider = classificacaoMicro(e)[0];
    assert.equal(lider.voltas, MICRO_VOLTAS, pista);
    assert.ok(lider.melhorVolta && lider.melhorVolta>0);
    assert.ok(e.terminou && e.passo<MICRO_TEMPO);
    assert.equal(e.vencedor,lider.id);
  }
});

test("na Copa, três voltas não encerram o cronômetro e vence quem percorre mais setores", () => {
  let e = criarEstadoMicro({jogadores:2, modo:"copa", pista:"brinquedo",bots:["facil","dificil"]});
  for(let i=0;i<1200;i++) e=passoMicro(e,[]);
  assert.equal(e.terminou,false);
  assert.ok(Math.max(...e.carros.map(c=>c.voltas))>=3);
  assert.equal(e.restante,MICRO_TEMPO-1200);
  e.restante=1; e=passoMicro(e,[]);
  assert.equal(e.terminou,true);
  assert.equal(e.vencedor,classificacaoMicro(e)[0].id);
  assert.equal(e.restante,0);
});

test("entrada e estado repetidos produzem o mesmo resultado", () => {
  const rodar = () => {
    let e = criarEstadoMicro({jogadores:8,modo:"voltas",pista:"oficina",bots:["medio","medio","medio","medio","medio","medio","medio","medio"]});
    for(let i=0;i<800;i++) e=passoMicro(e,[]);
    return e;
  };
  assert.deepEqual(rodar(), rodar());
});

test("traçados distintos têm pelo menos duas faixas e margens livres para o cenário", () => {
  const perfis = pistas.map(pista => Array.from({length:180}, (_, i) => {
    const a = MICRO_LARGADA + i * Math.PI / 90;
    const p = pontoPistaMicro(pista, a, MICRO_MEIA_PISTA);
    const q = pontoPistaMicro(pista, a, -MICRO_MEIA_PISTA);
    assert.ok(p.x > .03 && p.x < .97 && p.y > .03 && p.y < .97);
    assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > .14);
    return Math.hypot(p.x - .5, p.y - .5);
  }));
  for (let i = 0; i < perfis.length; i++) for (let j = i + 1; j < perfis.length; j++) {
    const diferenca = perfis[i].reduce((total, raio, k) => total + Math.abs(raio - perfis[j][k]), 0) / 180;
    assert.ok(diferenca > .030, `${pistas[i]} vs ${pistas[j]}: ${diferenca}`);
  }
});

test("direção digital entra progressivamente e recentraliza ao soltar", () => {
  let e = iniciar();
  for (let i = 0; i < 30; i++) e = passoMicro(e, [{x:0,y:-1,turbo:false}]);
  const angulo = e.carros[0].angulo;
  e = passoMicro(e, [{x:1,y:-1,turbo:false}]);
  assert.ok(Math.abs(diferencaAngularMicro(e.carros[0].angulo, angulo)) < .01);
  assert.equal(e.carros[0].direcaoSuavizada, .25);
  for (let i = 0; i < 5; i++) e = passoMicro(e, [{x:1,y:-1,turbo:false}]);
  assert.ok((e.carros[0].direcaoSuavizada ?? 0) > .8);
  for (let i = 0; i < 9; i++) e = passoMicro(e, [{x:0,y:-1,turbo:false}]);
  assert.equal(e.carros[0].direcaoSuavizada, 0);
});

test("pilotos da mesma dificuldade escolhem linhas e ritmos próprios", () => {
  let e = criarEstadoMicro({jogadores:3, modo:"voltas", pista:"oficina", bots:["medio","medio","medio"]});
  for (let i = 0; i < 180; i++) e = passoMicro(e,[]);
  assert.ok(new Set(e.carros.map(c => c.decisaoBot?.faixa)).size > 1);
  assert.ok(new Set(e.carros.map(c => Math.hypot(c.vx,c.vy).toFixed(5))).size > 1);
});

test("piloto usa faixa livre para ultrapassar e freia se o tráfego bloqueia ambas", () => {
  function situacao(bloqueada: boolean) {
    const e = criarEstadoMicro({jogadores:bloqueada ? 3 : 2, modo:"voltas", pista:"oficina", bots:["medio",null,null]});
    const a = MICRO_LARGADA;
    const p = pontoPistaMicro(e.pista,a,-.025);
    const frente = pontoPistaMicro(e.pista,a+.12,-.019);
    const angulo = Math.atan2(frente.y-p.y,frente.x-p.x);
    Object.assign(e.carros[0],p,{vx:Math.cos(angulo)*.007,vy:Math.sin(angulo)*.007,angulo});
    Object.assign(e.carros[1],frente);
    if (bloqueada) Object.assign(e.carros[2],pontoPistaMicro(e.pista,a+.12,.025));
    return passoMicro(e,[]).carros[0];
  }
  assert.ok((situacao(false).decisaoBot?.faixa ?? 0) > .03);
  const bloqueado = situacao(true).decisaoBot;
  assert.ok(bloqueado?.frear && bloqueado.pressaoFreio >= .65);
});

test("20 circuitos completos com setores especiais longe da largada", async () => {
  const { MICRO_PISTAS, PISTAS_MICRO, trechoMicro, alturaVisualMicro } = await import("./microCorrida.ts");
  assert.equal(MICRO_PISTAS.length, 20);
  for (const pista of MICRO_PISTAS) {
    const t = PISTAS_MICRO[pista].trechos ?? [];
    assert.equal(trechoMicro(pista, -Math.PI / 2), undefined);
    for (const s of t) {
      const a = -Math.PI / 2 + (s.inicio + s.fim) / 2 * 2 * Math.PI;
      assert.equal(trechoMicro(pista, a)?.tipo, s.tipo);
      assert.equal(alturaVisualMicro(pista, a) > 0, s.tipo === "ponte");
    }
  }
});

test("areia reduz velocidade e desliga turbo sem invalidar a pista", async () => {
  const { criarEstadoMicro, passoMicro, pontoPistaMicro, PISTAS_MICRO } = await import("./microCorrida.ts");
  const pista = "dunas", trecho = PISTAS_MICRO[pista].trechos?.find(t => t.tipo === "areia");
  assert.ok(trecho);
  const a = -Math.PI / 2 + (trecho.inicio + trecho.fim) / 2 * 2 * Math.PI;
  const p = pontoPistaMicro(pista, a), q = pontoPistaMicro(pista, a + .003), theta = Math.atan2(q.y - p.y, q.x - p.x);
  const e = criarEstadoMicro({ jogadores: 1, modo: "copa", pista });
  Object.assign(e.carros[0], p, { angulo: theta, vx: Math.cos(theta) * .009, vy: Math.sin(theta) * .009 });
  const c = passoMicro(e, [{ x: 0, y: -1, turbo: true }]).carros[0];
  assert.equal(c.asfalto, true); assert.equal(c.impulsionando, false);
  assert.ok(Math.hypot(c.vx, c.vy) <= .00701);
});


test("contato coincidente separa deterministicamente e o grid comprimido fica dentro do campo", () => {
  const e = criarEstadoMicro({ jogadores: 2, modo: "voltas", pista: "oficina" });
  Object.assign(e.carros[1], { x: e.carros[0].x, y: e.carros[0].y, angulo: e.carros[0].angulo });
  const depois = passoMicro(e, []);
  assert.ok(Math.hypot(depois.carros[0].x - depois.carros[1].x, depois.carros[0].y - depois.carros[1].y) >= .033 - 1e-12);
  assert.deepEqual(depois, passoMicro(e, []));
  assert.deepEqual(depois.carros.map(c => c.impacto), [10, 10]);
  assert.deepEqual(depois.carros.map(c => c.checkpoint), [1, 1]);
  for (const x of [.035, .965]) for (const y of [.035, .965]) {
    let comprimido = criarEstadoMicro({ jogadores: 8, modo: "copa", pista: "oficina" });
    comprimido.carros.forEach(c => Object.assign(c, { x, y, angulo: 0 }));
    for (let i = 0; i < 16; i++) comprimido = passoMicro(comprimido, []);
    assert.ok(comprimido.carros.every(c => c.x >= .035 && c.x <= .965 && c.y >= .035 && c.y <= .965));
    assert.equal(new Set(comprimido.carros.map(c => `${c.x.toFixed(8)},${c.y.toFixed(8)}`)).size, 8);
    assert.ok(comprimido.carros.every(c => c.voltas === 0 && c.checkpoint === 1));
  }
});

test("grid e checkpoints de todos os 20 circuitos preservam o contrato de corrida e Copa", () => {
  assert.equal(new Set(MICRO_PISTAS.map(p => PISTAS_MICRO[p].nome)).size, 20);
  for (const pista of MICRO_PISTAS) for (const modo of ["voltas", "copa"] as const) {
    let e = criarEstadoMicro({ jogadores: 8, modo, pista, bots: Array(8).fill("dificil") });
    assert.ok(e.carros.every(c => c.checkpoint === 1 && c.voltas === 0 && c.asfalto));
    for (let i = 0; i < MICRO_TEMPO && !e.terminou; i++) e = passoMicro(e, []);
    assert.ok(e.terminou && e.vencedor !== null, `${pista}/${modo}`);
    assert.ok(e.carros.every(c => c.x >= .035 && c.x <= .965 && c.y >= .035 && c.y <= .965 && c.voltas === Math.floor((c.checkpoint - 1) / 4)));
    if (modo === "voltas") assert.equal(e.carros[e.vencedor!].voltas, MICRO_VOLTAS);
    else assert.equal(e.passo, MICRO_TEMPO);
    assert.equal(passoMicro(e, []), e);
  }
});


test("separação radial de carros coincidentes no gate não fabrica setor, volta nem vitória", () => {
  for (const pista of MICRO_PISTAS) for (const checkpoint of [1, 2, 3, 4, 12]) for (const distancia of [0, .000005]) {
    const e = criarEstadoMicro({ jogadores: 2, modo: "voltas", pista });
    const a = MICRO_LARGADA + checkpoint * MICRO_SETOR - .005;
    for (const [i, c] of e.carros.entries()) {
      Object.assign(c, pontoPistaMicro(pista, a - i * distancia), { checkpoint, voltas: Math.floor((checkpoint - 1) / 4), pontos: 25 * (checkpoint - 1), vx: 0, vy: 0 });
    }
    const n = passoMicro(e, []);
    assert.equal(n.terminou, false);
    assert.ok(n.carros.every(c => c.checkpoint === checkpoint && c.voltas === Math.floor((checkpoint - 1) / 4) && c.pontos === 25 * (checkpoint - 1)), `${pista}/${checkpoint}/${distancia}`);
  }
});


test("contato normal mantém passagem física pelo gate, sem prender o piloto no setor anterior", () => {
  const e = criarEstadoMicro({ jogadores: 2, modo: "copa", pista: "oficina" });
  const eixo = MICRO_LARGADA + MICRO_SETOR;
  for (const [i, c] of e.carros.entries()) Object.assign(c, pontoPistaMicro(e.pista, eixo - (i ? .04 : .005)), { angulo: eixo + Math.PI / 2, vx: 0, vy: 0 });
  const n = passoMicro(e, []);
  assert.equal(n.carros[0].checkpoint, 2);
  assert.equal(n.carros[0].voltas, 0);
  assert.ok(diferencaAngularMicro(Math.atan2(n.carros[0].y - .5, n.carros[0].x - .5), eixo) > 0);
});

test("antiatalho: cruzar o gate fora da pista e reentrar no mesmo passo não concede setor",()=>{
 const e=iniciar("serra"),gate=MICRO_LARGADA+MICRO_SETOR;
 const p=pontoPistaMicro(e.pista,gate-.006,-.072),q=pontoPistaMicro(e.pista,gate+.02,-.068);
 const angulo=Math.atan2(q.y-p.y,q.x-p.x);
 Object.assign(e.carros[0],p,{angulo,vx:Math.cos(angulo)*.009,vy:Math.sin(angulo)*.009});
 const c=passoMicro(e,[{x:0,y:0,turbo:false}]).carros[0];
 assert.equal(c.asfalto,true);assert.equal(c.checkpoint,1);assert.equal(c.pontos,0);
});
test("antiatalho: 20 pistas, quatro gates e cruzamentos diagonais na borda",()=>{
 let fora=0,dentro=0;
 for(const pista of MICRO_PISTAS)for(let gate=1;gate<=4;gate++){
 const a=MICRO_LARGADA+gate*MICRO_SETOR;
 for(const off of [-.012,-.006,-.003])for(const edge of [-1,1])for(let f=.068;f<=.084;f+=.001)for(const delta of [-.008,-.004,0,.004,.008]){
   const e=criarEstadoMicro({jogadores:1,modo:"copa",pista});
   const p=pontoPistaMicro(pista,a+off,edge*f),q=pontoPistaMicro(pista,a+.02,edge*f+delta);
   const angulo=Math.atan2(q.y-p.y,q.x-p.x);
   Object.assign(e.carros[0],p,{angulo,vx:Math.cos(angulo)*.009,vy:Math.sin(angulo)*.009,checkpoint:gate,pontos:(gate-1)*25,voltas:Math.floor((gate-1)/4)});
   const c=passoMicro(e,[{x:0,y:0,turbo:false}]).carros[0];
   const dx=c.x-p.x,dy=c.y-p.y,den=Math.cos(a)*dy-Math.sin(a)*dx;
   if(!(den>0))continue;
   const t=-(Math.cos(a)*(p.y-.5)-Math.sin(a)*(p.x-.5))/den;
   if(t<0||t>1||!c.asfalto)continue;
   const desvio=desvioPistaMicro(pista,p.x+dx*t,p.y+dy*t);
   if(Math.abs(desvio)>MICRO_MEIA_PISTA+1e-9){fora++;assert.equal(c.checkpoint,gate,pista);}
   else if(Math.abs(desvio)<MICRO_MEIA_PISTA-1e-9){dentro++;assert.equal(c.checkpoint,gate+1,pista);}
 }
 }
 assert.ok(fora>800&&dentro>1000,`fora=${fora}, dentro=${dentro}`);
});
