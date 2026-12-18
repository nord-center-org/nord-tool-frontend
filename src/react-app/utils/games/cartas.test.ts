import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AVISO_PASSOS, avisar, baralhoCompleto, comprarNaVez, escolherCor, executarAcaoDiretaUno, jogar, jogarLote, loteDeNumero, novaPartidaCartas, passoCartas, podeJogar, podeJogarLote, pontosCartas, topo,
  type EstadoCartas,
} from "./cartas.ts";

const P = { direcao: null, a: false, b: false } as const;
const andar = (e: EstadoCartas, n: number) => { for (let i = 0; i < n; i++) passoCartas(e, e.jogadores.map(() => P)); };
const pronto = (e: EstadoCartas) => { while (e.passo < e.esperaAte) andar(e, 1); };
/** Põe a mesa num estado conhecido: topo, cor e mãos. */
function mesa(e: EstadoCartas, t: string, maos: string[][]) {
  e.descarte = [t];
  e.corAtual = t[0] as "r";
  maos.forEach((m, i) => { e.jogadores[i].mao = [...m]; });
  e.vez = 0;
  e.inicioVez = e.passo;
  e.etapa = "jogar";
  e.acumulado = 0;
  e.sentido = 1;
  pronto(e);
}

test("baralho de 108 e mãos de 7 (5 no Rápido); mesa começa com número", () => {
  assert.equal(baralhoCompleto().length, 108);
  const e = novaPartidaCartas({ modo: "classico", semente: 1, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });
  assert.ok(e.jogadores.every(j => j.mao.length === 7));
  assert.match(topo(e), /^[rgby]\d$/);
  const r = novaPartidaCartas({ modo: "rapido", semente: 1, jogadores: [{ bot: null }, { bot: null }] });
  assert.ok(r.jogadores.every(j => j.mao.length === 5));
  const s = novaPartidaCartas({ modo: "classico", semente: 1, jogadores: [{ bot: null }] });
  assert.equal(s.jogadores.length, 2, "sozinho: apenas o adversário necessário");
  assert.equal(s.jogadores[1].interno, true);
});

test("cor, número ou símbolo; +4 só sem carta da cor", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 2, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r5", [["g5", "b7", "w+4", "r1"], ["y1"]]);
  const j = e.jogadores[0];
  assert.equal(podeJogar(e, j, "g5"), true);
  assert.equal(podeJogar(e, j, "r1"), true);
  assert.equal(podeJogar(e, j, "b7"), false);
  assert.equal(podeJogar(e, j, "w+4"), false, "tem vermelho na mão");
  assert.equal(jogar(e, 0, "b7"), false);
});

test("Pular, Inverter e +2 no Clássico", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 3, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });
  mesa(e, "r5", [["rP", "g1"], ["y1", "y2"], ["b1", "b2"]]);
  jogar(e, 0, "rP");
  assert.equal(e.vez, 2, "o 1 perdeu a vez");
  mesa(e, "r5", [["rI", "g1"], ["y1", "y2"], ["b1", "b2"]]);
  jogar(e, 0, "rI");
  assert.equal(e.sentido, -1);
  assert.equal(e.vez, 2);
  mesa(e, "r5", [["r+2", "g1"], ["y1", "y2"], ["b1", "b2"]]);
  jogar(e, 0, "r+2");
  assert.equal(e.jogadores[1].mao.length, 4);
  assert.equal(e.vez, 2);
});

test("coringa pede a cor; comprar pode jogar a comprada", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 4, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r5", [["wC", "g1"], ["y1", "y2"]]);
  jogar(e, 0, "wC");
  assert.equal(e.etapa, "cor");
  escolherCor(e, 0, "g");
  assert.equal(e.corAtual, "g");
  assert.equal(e.vez, 1);
  mesa(e, "r5", [["g1", "g2"], ["y1"]]);
  e.monte.push("r9");
  comprarNaVez(e, 0);
  assert.equal(e.etapa, "comprada");
  assert.equal(jogar(e, 0, "r9"), true);
});

