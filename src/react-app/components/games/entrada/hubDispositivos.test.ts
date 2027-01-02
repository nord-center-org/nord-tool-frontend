import test from "node:test";
import assert from "node:assert/strict";
import { HubDispositivos, aplicarCurva, aplicarCurvaEixos } from "./hubDispositivos.ts";

const pad = (index: number, id = "Controle X", connected = true) => ({ index, id, connected });

test("zona morta reescala sem salto e as curvas mudam só o meio do curso", () => {
  assert.equal(aplicarCurva(0.1), 0); assert.equal(aplicarCurva(-0.15), 0);
  assert.ok(aplicarCurva(0.16) > 0 && aplicarCurva(0.16) < 0.02);
  for (const c of ["linear", "suave", "forte"] as const) { assert.equal(aplicarCurva(1, 0.15, c), 1); assert.equal(aplicarCurva(-1, 0.15, c), -1); }
  assert.ok(aplicarCurva(0.5, 0.15, "suave") < aplicarCurva(0.5, 0.15, "linear"));
  assert.ok(aplicarCurva(0.5, 0.15, "forte") > aplicarCurva(0.5, 0.15, "linear"));
  assert.equal(aplicarCurva(Number.NaN), 0); assert.equal(aplicarCurva(3), 1);
  const [x, y] = aplicarCurvaEixos(0.12, 0.12); assert.ok(x > 0 && Math.abs(x - y) < 1e-12, "diagonal fora da zona redonda");
  assert.deepEqual(aplicarCurvaEixos(0.05, 0.05), [0, 0]); assert.deepEqual(aplicarCurvaEixos(0, 0), [0, 0]);
});

test("dois controles trocam de ordem sem trocar vagas", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0, "Azul"), pad(1, "Vermelho")]);
  const azul = hub.tokenDoIndice(0)!, vermelho = hub.tokenDoIndice(1)!;
  hub.definirVaga(azul, 0); hub.definirVaga(vermelho, 1);
  hub.atualizar([null, pad(1, "Vermelho")]);
  assert.equal(hub.indiceDoToken(azul), null);
  hub.atualizar([pad(0, "Vermelho"), pad(1, "Azul")]);
  hub.atualizar([pad(0, "Vermelho"), pad(1, "Azul")]);
  assert.equal(hub.vagaDoIndice(1), 0, "o azul voltou no índice 1 e continua na vaga 0");
  assert.equal(hub.tokenDoIndice(1), azul);
});

test("controle único do modelo que cai e volta em outro índice herda token e vaga", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0, "Azul")]);
  const azul = hub.tokenDoIndice(0)!;
  hub.definirVaga(azul, 2);
  hub.atualizar([]);
  hub.atualizar([null, null, pad(2, "Azul")]);
  assert.equal(hub.tokenDoIndice(2), azul); assert.equal(hub.vagaDoIndice(2), 2);
  assert.deepEqual(hub.pendentes(), []);
});

test("dois controles iguais que voltam em ordem trocada ficam sem vaga até alguém apertar um botão", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0), pad(1)]);
  const [a, b] = [hub.tokenDoIndice(0)!, hub.tokenDoIndice(1)!];
  hub.definirVaga(a, 0); hub.definirVaga(b, 1);
  hub.atualizar([]);
  hub.atualizar([pad(0), pad(1)]);
  assert.equal(hub.vagaDoIndice(0), null); assert.equal(hub.vagaDoIndice(1), null);
  assert.equal(hub.pendentes().length, 2);
  assert.equal(hub.vagaDoToken(a), 0, "a vaga antiga não passa para ninguém sozinha");
  hub.definirVaga(hub.tokenDoIndice(1)!, 0);
  assert.equal(hub.vagaDoIndice(1), 0); assert.equal(hub.pendentes().length, 1);
});

