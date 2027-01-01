import { test } from "node:test";
import assert from "node:assert/strict";
import { MisturadorEntradas, NordInput, direcaoDeEixos, type Meio } from "./nordInput.ts";

test("os quatro meios dão a mesma entrada para o mesmo gesto", () => {
  const meios: Meio[] = ["teclado", "controle", "toque", "celular"];
  const saidas = meios.map(meio => {
    const m = new MisturadorEntradas();
    if (meio === "teclado") m.receber({ meio, em: 0, direcao: "direita", a: true });
    else m.receber({ meio, em: 0, eixoX: 0.9, eixoY: 0.1, a: true });
    const { direcao, a, b } = m.ler(10);
    return { direcao, a, b };
  });
  for (const s of saidas) assert.deepEqual(s, { direcao: "direita", a: true, b: false });
});

test("teclado e celular na mesma vaga somam botões, e os eixos são do que mexeu por último", () => {
  const m = new MisturadorEntradas();
  m.receber({ meio: "teclado", em: 0, a: true });
  m.receber({ meio: "celular", em: 5, eixoX: 0, eixoY: -1, b: true });
  const e = m.ler(10);
  assert.equal(e.a, true);
  assert.equal(e.b, true);
  assert.equal(e.direcao, "cima");
  assert.equal(e.meio, "celular");
});

test("meio que parou de mandar some e não deixa botão preso", () => {
  const m = new MisturadorEntradas(250);
  m.receber({ meio: "celular", em: 0, a: true, eixoX: 1, eixoY: 0 });
  assert.equal(m.ler(100).a, true);
  const depois = m.ler(400);
  assert.equal(depois.a, false);
  assert.equal(depois.direcao, null);
  assert.equal(depois.meio, null);
});

test("leitura atrasada não volta no tempo, e pausa só dispara no aperto", () => {
  const m = new MisturadorEntradas();
  m.receber({ meio: "controle", em: 50, a: false });
  m.receber({ meio: "controle", em: 20, a: true });
  assert.equal(m.ler(60).a, false);
  m.receber({ meio: "controle", em: 70, pausa: true });
  assert.equal(m.ler(71).pausaApertada, true);
  m.receber({ meio: "controle", em: 80, pausa: true });
  assert.equal(m.ler(81).pausaApertada, false);
});

test("diagonal não fica trocando de lado e a zona morta zera", () => {
  assert.equal(direcaoDeEixos(0.1, 0.1), null);
  assert.equal(direcaoDeEixos(0.7, 0.66, 0.25, "baixo"), "baixo");
  assert.equal(direcaoDeEixos(0.7, 0.66, 0.25, null), "direita");
  assert.equal(direcaoDeEixos(-0.2, -0.9), "cima");
});

test("NordInput separa as vagas e esquece um meio desconectado", () => {
  const n = new NordInput();
  n.receber(0, { meio: "controle", em: 0, a: true });
  n.receber(1, { meio: "celular", em: 0, b: true });
  assert.equal(n.ler(0, 10).a, true);
  assert.equal(n.ler(0, 10).b, false);
  assert.equal(n.ler(1, 10).b, true);
  n.esquecer(0, "controle");
  assert.equal(n.ler(0, 10).a, false);
  assert.equal(n.ler(7, 10).meio, null);
});

test("desvio de analógico parado não rouba o comando do teclado", () => {
  const m = new MisturadorEntradas();
  m.receber({ meio: "teclado", em: 0, direcao: "direita" });
  m.receber({ meio: "controle", em: 10, eixoX: 0.01, eixoY: -0.02 });
  const e = m.ler(11);
  assert.equal(e.direcao, "direita");
  assert.equal(e.meio, "teclado");
  assert.equal(e.eixoX, undefined);
});

test("quando o controle solta, o toque que continua mexendo volta a comandar", () => {
  const m = new MisturadorEntradas();
  m.receber({ meio: "toque", em: 0, eixoX: 0, eixoY: 0.8 });
  m.receber({ meio: "controle", em: 10, eixoX: 1, eixoY: 0 });
  assert.equal(m.ler(11).direcao, "direita");
  m.receber({ meio: "controle", em: 20, eixoX: 0, eixoY: 0 });
  const e = m.ler(21);
  assert.equal(e.direcao, "baixo");
  assert.equal(e.meio, "toque");
});

test("eixo NaN ou infinito vira neutro, e valor acima de 1 é cortado", () => {
  const m = new MisturadorEntradas();
  m.receber({ meio: "celular", em: 0, eixoX: Number.NaN, eixoY: Number.POSITIVE_INFINITY });
  const e = m.ler(1);
  assert.equal(e.direcao, null);
  assert.equal(e.eixoX, undefined);
  m.receber({ meio: "celular", em: 2, eixoX: 5, eixoY: 0 });
  assert.equal(m.ler(3).eixoX, 1);
});

test("fonte normalizada conserva zona morta ja aplicada e direcao digital",()=>{
 const n=new NordInput();n.receber(0,{meio:"controle",em:5,direcao:"direita",eixoX:.1,eixoY:0,normalizada:true});
 assert.equal(n.ler(0,6).eixoX,.1);assert.equal(n.ler(0,6).direcao,"direita");
 n.receber(0,{meio:"controle",em:7,direcao:null,eixoX:0,eixoY:0,normalizada:true});assert.equal(n.ler(0,7).direcao,null);
});
test("digital legado sem eixo conserva fallback; vetor zero explicito continua zero",()=>{
 const n=new NordInput();n.receber(2,{meio:"celular",em:0,direcao:"direita",normalizada:true});
 assert.equal(n.ler(2,1).direcao,"direita");assert.equal(n.ler(2,1).eixoX,undefined);
 n.receber(2,{meio:"celular",em:2,direcao:"direita",eixoX:0,eixoY:0,normalizada:true});assert.equal(n.ler(2,3).eixoX,0);assert.equal(n.ler(2,3).eixoY,0);
});