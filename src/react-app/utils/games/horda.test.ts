import { test } from "node:test";
import assert from "node:assert/strict";
import { BANCADAS, PORTAS, TABUAS_MAX, comprar, naCasa, novaPartidaHorda, passoHorda, pontosHorda, type EstadoHorda } from "./horda.ts";

const P = { direcao: null, a: false, b: false } as const;
const ate = (e: EstadoHorda, cond: () => boolean, ent: () => { direcao: null; a: boolean; b: boolean }[] = () => e.jogadores.map(() => P), limite = 60000) => {
  for (let i = 0; i < limite && !cond(); i++) passoHorda(e, ent());
};

test("começa na casa, com tábuas cheias; a 1ª onda chega e os zumbis surgem fora", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 1, jogadores: [{ bot: null }, { bot: null }] });
  assert.ok(e.jogadores.every(j => naCasa(j.x, j.y)));
  assert.deepEqual(e.tabuas, PORTAS.map(() => TABUAS_MAX));
  ate(e, () => e.zumbis.length > 0);
  assert.equal(e.onda, 1);
  assert.ok(e.zumbis.every(z => !naCasa(z.x, z.y)));
});

test("zumbis quebram as tábuas para entrar; segurar B na porta repõe", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 2, jogadores: [{ bot: null }] });
  ate(e, () => e.tabuas.some(t => t < TABUAS_MAX), undefined, 20000);
  const porta = e.tabuas.findIndex(t => t < TABUAS_MAX);
  assert.ok(porta >= 0, "alguma tábua caiu");
  // Tira os zumbis de perto e conserta.
  e.zumbis = [];
  const j = e.jogadores[0];
  const p = PORTAS[porta];
  j.x = p.eixo === "h" ? p.x : p.x + (p.x === 12 ? 0.9 : -0.9);
  j.y = p.eixo === "h" ? p.y + (p.y === 7 ? 0.9 : -0.9) : p.y;
  const antes = e.tabuas[porta];
  for (let i = 0; i < 40; i++) passoHorda(e, [{ direcao: null, a: false, b: true }]);
  assert.equal(e.tabuas[porta], antes + 1);
  assert.ok(j.dinheiro >= 10);
});

test("atirar mata zumbi e dá dinheiro; bancada compra arma melhor", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 3, jogadores: [{ bot: null }] });
  const j = e.jogadores[0];
  e.zumbis.push({ id: 99, tipo: "normal", x: j.x + 3, y: j.y, hp: 1, hpMax: 1, atacaEm: 0, investida: null, chamaEm: 0 });
  j.mira = { x: 1, y: 0 };
  for (let i = 0; i < 20; i++) passoHorda(e, [{ direcao: null, a: true, b: false }]);
  assert.equal(j.abates, 1);
  assert.equal(j.dinheiro, 60);
  j.dinheiro = 600;
  assert.equal(comprar(e, j, "arma"), true);
  assert.equal(j.arma, "espingarda");
  assert.equal(comprar(e, j, "arma"), false, "sem dinheiro para o rifle");
  const c = BANCADAS.find(b => b.tipo === "vida")!;
  j.x = c.x; j.y = c.y; j.dinheiro = 300;
  passoHorda(e, [{ direcao: null, a: false, b: true }]);
  assert.equal(j.hpMax, 125);
});

test("caiu: aliado segurando B levanta; ninguém de pé = fim", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 4, jogadores: [{ bot: null }, { bot: null }] });
  const [a, b] = e.jogadores;
  a.hp = 0; a.estado = "caido"; a.sangraAte = 99999;
  b.x = a.x + 0.5; b.y = a.y;
  for (let i = 0; i < 125; i++) passoHorda(e, [P, { direcao: null, a: false, b: true }]);
  assert.equal(a.estado, "vivo");
  assert.ok(e.eventos.length >= 0);
  a.estado = "caido"; b.estado = "caido"; a.sangraAte = b.sangraAte = 99999;
  passoHorda(e, [P, P]);
  assert.equal(e.terminado, true);
  assert.equal(e.venceram, false);
});