test("ÚLTIMA!: avisar a tempo evita a compra; esquecer compra 2", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 5, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r5", [["r1", "g1"], ["y1", "y2", "y3"]]);
  jogar(e, 0, "r1");
  andar(e, AVISO_PASSOS + 1);
  assert.equal(e.jogadores[0].mao.length, 3, "esqueceu: comprou 2");
  mesa(e, "r5", [["r1", "g1"], ["y1", "y2", "y3"]]);
  avisar(e, 0);
  jogar(e, 0, "r1");
  andar(e, AVISO_PASSOS + 1);
  assert.equal(e.jogadores[0].mao.length, 1);
});

test("Empilhamento Caótico: +2 acumula; 7 troca com quem tem menos; 0 gira as mãos", () => {
  const e = novaPartidaCartas({ modo: "caotico", semente: 6, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });
  mesa(e, "r5", [["r+2", "g1"], ["y+2", "y1"], ["b1", "b2"]]);
  jogar(e, 0, "r+2");
  assert.equal(e.acumulado, 2);
  pronto(e);
  jogar(e, 1, "y+2");
  assert.equal(e.acumulado, 4);
  pronto(e);
  comprarNaVez(e, 2);
  assert.equal(e.jogadores[2].mao.length, 6);
  assert.equal(e.acumulado, 0);
  mesa(e, "r5", [["r7", "g1", "g2", "g3"], ["y1"], ["b1", "b2"]]);
  avisar(e, 1);
  jogar(e, 0, "r7");
  assert.deepEqual(e.jogadores[0].mao, ["y1"]);
  assert.equal(e.jogadores[1].mao.length, 3);
  mesa(e, "r5", [["r0", "g1"], ["y1"], ["b1", "b2"]]);
  jogar(e, 0, "r0");
  assert.deepEqual(e.jogadores[1].mao, ["g1"]);
  assert.deepEqual(e.jogadores[2].mao, ["y1"]);
});

test("bots jogam até alguém zerar; vencedor leva os pontos dos rivais", () => {
  for (const modo of ["classico", "caotico", "rapido"] as const) {
    const e = novaPartidaCartas({ modo, semente: 7, jogadores: Array.from({ length: 8 }, (_v, i) => ({ bot: (["facil", "medio", "dificil"] as const)[i % 3] })) });
    for (let i = 0; i < 400000 && !e.terminado; i++) passoCartas(e, []);
    assert.ok(e.terminado, modo);
    assert.equal(e.jogadores[e.vencedor!].mao.length, 0);
    const p = pontosCartas(e);
    assert.ok(p[e.vencedor!] > 0 && p.filter(x => x > 0).length === 1);
    const total = 108;
    assert.equal(e.monte.length + e.descarte.length + e.jogadores.reduce((s, j) => s + j.mao.length, 0), total, "nenhuma carta some");
  }
});


test("CPU aguarda a animação anterior e depois pensa; se comprar carta jogável pensa de novo", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 8, jogadores: [{ bot: null }, { bot: "medio" }] });
  mesa(e, "r5", [["r1", "g2"], ["b2", "b3"]]);
  e.monte.push("r9");
  assert.ok(jogar(e, 0, "r1"));
  const antesDaCompra = e.pensamentoBot!;
  assert.equal(antesDaCompra.etapa, "vez");
  assert.equal(antesDaCompra.inicio, e.esperaAte, "pensamento começa depois do movimento da carta anterior");
  assert.ok(antesDaCompra.fim - antesDaCompra.inicio >= 48 && antesDaCompra.fim - antesDaCompra.inicio <= 132);
  andar(e, antesDaCompra.fim - 1 - e.passo);
  assert.equal(e.etapa, "jogar");
  andar(e, 1);
  assert.equal(e.etapa, "comprada");
  assert.equal(topo(e), "r1");
  const depoisDaCompra = e.pensamentoBot!;
  assert.equal(depoisDaCompra.etapa, "comprada");
  assert.equal(depoisDaCompra.inicio, e.passo);
  assert.ok(depoisDaCompra.fim - depoisDaCompra.inicio >= 34 && depoisDaCompra.fim - depoisDaCompra.inicio <= 48);
  andar(e, depoisDaCompra.fim - 1 - e.passo);
  assert.equal(topo(e), "r1");
  andar(e, 1);
  assert.equal(topo(e), "r9");
  assert.equal(e.vez, 0);
  assert.equal(e.pensamentoBot, null);
  assert.equal(e.tempoVez, 1200);
});

