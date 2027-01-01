import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTROLE_SOLTO, EntradasRemotas, esperaDaTentativa, lerAviso, lerEntrada, linkDoControle, mesmaEntrada, normalizarCodigo, urlDoSocket } from "./sala.ts";

test("código digitado vira o código da sala", () => {
  assert.equal(normalizarCodigo(" ab3k "), "AB3K");
  assert.equal(normalizarCodigo("a-b 3 k 9"), "AB3K");
  assert.equal(normalizarCodigo("o1i0"), "");
});

test("endereços do WebSocket e do controle", () => {
  assert.equal(urlDoSocket("https://api.x.com/api/v1/nord-tool", "https://app.x.com", "a+b/c"), "wss://api.x.com/api/v1/nord-tool/games/ws?bilhete=a%2Bb%2Fc");
  assert.equal(urlDoSocket("http://127.0.0.1:8091/api/v1/nord-tool/", "http://x", "t"), "ws://127.0.0.1:8091/api/v1/nord-tool/games/ws?bilhete=t");
  assert.equal(urlDoSocket("/api/v1/nord-tool", "https://app.x.com", "t"), "wss://app.x.com/api/v1/nord-tool/games/ws?bilhete=t");
  assert.equal(urlDoSocket("api", "http://app", "t"), "ws://app/api/games/ws?bilhete=t");
  assert.equal(linkDoControle("https://app.x.com", "AB3K"), "https://app.x.com/gestao/games/controle?sala=AB3K");
});

test("entrada da rede é lida com cuidado", () => {
  assert.deepEqual(lerEntrada({ x: "cima", a: true, b: 1, p: "sim" }), { x: "cima", a: true, b: false, p: false });
  assert.deepEqual(lerEntrada({ x: "voar" }), CONTROLE_SOLTO);
  assert.deepEqual(lerEntrada(null), CONTROLE_SOLTO);
  assert.equal(mesmaEntrada(CONTROLE_SOLTO, { x: null, a: false, b: false, p: false }), true);
  assert.equal(mesmaEntrada(CONTROLE_SOLTO, { x: "baixo", a: false, b: false, p: false }), false);
});

test("toque rápido do celular não se perde entre dois passos", () => {
  const r = new EntradasRemotas();
  assert.deepEqual(r.ler(2), CONTROLE_SOLTO);
  r.receber(2, { x: "esquerda", a: true });
  r.receber(2, { x: "esquerda", a: false });
  assert.deepEqual(r.ler(2), { x: "esquerda", a: true, b: false, p: false });
  assert.deepEqual(r.ler(2), { x: "esquerda", a: false, b: false, p: false });
  r.receber(2, { b: true });
  assert.equal(r.ler(2).b, true);
  assert.equal(r.ler(2).b, true, "segurando continua apertado");
  r.receber(3, { x: "cima" });
  r.soltar(3);
  assert.deepEqual(r.ler(3), CONTROLE_SOLTO);
});

test("avisos da tela são validados", () => {
  assert.deepEqual(lerAviso({ k: "lugar", indice: 12, cor: "#ef4444", jogo: "bombas" }), { k: "lugar", indice: 7, cor: "#ef4444", jogo: "bombas" });
  assert.equal(lerAviso({ k: "lugar", indice: 1, cor: "red" })?.k, "lugar");
  assert.deepEqual(lerAviso({ k: "lugar", indice: 0, cor: "#ef4444", jogo: "pescaria", modo: "mergulho" }), { k: "lugar", indice: 0, cor: "#ef4444", jogo: "pescaria", modo: "mergulho" });
  assert.deepEqual(lerAviso({ k: "fase", fase: "jogando" }), { k: "fase", fase: "jogando" });
  assert.equal(lerAviso({ k: "fase", fase: "x" }), null);
  assert.deepEqual(lerAviso({ k: "vibrar", ms: 5000 }), { k: "vibrar", ms: 1000, texto: undefined });
  const fim = lerAviso({ k: "fim", jogo: "bombas", modo: "times", pontos: 1200.4, venceu: true, colocacao: 1, jogadores: 4, bots: 2, dificuldade: "dificil", duracao: 90 });
  assert.deepEqual(fim, { k: "fim", jogo: "bombas", modo: "times", pontos: 1200, venceu: true, colocacao: 1, jogadores: 4, bots: 2, dificuldade: "dificil", duracao: 90 });
  assert.equal((lerAviso({ k: "fim", dificuldade: "impossivel", pontos: "x" }) as { dificuldade: null; pontos: number }).dificuldade, null);
  assert.equal(lerAviso({ k: "outro" }), null);
  assert.equal(lerAviso("x"), null);
});

