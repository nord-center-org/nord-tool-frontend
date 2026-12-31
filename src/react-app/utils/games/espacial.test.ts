import { test } from "node:test";
import assert from "node:assert/strict";
import { SETORES, VOLTAS, novaPartidaEspacial, passoEspacial, pontosEspacial, entradaEspacial } from "./espacial.ts";

const P = { direcao: null, a: false, b: false } as const;

test("inércia: acelerar ganha velocidade e a nave segue andando sem acelerar", () => {
  const e = novaPartidaEspacial({ modo: "corrida", setor: "nebulosa", semente: 1, jogadores: [{ bot: null }] });
  const n = e.naves[0];
  for (let i = 0; i < 30; i++) passoEspacial(e, [{ direcao: null, a: true, b: false }]);
  const v = Math.hypot(n.vx, n.vy);
  assert.ok(v > 0.1);
  const x = n.y;
  for (let i = 0; i < 10; i++) passoEspacial(e, [P]);
  assert.notEqual(n.y, x, "continua andando");
});

test("bater no planeta explode e a nave volta depois", () => {
  const e = novaPartidaEspacial({ modo: "asteroides", setor: "nebulosa", semente: 2, jogadores: [{ bot: null }, { bot: null }] });
  const n = e.naves[0], p = SETORES.nebulosa.planetas[0];
  n.x = p.x + p.r + 0.1; n.y = p.y; n.vx = -0.2; n.vy = 0;
  passoEspacial(e, [P, P]);
  assert.ok(e.eventos.some(ev => ev.tipo === "explodiu"));
  assert.ok(n.explodidaAte > e.passo);
});

test("laser atordoa outra nave; quebra rocha grande em duas menores", () => {
  const e = novaPartidaEspacial({ modo: "asteroides", setor: "aneis", semente: 3, jogadores: [{ bot: null }, { bot: null }] });
  const [a, b] = e.naves;
  e.rochas = [];
  a.x = 2; a.y = 2; a.ang = 0; a.vx = a.vy = 0; b.x = 4; b.y = 2; b.vx = b.vy = 0;
  passoEspacial(e, [{ direcao: null, a: false, b: true }, P]);
  for (let i = 0; i < 6; i++) passoEspacial(e, [P, P]);
  assert.ok(b.atordoadaAte > e.passo, "atordoada");
  e.rochas = [{ id: 99, x: 5, y: 6, vx: 0, vy: 0, r: 1.1 }];
  a.x = 2; a.y = 6; a.ang = 0; a.vx = a.vy = 0; a.recarga = 0; b.x = 30; b.y = 16;
  passoEspacial(e, [{ direcao: null, a: false, b: false }, P]);
  passoEspacial(e, [{ direcao: null, a: false, b: true }, P]);
  for (let i = 0; i < 8; i++) passoEspacial(e, [P, P]);
  assert.ok(e.rochas.filter(r => r.r < 1).length >= 2, "partiu");
  assert.ok(a.pontos >= 20);
});

test("corrida: bots completam as voltas e o primeiro vence", () => {
  const e = novaPartidaEspacial({ modo: "corrida", setor: "nebulosa", semente: 4, jogadores: Array.from({ length: 4 }, () => ({ bot: "dificil" as const })) });
  for (let i = 0; i < 4 * 60 * 60 && !e.terminado; i++) passoEspacial(e, []);
  assert.equal(e.terminado, true);
  assert.ok(e.chegada.length >= 1, `chegaram ${e.chegada.length}`);
  assert.equal(e.vencedor, e.chegada[0]);
  assert.ok(e.naves[e.chegada[0]].volta >= VOLTAS);
  assert.ok(pontosEspacial(e, e.naves[e.chegada[0]]) > 800);
});

test("coleta: cristais contam e a partida acaba em 90 s", () => {
  const e = novaPartidaEspacial({ modo: "coleta", setor: "binario", semente: 5, jogadores: [{ bot: "medio" }, { bot: "dificil" }] });
  for (let i = 0; i < 90 * 60 + 2 && !e.terminado; i++) passoEspacial(e, []);
  assert.equal(e.terminado, true);
  assert.ok(e.naves.some(n => n.cristais > 3));
});

test("lasers simultaneos nao pontuam duas vezes a rocha destruida", () => {
  const e = novaPartidaEspacial({ modo: "asteroides", setor: "nebulosa", semente: 93, jogadores: [{ bot: null }, { bot: null }] });
  e.rochas = [{ id: 99, x: 6, y: 5, vx: 0, vy: 0, r: .4 }];
  e.naves.forEach((n,i) => { n.x = 1; n.y = 1+i*2; n.vx = n.vy = 0; });
  e.tiros = [0,1].map(dono => ({ x: 5.5, y: 5, vx: .5, vy: 0, vida: 10, dono }));
  passoEspacial(e, [P,P]);
  assert.deepEqual(e.naves.map(n=>n.pontos),[100,0]);
  assert.deepEqual(e.eventos.filter(ev=>ev.tipo==="rocha").map(ev=>ev.r),[.4]);
  assert.equal(e.tiros.length,1,"segundo laser continua, sem encontrar a rocha removida");
  assert.equal(e.tiros[0].dono,1);
});