test("pensamento serializável não depende das cartas ocultas nem usa o RNG da partida", () => {
  const gerar = (mao: string[], curto: boolean) => {
    const e = novaPartidaCartas({ modo: "classico", semente: 11, jogadores: [{ bot: null }, { bot: "medio" }] });
    mesa(e, "r5", [curto ? ["r1", "g2"] : ["r1", "g2", "y9", "b3"], mao]);
    e.sorteio = () => { throw new Error("Agendar não pode consumir o RNG de jogo"); };
    assert.ok(jogar(e, 0, "r1"));
    return e.pensamentoBot;
  };
  const livre = gerar(["g5", "b9", "w+4"], false);
  const pressionado = gerar(["g5", "b9", "w+4"], true);
  assert.ok(livre && pressionado);
  assert.equal(pressionado.fim - livre.fim, 10);
  assert.deepEqual(pressionado, gerar(["r3", "r2", "r4"], true));
  assert.deepEqual(JSON.parse(JSON.stringify(pressionado)), pressionado);
});

test("com quatro jogadores segue depois do primeiro, classifica todos e emite fim uma vez", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 12, jogadores: Array.from({ length: 4 }, () => ({ bot: null })) });
  mesa(e, "r5", [["r2"], ["r3"], ["r4"], ["r9"]]);
  assert.ok(jogar(e, 0, "r2"));
  assert.deepEqual(e.ordemChegada, [0]);
  assert.equal(e.vencedor, 0);
  assert.equal(e.terminado, false);
  assert.equal(e.eventos.filter(x => x.tipo === "fim").length, 0);
  assert.deepEqual(pontosCartas(e), [16, 0, 0, 0]);
  pronto(e);
  assert.ok(jogar(e, 1, "r3"));
  assert.deepEqual(e.ordemChegada, [0, 1]);
  assert.equal(e.terminado, false);
  pronto(e);
  assert.ok(jogar(e, 2, "r4"));
  assert.deepEqual(e.ordemChegada, [0, 1, 2, 3]);
  assert.deepEqual(pontosCartas(e), [16, 0, 0, 0], "primeiro conserva a pontuação na hora em que bateu");
  assert.equal(e.terminado, true);
  assert.deepEqual(e.eventos.filter(x => x.tipo === "fim"), [{ tipo: "fim", vencedor: 0 }]);
  andar(e, 1);
  assert.deepEqual(e.eventos, []);
});