test("espera para reconectar cresce até 10 s", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(esperaDaTentativa), [1000, 2000, 4000, 8000, 10000, 10000]);
});

test("aviso da mão: só cartas válidas, seleção dentro da mão e cor conhecida", () => {
  const a = lerAviso({ k: "mao", c: ["r5", "w+4", "x9", "<b>", "gP", 7], sel: 99, vez: true, topo: "b+2", cor: "z", info: "x".repeat(200) });
  assert.ok(a && a.k === "mao");
  if (a?.k !== "mao") return;
  assert.deepEqual(a.c, ["r5", "w+4", "gP"]);
  assert.equal(a.sel, 2);
  assert.equal(a.topo, "b+2");
  assert.equal(a.cor, "r");
  assert.equal(a.info?.length, 80);
  assert.equal(a.escolhendoCor, null);
});

test("celular: um toque rápido na seta (aperta e solta antes do passo) ainda conta uma vez", () => {
  const r = new EntradasRemotas();
  r.receber(2, { x: "esquerda" });
  r.receber(2, { x: null });
  assert.equal(r.ler(2).x, "esquerda");
  assert.equal(r.ler(2).x, null, "só uma vez");
  r.receber(2, { x: "cima" });
  assert.equal(r.ler(2).x, "cima");
  assert.equal(r.ler(2).x, "cima", "segurando continua");
});

test("diagonal atravessa a sala, inclusive toque rápido, e solta ao desconectar", () => {
  const r = new EntradasRemotas();
  const d = { x: "cima", eixoX: 1, eixoY: -1, a: false, b: false, p: false };
  r.receber(1, d); r.receber(1, CONTROLE_SOLTO);
  assert.deepEqual(r.ler(1), d);
  assert.deepEqual(r.ler(1), CONTROLE_SOLTO);
  r.receber(1, d); r.soltar(1);
  assert.deepEqual(r.ler(1), CONTROLE_SOLTO);
  assert.equal(mesmaEntrada(d as ReturnType<typeof lerEntrada>, { ...d, eixoX: 0 } as ReturnType<typeof lerEntrada>), false);
  assert.deepEqual(lerEntrada({ ...d, eixoX: Infinity }), { x: "cima", a: false, b: false, p: false });
});

test("mão privada do Truco valida somente cartas e naipes conhecidos", () => {
  const a = lerAviso({ k: "mao", tipo: "truco", c: ["T:Q:copas", "T:3:paus", "T:X:paus", "<script>"], topo: "T:7:ouros", sel: 8, vez: true });
  assert.ok(a && a.k === "mao");
  if (a?.k !== "mao") return;
  assert.equal(a.tipo, "truco");
  assert.deepEqual(a.c, ["T:Q:copas", "T:3:paus"]);
  assert.equal(a.topo, "T:7:ouros");
  assert.equal(a.sel, 1);
});

test("mão privada do Dominó valida peças duplo-seis", () => {
  const a = lerAviso({ k: "mao", tipo: "domino", c: ["D:6-6", "D:0-4", "D:7-2"], sel: 0, vez: false });
  assert.ok(a && a.k === "mao");
  if (a?.k !== "mao") return;
  assert.equal(a.tipo, "domino");
  assert.deepEqual(a.c, ["D:6-6", "D:0-4"]);
});

test("carteira privada do Tycoon só aceita linhas de texto limitadas",()=>{const a=lerAviso({k:"mao",tipo:"tycoon",c:["Rua Central · aluguel 10","<script>"],sel:0,vez:true,topo:"Saldo: 1500",info:"Patrimônio: 1700"});assert.ok(a&&a.k==="mao");if(a?.k!=="mao")return;assert.equal(a.tipo,"tycoon");assert.deepEqual(a.c,["Rua Central · aluguel 10","<script>"]);assert.equal(a.topo,"Saldo: 1500")});

