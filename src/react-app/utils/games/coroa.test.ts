import { test } from "node:test";
import { createHash } from "node:crypto";
import { CLIMAS_USURPER, pixelsCeuUsurper, pixelsHaloUsurper, TAM_CEU_USURPER } from "../../components/games/jogos/coroa/luzUsurper.ts";
import assert from "node:assert/strict";
import {encaixarRotuloUsurper,nomeUsurper,sobreposicoesUsurper,type CaixaUsurper} from "../../components/games/jogos/coroa/visualUsurper.ts";
import { ALT, META_MOEDAS, novaPartidaCoroa, passoCoroa, pontosCoroa, segundosRestantesCoroa, type EstadoCoroa } from "./coroa.ts";

const P = { direcao: null, a: false, b: false } as const;
const passos = (e: EstadoCoroa, n: number, ent: () => { direcao: "esquerda" | "direita" | "cima" | "baixo" | null; a: boolean; b: boolean }[] = () => e.jogadores.map(() => P)) => { for (let i = 0; i < n && !e.terminado; i++) passoCoroa(e, ent()); };

test("pulo sobe e a gravidade traz de volta ao chão; pulo duplo no ar", () => {
  const e = novaPartidaCoroa({ modo: "coroa", arena: "castelo", semente: 1, jogadores: [{ bot: null }, { bot: null }] });
  const j = e.jogadores[0];
  passoCoroa(e, [{ direcao: null, a: true, b: false }, P]);
  assert.ok(j.vy < 0);
  passos(e, 10);
  passoCoroa(e, [{ direcao: null, a: true, b: false }, P]);
  assert.equal(j.pulosAr, 0, "gastou o pulo duplo");
  passos(e, 200);
  assert.equal(j.noChao, true);
});

test("encostar em quem tem a coroa rouba; proteção de 1 s depois de pegar", () => {
  const e = novaPartidaCoroa({ modo: "coroa", arena: "castelo", semente: 2, jogadores: [{ bot: null }, { bot: null }] });
  const [a, b] = e.jogadores;
  e.dono = 0; e.protegidoAte = e.passo + 60;
  b.x = a.x + 0.3; b.y = a.y;
  passoCoroa(e, [P, P]);
  assert.equal(e.dono, 0, "protegido");
  e.protegidoAte = 0; b.x = a.x + 0.3; b.y = a.y;
  passoCoroa(e, [P, P]);
  assert.equal(e.dono, 1);
});

test("Coroa: vence quem somou mais tempo com ela", () => {
  const e = novaPartidaCoroa({ modo: "coroa", arena: "floresta", semente: 3, jogadores: [{ bot: null }, { bot: null }] });
  e.dono = 1; e.protegidoAte = 1e9;
  e.jogadores[0].x = 1; e.jogadores[1].x = 20;
  passos(e, 90 * 60 + 5);
  assert.equal(e.terminado, true);
  assert.equal(e.vencedor, 1);
  assert.ok(pontosCoroa(e, e.jogadores[1]) > 800);
});

test("Pega-Pega: a bomba explode em quem está com ela; o último vence", () => {
  const e = novaPartidaCoroa({ modo: "pegapega", arena: "nuvens", semente: 4, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });
  e.jogadores.forEach((j, i) => { j.x = 2 + i * 9; });
  const primeiro = e.dono!;
  passos(e, 20 * 60 + 2);
  assert.equal(e.jogadores[primeiro].fora, true);
  passos(e, 21 * 60);
  assert.equal(e.terminado, true);
  assert.equal(e.jogadores.filter(j => !j.fora).length, 1);
});

test("sozinho: pegar 20 moedas vence; bots perseguem e roubam a coroa", () => {
  const s = novaPartidaCoroa({ modo: "coroa", arena: "castelo", semente: 5, jogadores: [{ bot: null }] });
  assert.equal(s.modo, "moedas");
  for (let k = 0; k < META_MOEDAS && !s.terminado; k++) { const m = s.moedas[0]; s.jogadores[0].x = m.x; s.jogadores[0].y = m.y + 0.5; passoCoroa(s, [P]); }
  assert.equal(s.vencedor, 0);
  const e = novaPartidaCoroa({ modo: "coroa", arena: "castelo", semente: 6, jogadores: Array.from({ length: 6 }, () => ({ bot: "dificil" as const })) });
  let trocas = 0;
  for (let i = 0; i < 90 * 60 && !e.terminado; i++) { passoCoroa(e, []); trocas += e.eventos.filter(ev => ev.tipo === "roubou").length; }
  assert.ok(trocas >= 3, `trocas ${trocas}`);
  assert.ok(e.jogadores.every(j => j.y <= ALT));
});