test("com dois jogadores o restante recebe a última colocação", () => {
  const e = novaPartidaCartas({ modo: "rapido", semente: 13, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r5", [["r2"], ["r3", "b9"]]);
  assert.ok(jogar(e, 0, "r2"));
  assert.equal(e.tempoVez, 480);
  assert.deepEqual(e.ordemChegada, [0, 1]);
  assert.equal(e.terminado, true);
});

test("Pular, +2 e Inverter não passam turno nem compram para jogador já classificado", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 14, jogadores: Array.from({ length: 4 }, () => ({ bot: null })) });
  mesa(e, "r5", [["r1"], ["r4", "b5"], ["rP", "y6"], ["r+2", "rI", "g4"]]);
  assert.ok(jogar(e, 0, "r1"));
  pronto(e);
  assert.ok(jogar(e, 1, "r4"));
  pronto(e);
  assert.ok(jogar(e, 2, "rP"));
  assert.equal(e.vez, 1, "pula o 3 e ignora o primeiro colocado");
  assert.equal(e.jogadores[0].mao.length, 0);

  // A outra volta, com +2 da última posição, também ignora o primeiro colocado.
  e.vez = 3;
  pronto(e);
  assert.ok(jogar(e, 3, "r+2"));
  assert.equal(e.jogadores[1].mao.length, 3);
  assert.equal(e.jogadores[0].mao.length, 0);
  assert.equal(e.vez, 2);

  e.vez = 3;
  pronto(e);
  assert.ok(jogar(e, 3, "rI"));
  assert.equal(e.sentido, -1);
  assert.equal(e.vez, 2);
  assert.deepEqual(e.ordemChegada, [0]);
});

test("no Caótico, 7 e 0 movem somente as mãos de quem ainda disputa", () => {
  const e = novaPartidaCartas({ modo: "caotico", semente: 15, jogadores: Array.from({ length: 4 }, () => ({ bot: null })) });
  mesa(e, "r5", [["r1"], ["r7", "g1", "g2"], ["y1"], ["b7", "r0"]]);
  assert.ok(jogar(e, 0, "r1"));
  pronto(e);
  assert.ok(jogar(e, 1, "r7"));
  assert.deepEqual(e.jogadores[1].mao, ["y1"]);
  assert.deepEqual(e.jogadores[2].mao, ["g1", "g2"]);
  e.vez = 3;
  pronto(e);
  assert.ok(jogar(e, 3, "r0"));
  assert.deepEqual(e.jogadores[0].mao, []);
  assert.deepEqual(e.jogadores[1].mao, ["b7"]);
  assert.deepEqual(e.jogadores[2].mao, ["y1"]);
  assert.deepEqual(e.jogadores[3].mao, ["g1", "g2"]);
  assert.deepEqual(e.ordemChegada, [0]);
});


test("comando direto joga o índice tocado, mas não repete toque antigo no turno seguinte", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 3, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r5", [["r2", "g5", "b7"], ["y1", "y2"]]);
  const turno = e.inicioVez;
  passoCartas(e, [P, P], { tipo: "carta", turno, etapa: "jogar", jogador: 0, indice: 1, carta: "g5" });
  assert.equal(topo(e), "g5");
  assert.deepEqual(e.jogadores[0].mao, ["r2", "b7"]);
  passoCartas(e, [P, P], { tipo: "comprar", turno, etapa: "jogar", jogador: 0 });
  assert.deepEqual(e.jogadores[0].mao, ["r2", "b7"]);
});

test("o toque controla compra, cor do coringa e aviso de última carta sem teclado", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 5, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "r2", [["wC", "b7"], ["y1", "y2"]]);
  passoCartas(e, [P, P], { tipo: "uno", jogador: 0 });
  assert.equal(e.jogadores[0].avisou, true);
  passoCartas(e, [P, P], { tipo: "carta", turno: e.inicioVez, etapa: "jogar", jogador: 0, indice: 0, carta: "wC" });
  assert.equal(e.etapa, "cor");
  passoCartas(e, [P, P], { tipo: "cor", turno: e.inicioVez, etapa: "cor", jogador: 0, cor: "y" });
  assert.equal(e.corAtual, "y");
  pronto(e);
  passoCartas(e, [P, P], { tipo: "comprar", turno: e.inicioVez, etapa: "jogar", jogador: 1 });
  assert.equal(e.jogadores[1].mao.length, 3);
});