test("um igual novo não herda a vaga de quem caiu; um modelo diferente ganha token novo", () => {
  const hub = new HubDispositivos();
  hub.atualizar([pad(0), pad(1)]);
  const [a, b] = [hub.tokenDoIndice(0)!, hub.tokenDoIndice(1)!];
  assert.notEqual(a, b);
  hub.definirVaga(b, 3);
  hub.atualizar([pad(0)]);
  hub.atualizar([pad(0), null, pad(2)]);
  assert.notEqual(hub.tokenDoIndice(2), b); assert.equal(hub.vagaDoIndice(2), null, "pode ser outro controle igual");
  assert.deepEqual(hub.pendentes(), [hub.tokenDoIndice(2)]);
  hub.atualizar([pad(0), null, pad(2), pad(3, "Outro")]);
  assert.ok(![a, b].includes(hub.tokenDoIndice(3)!));
  assert.deepEqual(hub.pendentes(), [hub.tokenDoIndice(2)], "modelo novo não fica pendente");
  hub.definirVaga(hub.tokenDoIndice(3)!, 3);
  assert.equal(hub.vagaDoToken(b), null, "uma vaga tem um controle só");
  assert.equal(hub.conectados().length, 3);
});

test("eixo ou preferência inválida não vira NaN", () => {
  assert.deepEqual(aplicarCurvaEixos(Infinity, 0.5), [0, aplicarCurva(0.5)], "o eixo inválido vira 0 e o outro segue");
  for (const [x, y] of [[Infinity, 0.5], [Number.NaN, 0.9], [-Infinity, -Infinity], [0.7, Number.NaN]]) {
    const r = aplicarCurvaEixos(x, y);
    assert.ok(r.every(Number.isFinite), `${x},${y} deu ${r}`);
    assert.ok(Math.hypot(...r) <= 1 + 1e-12);
  }
  assert.equal(aplicarCurva(0.5, Number.NaN), aplicarCurva(0.5), "zona morta inválida volta ao padrão");
  assert.equal(aplicarCurva(0.5, 0.15, "turbo" as never), aplicarCurva(0.5, 0.15, "linear"), "curva desconhecida vira linear");
  assert.ok(Number.isFinite(aplicarCurvaEixos(0.8, 0.1, Infinity, "suave")[0]));
});

test("reconexão no mesmo índice muda geração sem trocar token ou vaga", () => {
  const h=new HubDispositivos(); h.atualizar([pad(0,"A"),pad(1,"B")]);
  const t=h.tokenDoIndice(0)!, outro=h.tokenDoIndice(1)!; h.definirVaga(t,0);h.definirVaga(outro,1);
  const c=h.conexaoDoIndice(0), d=h.conexaoDoIndice(1);
  h.atualizar([pad(0,"A"),pad(1,"B")]); assert.equal(h.conexaoDoIndice(0),c);
  h.desconectar(0,"A");h.atualizar([pad(0,"A"),pad(1,"B")]);
  assert.notEqual(h.conexaoDoIndice(0),c);assert.equal(h.tokenDoIndice(0),t);assert.equal(h.vagaDoIndice(0),0);
  assert.equal(h.conexaoDoIndice(1),d);assert.equal(h.vagaDoIndice(1),1);
  h.atualizar([pad(0,"B"),pad(1,"A")]);assert.equal(h.vagaDoIndice(0),1);assert.equal(h.vagaDoIndice(1),0);
});
test("reconexão ambígua não emite lease de entrada até reivindicação inequívoca",()=>{
 const h=new HubDispositivos();h.atualizar([pad(0),pad(1)]);
 const t=h.tokenDoIndice(0)!,c=h.conexaoDoIndice(0);h.definirVaga(t,0);
 h.atualizar([]);h.atualizar([pad(0),pad(1)]);
 assert.equal(h.conexaoDoIndice(0),null);assert.equal(h.conexaoDoIndice(1),null);
 assert.equal(h.reivindicar(t,h.tokenDoIndice(1)!),true);
 assert.notEqual(h.conexaoDoIndice(1),c);assert.equal(h.tokenDoIndice(1),t);assert.equal(h.vagaDoIndice(1),0);
 assert.equal(h.conexaoDoIndice(0),null);
});

test("mudança de layout sem desconexão reabilita leitura só após neutro, preservando identidade",()=>{
  const h=new HubDispositivos(),p={...pad(0,"A"),mapping:"standard",axes:[0,0,0,0],buttons:[0,0,0]};
  h.atualizar([p]);const t=h.tokenDoIndice(0)!,c=h.conexaoDoIndice(0);h.definirVaga(t,0);
  h.atualizar([{...p,mapping:"",axes:[0,0,0,0,0,0]}]);
  assert.equal(h.tokenDoIndice(0),t);assert.equal(h.vagaDoIndice(0),0);assert.notEqual(h.conexaoDoIndice(0),c);
});