test("relógio de Pega-Pega continua depois de 90s e termina em zero", () => {
  const e=novaPartidaCoroa({modo:"pegapega",arena:"castelo",semente:1945,jogadores:Array.from({length:8},()=>({bot:"medio" as const}))});
  passos(e,5401); assert.equal(e.terminado,false);assert.equal(e.jogadores.filter(j=>!j.fora).length,4);
  assert.equal(segundosRestantesCoroa(e),10);passos(e,3000);assert.equal(e.terminado,true);assert.equal(segundosRestantesCoroa(e),0);
});
test("evento de moeda conserva sua posição antes da remoção, sem alterar coleta", () => {
  const e=novaPartidaCoroa({modo:"coroa",arena:"castelo",semente:1945,jogadores:[{bot:null}]});
  const j=e.jogadores[0],moeda={x:j.x,y:j.y-.5};e.moedas=[{...moeda}];passoCoroa(e,[P]);
  assert.deepEqual(e.eventos.find(ev=>ev.tipo==="moeda"),{tipo:"moeda",jogador:0,...moeda});
  assert.equal(j.moedas,1);assert.equal(e.moedas.length,3);assert.ok(e.moedas.every(m=>m.x>=0));
});

test("nomes de vagas reais, compactos, sem e-mail ou P1, e homônimos distintos",()=>{
 const vagas=[{nome:"Nicolas Muito Longo"},{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"private@example.invalid"},{nome:"P1",bot:true}];
 assert.deepEqual(vagas.map((_,i)=>nomeUsurper(vagas,i)),["Nicolas","Helena Silva · 1","Helena Silva · 2","Jogador","Computador"]);
});
test("oito nomes coincidentes ficam dentro do retrato sem sobrepor relógio",()=>{
 for(const [w,h] of [[382,223],[1272,742],[382,160]]){
 const hud={x:w/2,y:10,largura:140,altura:20},caixas:CaixaUsurper[]=[hud];
 for(let j=0;j<8;j++)caixas.push(encaixarRotuloUsurper(w/2,12,126,w,h,caixas));
 assert.equal(sobreposicoesUsurper(caixas),0);
 assert.ok(caixas.slice(1).every(r=>r.x-r.largura/2>=0&&r.x+r.largura/2<=w&&r.y-r.altura/2>=0&&r.y+r.altura/2<=h));
 }
});

test("E171: cada arena tem céu procedural único e estável sem consumir o sorteio da partida", () => {
 const hashes=new Set<string>(),random=Math.random;
 Math.random=()=>{throw new Error("RNG de jogo consumido")};
 try {
  for(const arena of ["castelo","floresta","nuvens"] as const){
   const px=pixelsCeuUsurper(arena);assert.equal(px.length,TAM_CEU_USURPER**2*4);
   assert.deepEqual(px,pixelsCeuUsurper(arena));hashes.add(createHash("sha256").update(px).digest("hex"));
   assert.ok(px.every((v,i)=>i%4!==3||v===255));assert.ok(CLIMAS_USURPER[arena].exposicao<=1.1);
   assert.notEqual(px[0],px[(TAM_CEU_USURPER-1)*TAM_CEU_USURPER*4]);
  }
 } finally {Math.random=random;}
 assert.equal(hashes.size,3);
});
test("E171: aura da coroa tem borda transparente e brilho localizado sem pixels saturados opacos",()=>{
 const px=pixelsHaloUsurper(),centro=(32*64+32)*4;
 assert.equal(px.length,64*64*4);assert.equal(px[3],0);assert.equal(px[63*4+3],0);
 assert.ok(px[centro+3]>150&&px[centro+3]<180);
 assert.ok(px[(32*64+8)*4+3]<px[centro+3]);
});