test("lote aceita números iguais de cores diferentes; só a primeira precisa casar", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 14, jogadores: Array.from({ length: 3 }, () => ({ bot: null })) });
  mesa(e, "r5", [["r3", "g3", "g3", "b3", "b1"], ["r1"], ["y1"]]);
  e.eventos = [];
  assert.ok(podeJogarLote(e, 0, ["r3", "g3", "g3", "b3"]));
  assert.ok(jogarLote(e, 0, ["r3", "g3", "g3", "b3"]));
  assert.deepEqual(e.descarte, ["r5", "r3", "g3", "g3", "b3"]);
  assert.deepEqual(e.jogadores[0].mao, ["b1"]);
  assert.equal(e.corAtual, "b");
  assert.equal(e.jogadores[0].avisoAte, e.passo + AVISO_PASSOS);
  assert.equal(e.vez, 1);
  assert.equal(e.esperaAte - e.passo, 41);
  assert.deepEqual(e.eventos.map(x => x.tipo), ["jogou", "jogou", "jogou", "jogou", "vez"]);
  avisar(e, 0);
  andar(e, AVISO_PASSOS + 1);
  assert.equal(e.jogadores[0].mao.length, 1);
});

test("lote inválido não perde cartas nem muda a vez", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 15, jogadores: [{ bot: null }, { bot: null }] });
  const mao = ["r3", "g3", "b5", "rP", "gP"];
  mesa(e, "r5", [mao, ["y1"]]);
  const antes = structuredClone(e.eventos);
  for (const cartas of [["g3", "r3"], ["r3", "b5"], ["r3", "g3", "g3"], ["rP", "gP"], ["r3"], ["r3", "y3"]]) {
    assert.equal(podeJogarLote(e, 0, cartas), false, cartas.join());
    assert.equal(jogarLote(e, 0, cartas), false, cartas.join());
  }
  e.acumulado = 2;
  assert.equal(jogarLote(e, 0, ["r3", "g3"]), false);
  e.acumulado = 0;
  e.etapa = "comprada";
  assert.equal(jogarLote(e, 0, ["r3", "g3"]), false);
  e.etapa = "cor";
  assert.equal(jogarLote(e, 0, ["r3", "g3"]), false);
  assert.equal(e.vez, 0);
  assert.deepEqual(e.jogadores[0].mao, mao);
  assert.deepEqual(e.descarte, ["r5"]);
  assert.deepEqual(e.eventos, antes);
});

test("toque em lote respeita o turno, classifica o primeiro e não termina a rodada", () => {
  const e = novaPartidaCartas({ modo: "rapido", semente: 16, jogadores: Array.from({ length: 3 }, () => ({ bot: null })) });
  mesa(e, "r5", [["r3", "g3"], ["g1"], ["y6"]]);
  const acao = { jogador: 0, turno: e.inicioVez, etapa: "jogar", tipo: "lote", cartas: ["r3", "g3"] } as const;
  executarAcaoDiretaUno(e, { ...acao, cartas: [...acao.cartas], turno: acao.turno - 1 });
  assert.equal(e.descarte.length, 1);
  executarAcaoDiretaUno(e, { ...acao, cartas: [...acao.cartas] });
  assert.equal(e.terminado, false);
  assert.deepEqual(e.ordemChegada, [0]);
  assert.equal(e.vencedor, 0);
  assert.equal(e.pontosPrimeiro, 7);
  assert.equal(e.jogadores[0].avisoAte, null);
  assert.equal(e.vez, 1);
  executarAcaoDiretaUno(e, { ...acao, cartas: [...acao.cartas] });
  assert.equal(e.descarte.length, 3);
});

test("Caótico mantém 0 e 7 como jogadas individuais", () => {
  const e = novaPartidaCartas({ modo: "caotico", semente: 17, jogadores: [{ bot: null }, { bot: null }, { bot: null }] });
  mesa(e, "r5", [["r0", "g0", "r7", "b7"], ["y2"], ["b9"]]);
  assert.equal(jogarLote(e, 0, ["r0", "g0"]), false);
  assert.equal(jogarLote(e, 0, ["r7", "b7"]), false);
  assert.equal(jogar(e, 0, "r0"), true);
  assert.ok(e.eventos.some(x => x.tipo === "girou"));
});