test("bots sobrevivem às ondas: 4 Difícil chegam pelo menos na onda 4", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 5, jogadores: Array.from({ length: 4 }, () => ({ bot: "dificil" as const })) });
  ate(e, () => e.terminado || e.onda >= 5, () => [], 200000);
  assert.ok(e.onda >= 4, `onda ${e.onda}`);
  assert.ok(e.jogadores.some(j => j.abates > 10));
});

test("Chefe: na 4ª onda vem o chefe; Resgate: salvar os sobreviventes vence", () => {
  const e = novaPartidaHorda({ modo: "chefe", semente: 6, jogadores: [{ bot: null }] });
  e.onda = 3; e.fase = "intervalo"; e.faseAte = e.passo + 1;
  passoHorda(e, [P]);
  assert.equal(e.onda, 4);
  assert.ok(e.zumbis.some(z => z.tipo === "chefe"));
  const r = novaPartidaHorda({ modo: "resgate", semente: 7, jogadores: [{ bot: null }] });
  assert.equal(r.civis.length, 3);
  for (const c of r.civis) { c.x = 18; c.y = 11.5; }
  passoHorda(r, [P]);
  assert.equal(r.terminado, true);
  assert.equal(r.venceram, true);
  assert.ok(pontosHorda(r, r.jogadores[0]) >= 900 + 500);
});

test("FPS: movimento lateral relativo à câmera e corrida com vigor finito", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 21, jogadores: [{ bot: null }] });
  const j = e.jogadores[0], x = j.x, y = j.y;
  passoHorda(e,[{ ...P, eixoY:-1, fps:{ rumo:Math.PI/2, elevação:0, correr:true } }]);
  assert.ok(j.x > x+.10 && Math.abs(j.y-y)<.001);
  assert.ok(j.mira.x > .99 && j.energia && j.energia.vigor<100);
  for(let i=0;i<200;i++) passoHorda(e,[{ ...P, eixoX:-1, fps:{ rumo:0, elevação:0, correr:true } }]);
  assert.ok(j.energia && j.energia.vigor < 2);
  for(let i=0;i<40;i++) passoHorda(e,[{ ...P, fps:{ rumo:0, elevação:0 } }]);
  assert.ok(j.energia && j.energia.vigor > 11);
});

test("FPS: a elevação distingue um pulso no alvo de um que passa por cima", () => {
  for (const alto of [false,true]) {
    const e = novaPartidaHorda({ modo: "ondas", semente: 23, jogadores: [{ bot: null }] });
    const j = e.jogadores[0];
    e.zumbis.push({id:88,tipo:"normal",x:j.x,y:j.y-2.8,hp:1,hpMax:1,atacaEm:0,chamaEm:0,investida:null});
    passoHorda(e,[{...P,a:true,fps:{rumo:0,elevação:alto?.45:-.08}}]);
    for(let i=0;i<8;i++) passoHorda(e,[P]);
    assert.equal(j.abates,alto?0:1);
  }
});

test("FPS: mapa tático mantém o consumo, recarga e reservas da mesma partida", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 22, jogadores: [{ bot: null }] });
  const j = e.jogadores[0], f={ rumo:0, elevação:-.08 };
  passoHorda(e,[{ ...P, a:true, fps:f }]);
  assert.equal(j.energia?.carga,13);
  for(let i=0;i<16;i++) passoHorda(e,[{ ...P, a:true, fps:{...f,tatico:true} }]);
  assert.equal(j.energia?.carga,12);
  passoHorda(e,[{ ...P, fps:{...f,recarregar:true} }]);
  assert.equal(e.eventos[0]?.tipo,"recarga");
  for(let i=0;i<62;i++) passoHorda(e,[{ ...P, fps:f }]);
  assert.equal(j.energia?.carga,14);
  assert.equal(j.energia?.reserva,68);
});