test("comando do domino e consumido uma vez apenas e isolado pela vaga", () => {
  const r = new EntradasRemotas();
  r.receber(2, { domino: { peca: "1-2", ponta: "direita" } });
  r.receber(2, CONTROLE_SOLTO);
  assert.equal(r.ler(1).domino, undefined);
  assert.deepEqual(r.ler(2).domino, { peca: "1-2", ponta: "direita" });
  assert.equal(r.ler(2).domino, undefined);
  r.receber(2, { domino: "passar" });
  r.soltar(2);
  assert.equal(r.ler(2).domino, undefined);
});

test("somente acoes e identificadores validos sao aceitos no domino", () => {
  assert.equal(lerEntrada({ domino: "comprar" }).domino, "comprar");
  assert.equal(lerEntrada({ domino: "jogar" }).domino, undefined);
  assert.equal(lerEntrada({ domino: { peca: "7-1", ponta: "esquerda" } }).domino, undefined);
  assert.equal(lerEntrada({ domino: { peca: "0-1", ponta: "meio" } }).domino, undefined);
});

test("controle remoto sem heartbeat solta a vaga sem afetar as outras",()=>{
 const r=new EntradasRemotas();r.receber(1,{x:"direita",a:true},false,0,true);r.receber(2,{x:"cima",b:true},false,1000,true);
 assert.equal(r.ler(1,1200).a,true);assert.deepEqual(r.ler(1,1201),CONTROLE_SOLTO);assert.equal(r.ler(2,1201).b,true);
 r.receber(1,{x:"esquerda"},false,1250,true);assert.equal(r.ler(1,1251).x,"esquerda");r.soltar(1);assert.deepEqual(r.ler(1,1260),CONTROLE_SOLTO);
});
test("comando domino novo apos silencio nao reativa input antigo nem se perde",()=>{
 const r=new EntradasRemotas();r.receber(3,{x:"direita",a:true},false,0,true);r.receber(3,{domino:"passar"},false,1300,true);
 assert.deepEqual(r.ler(3,1301),{...CONTROLE_SOLTO,domino:"passar"});assert.deepEqual(r.ler(3,1302),CONTROLE_SOLTO);
});test("NordInput preserva 1600ms de Wilddraw, tombstone e isolamento do heartbeat genérico",()=>{
 const r=new EntradasRemotas();
 r.receber(0,{...CONTROLE_SOLTO,x:"direita",a:true},true,0);
 r.receber(1,{...CONTROLE_SOLTO,x:"cima"},false,100,true);
 assert.equal(r.ler(0,1201).x,"direita");
 assert.deepEqual(r.ler(1,1301),CONTROLE_SOLTO);
 assert.equal(r.vagaDesconectada(1),false);
 assert.equal(r.ler(0,1600).a,true);
 assert.deepEqual(r.ler(0,1601),CONTROLE_SOLTO);
 assert.equal(r.vagaDesconectada(0),true);
 r.receber(0,{domino:"passar"},false,1602,true);
 assert.deepEqual(r.ler(0,1603),CONTROLE_SOLTO);
 assert.equal(r.vagaDesconectada(0),true);
 r.receber(0,{...CONTROLE_SOLTO,x:"esquerda"},true,1604);
 assert.equal(r.vagaDesconectada(0),false);
 assert.equal(r.ler(0,1605).x,"esquerda");
});

test("nova sala limpa trincos, direção, comandos e vigências antigas",()=>{
  const r=new EntradasRemotas();
  for(let i=1;i<8;i++){r.receber(i,{x:"direita",a:true,b:true,p:true});r.registrarApertos(i,["a"]);r.registrarDirecao(i,"baixo",0,1);}
  r.receber(2,{domino:{peca:"1-2",ponta:"esquerda"}});r.soltar(3);
  r.limpar();
  for(let i=1;i<8;i++)assert.deepEqual(r.ler(i),CONTROLE_SOLTO);
  assert.equal(r.vagaDesconectada(3),false);
});