test("↓ marca uma carta por vez; A descarta só as marcadas, na ordem escolhida", () => {
  const gerar = () => {
    const e = novaPartidaCartas({ modo: "classico", semente: 18, jogadores: [{ bot: null }, { bot: null }] });
    mesa(e, "g5", [["r3", "g3", "b3", "b1"], ["y2"]]);
    e.jogadores[0].sel = 1;
    return e;
  };
  const e = gerar();
  const j = e.jogadores[0];
  assert.deepEqual(loteDeNumero(e, 0, 0), [], "vermelho não casa com o topo verde 5");
  assert.deepEqual(loteDeNumero(e, 0, 1), ["g3", "r3", "b3"]);
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.deepEqual(j.selecaoLote, [1]);
  assert.deepEqual(e.descarte, ["g5"], "marcar não joga");
  for (let i = 0; i < 30; i++) passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.deepEqual(j.selecaoLote, [1], "segurar não desmarca");
  passoCartas(e, [{ ...P, direcao: "direita" }]);
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.deepEqual(j.selecaoLote, [1, 2]);
  passoCartas(e, [{ ...P, a: true }]);
  assert.deepEqual(e.descarte, ["g5", "g3", "b3"]);
  assert.deepEqual(j.mao, ["r3", "b1"], "a terceira carta de mesmo número não foi marcada");
  assert.equal(j.selecaoLote, undefined);
  assert.equal(e.vez, 1);

  const unico = gerar();
  passoCartas(unico, [{ ...P, a: true }]);
  assert.deepEqual(unico.descarte, ["g5", "g3"]);
  assert.equal(unico.vez, 1);
});

test("B cancela marcas sem comprar e mão alterada limpa a seleção", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 20, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "g5", [["r3", "g3", "b3"], ["y2"]]);
  const j = e.jogadores[0];
  j.sel = 1;
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  passoCartas(e, [{ ...P, b: true }]);
  assert.deepEqual(j.mao, ["r3", "g3", "b3"]);
  assert.equal(j.selecaoLote, undefined);
  assert.equal(e.vez, 0);
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.deepEqual(j.selecaoLote, [1]);
  e.monte.push("g9");
  comprarNaVez(e, 0);
  assert.equal(j.selecaoLote, undefined);
  assert.equal(e.etapa, "comprada");
});

test("desmarcar a única âncora válida invalida as outras cores", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 20, jogadores: [{ bot: null }, { bot: null }] });
  mesa(e, "g5", [["g3", "r3", "b3"], ["y2"]]);
  e.jogadores[0].sel = 0;
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  passoCartas(e, [{ ...P, direcao: "direita" }]);
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.deepEqual(e.jogadores[0].selecaoLote, [0, 1]);
  passoCartas(e, [{ ...P, direcao: "esquerda" }]);
  passoCartas(e, [{ ...P, direcao: "baixo" }]);
  assert.equal(e.jogadores[0].selecaoLote, undefined);
  assert.deepEqual(e.descarte, ["g5"]);
});

test("CPU pode juntar os números sem perder o aviso de última carta", () => {
  const e = novaPartidaCartas({ modo: "classico", semente: 19, jogadores: [{ bot: "medio" }, { bot: null }] });
  mesa(e, "r5", [["r3", "g3", "b1"], ["y2", "y4"]]);
  e.pensamentoBot = { inicio: 0, fim: 1, etapa: "vez" };
  e.sorteio = () => 0.99;
  andar(e, 1);
  assert.deepEqual(e.descarte, ["r5", "r3", "g3"]);
  assert.deepEqual(e.jogadores[0].mao, ["b1"]);
  assert.equal(e.jogadores[0].avisou, true);
  assert.equal(e.jogadores[0].avisoAte, null);
  assert.ok(e.eventos.some(x => x.tipo === "virada"));
});