test("FPS: itens de cura e pulso só são coletados uma vez; os vencidos somem", () => {
  const e = novaPartidaHorda({ modo: "ondas", semente: 24, jogadores: [{ bot: null }] });
  const j = e.jogadores[0];j.hp=55;
  e.suprimentos=[
    {id:1,tipo:"cura",x:j.x,y:j.y,expira:30},
    {id:2,tipo:"pulso",x:j.x,y:j.y,expira:30},
    {id:3,tipo:"carga",x:j.x,y:j.y,expira:1},
  ];
  passoHorda(e,[{...P,fps:{rumo:0,elevação:0}}]);
  assert.equal(j.hp,81);
  assert.ok(j.energia && j.energia.pulsoAte>e.passo);
  assert.equal(e.suprimentos.length,0);
  assert.equal(e.eventos.filter(ev=>ev.tipo==="suprimento").length,2);
  passoHorda(e,[P]);
  assert.equal(j.hp,81);
  assert.equal(e.eventos.length,0);
});

test("Infinito: colosso em cada quinta onda sem encerrar a partida na meta clássica", () => {
  const e = novaPartidaHorda({ modo:"infinito", semente:25, jogadores:[{bot:null}] });
  e.onda=4; e.faseAte=1;
  passoHorda(e,[P]);
  assert.equal(e.onda,5);
  assert.equal(e.zumbis[0]?.tipo,"chefe");
  e.zumbis=[]; e.paraSurgir=0;
  passoHorda(e,[P]);
  assert.equal(e.terminado,false);
  assert.equal(e.fase,"intervalo");
  e.onda=9; e.faseAte=e.passo+1;
  passoHorda(e,[P]);
  assert.equal(e.onda,10);assert.equal(e.zumbis[0]?.tipo,"chefe");
});


test("Horda: sessão nova escolhe regras FPS antes da apresentação; partida legada não muda", () => {
  const jogadores = [{ bot: null }, { bot: null }];
  const legado = novaPartidaHorda({ modo: "ondas", semente: 93, jogadores });
  const fps = novaPartidaHorda({ modo: "ondas", semente: 93, jogadores, regrasFps: true });
  assert.equal(legado.suprimentos, undefined);
  assert.deepEqual(fps.suprimentos, []);
  const semRng = (e: EstadoHorda) => ({ ...e, sorteio: null });
  assert.deepEqual({ ...semRng(fps), suprimentos: undefined }, { ...semRng(legado), suprimentos: undefined });
  const mapa = novaPartidaHorda({ modo: "ondas", semente: 93, jogadores, regrasFps: true });
  for (let i = 0; i < 120; i++) {
    passoHorda(fps, [{ ...P, fps: { rumo: 0, elevação: 0 } }, P]);
    passoHorda(mapa, [{ ...P, fps: { rumo: 0, elevação: 0, tatico: true } }, P]);
  }
  assert.deepEqual(semRng(fps), semRng(mapa));
});

test("Last Horde: três climas originais, névoa controlada e clarão só por evento", async () => {
  const {LUZ_HORDA,quadroLuzHorda,pixelsBrumaHorda,BRUMA_W,BRUMA_H}=await import("../../components/games/jogos/horda/luzHorda.ts");
  assert.equal(new Set(Object.values(LUZ_HORDA).map(x=>x.clima)).size,3);
  assert.equal(new Set(Object.values(LUZ_HORDA).map(x=>x.densidade)).size,3);
  for(const clima of ["bairro","fazenda","hospital"] as const){
    const q=quadroLuzHorda(clima,false,0,0),onda=quadroLuzHorda(clima,true,0,0);
    assert.ok(onda.densidade>q.densidade);
    assert.ok(q.interior>0&&q.lanterna>0);
    assert.ok(quadroLuzHorda(clima,true,0,1).lanterna>onda.lanterna);
    assert.deepEqual(quadroLuzHorda(clima,false,NaN,NaN),q);
    const a=pixelsBrumaHorda(clima,0),b=pixelsBrumaHorda(clima,1);
    assert.equal(a.length,BRUMA_W*BRUMA_H*4); assert.equal(a[3],0);
    assert.deepEqual(a,pixelsBrumaHorda(clima,0)); assert.notDeepEqual(a,b);
  }
});