test("laser seguinte pode quebrar fragmento vivo no mesmo tick", () => {
  const e = novaPartidaEspacial({ modo: "asteroides", setor: "nebulosa", semente: 93, jogadores: [{ bot: null }, { bot: null }] });
  e.rochas = [{ id: 99, x: 6, y: 5, vx: 0, vy: 0, r: 1.1 }];
  e.naves.forEach((n,i) => { n.x = 1; n.y = 1+i*2; n.vx = n.vy = 0; });
  e.tiros = [0,1].map(dono => ({ x: 5.5, y: 5, vx: .5, vy: 0, vida: 10, dono }));
  passoEspacial(e,[P,P]);
  assert.deepEqual(e.naves.map(n=>n.pontos),[20,50]);
  const impactos=e.eventos.filter(ev=>ev.tipo==="rocha");
  assert.equal(impactos.length,2);
  assert.equal(impactos[0].r,1.1);
  assert.equal(impactos[1].r,1.1*.55);
  assert.equal(e.rochas.filter(r=>r.r===1.1*.55).length,1);
  assert.equal(e.rochas.filter(r=>r.r===1.1*.55*.55).length,2);
});

test("coleta simultanea concede um cristal e corrida preserva a ordem dos aneis", () => {
  const coleta=novaPartidaEspacial({modo:"coleta",setor:"nebulosa",semente:93,jogadores:[{bot:null},{bot:null}]});
  coleta.cristais=[{id:99,x:2,y:2}];
  coleta.naves.forEach(n=>{n.x=2;n.y=2;n.vx=n.vy=0;});
  passoEspacial(coleta,[P,P]);
  assert.deepEqual(coleta.naves.map(n=>n.cristais),[1,0]);
  assert.deepEqual(coleta.naves.map(n=>n.pontos),[20,0]);
  assert.equal(coleta.eventos.filter(ev=>ev.tipo==="cristal").length,1);
  const corrida=novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente:93,jogadores:[{bot:null}]});
  const n=corrida.naves[0];
  [n.x,n.y]=SETORES.nebulosa.aneis[2]; n.vx=n.vy=0;
  passoEspacial(corrida,[P]);
  assert.equal(n.anel,1);
  [n.x,n.y]=SETORES.nebulosa.aneis[1]; n.vx=n.vy=0;
  passoEspacial(corrida,[P]);
  assert.equal(n.anel,2);
  assert.equal(n.pontos,50);
});


test("Space Run: legacy directions and diagonal analog split steering and thrust",()=>{
 assert.deepEqual(entradaEspacial({direcao:"esquerda",a:true,b:false}),{giro:-1,empuxo:1,freio:0,atira:false});
 assert.deepEqual(entradaEspacial({direcao:"cima",a:false,b:false,eixoX:.4,eixoY:-.7}),{giro:.4,empuxo:.7,freio:0,atira:false});
 assert.deepEqual(entradaEspacial({direcao:"direita",a:false,b:true,eixoX:4,eixoY:.5}),{giro:1,empuxo:0,freio:.5,atira:true});
 assert.deepEqual(entradaEspacial({direcao:null,a:false,b:false,eixoX:NaN,eixoY:Infinity}),{giro:0,empuxo:0,freio:0,atira:false});
});

test("Space Run: axes influence only the assigned nave in eight-player simulation",()=>{
 const jogadores=Array.from({length:8},()=>({bot:null}));
 const base=novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente:93,jogadores});
 const e=novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente:93,jogadores});
 for(const estado of [base,e]){estado.naves[5].x=28;estado.naves[5].y=15;} // no other nave in range of the shot
 const entradas=jogadores.map(()=>({...P} as import("./bombas.ts").Entrada));
 entradas[5]={direcao:"cima",a:false,b:true,eixoX:.5,eixoY:-.6};
 passoEspacial(base,[]);passoEspacial(e,entradas);
 for(let i=0;i<8;i++)if(i!==5)assert.deepEqual(e.naves[i],base.naves[i]);
 assert.ok(Math.abs(e.naves[5].ang-base.naves[5].ang-.0375)<1e-10);
 assert.ok(Math.hypot(e.naves[5].vx,e.naves[5].vy)>Math.hypot(base.naves[5].vx,base.naves[5].vy));
 assert.deepEqual(e.tiros.map(t=>t.dono),[5]);
});

test("Space Run: analog brake is proportional and neutral restores coasting",()=>{
 const criar=()=>{const e=novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente:93,jogadores:[{bot:null}]});e.naves[0].vx=.15;return e};
 const x=criar(),y=criar(),z=criar();passoEspacial(x,[P]);passoEspacial(y,[{...P,eixoY:.5,eixoX:0}]);passoEspacial(z,[{direcao:"baixo",a:false,b:false}]);
 assert.ok(x.naves[0].vx>y.naves[0].vx&&y.naves[0].vx>z.naves[0].vx);
});
