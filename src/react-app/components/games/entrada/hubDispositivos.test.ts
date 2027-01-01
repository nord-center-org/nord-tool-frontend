import test from "node:test";
import assert from "node:assert/strict";
import { HubDispositivos, RoteadorDispositivos, aplicarCurva, aplicarCurvaEixos } from "./hubDispositivos.ts";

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

test("roteador nao troca as duas vagas nem entrega seus controles ao local automatico",()=>{
 const r=new RoteadorDispositivos(),pad=(index:number,id:string)=>({index,id,connected:true}),pedidos=[{vaga:1,indice:0},{vaga:2,indice:1}];
 r.atualizar([pad(0,"A"),pad(1,"B"),pad(2,"Local")],pedidos);assert.equal(r.escolherAutomatico("",i=>i[0]??null),2);assert.equal(r.indice(1),0);assert.equal(r.indice(2),1);
 r.atualizar([pad(0,"B"),pad(1,"Local"),pad(2,"A")],pedidos);assert.equal(r.indice(1),2);assert.equal(r.indice(2),0);assert.equal(r.escolherAutomatico("",i=>i[0]??null),1);
 r.atualizar([pad(0,"B"),pad(1,"Local"),pad(2,"Outro")],pedidos);assert.equal(r.indice(1),null);assert.equal(r.indice(2),0);assert.equal(r.escolherAutomatico("",i=>i[0]??null),1);assert.deepEqual(r.estado().desconectadas,[1]);
 const t=r.estado().disponiveis[0].token;assert.equal(r.reatribuir(1,t),true);assert.equal(r.indice(1),2);assert.equal(r.reatribuir(2,t),false);
});
test("dois controles identicos depois de desconexao nunca ocupam vaga antiga automaticamente",()=>{
 const r=new RoteadorDispositivos(),pedidos=[{vaga:1,indice:0},{vaga:2,indice:1}],pad=(index:number)=>({index,id:"Igual",connected:true});r.atualizar([pad(0),pad(1)],pedidos);r.atualizar([],pedidos);r.atualizar([pad(1),pad(0)],pedidos);
 assert.equal(r.indice(1),null);assert.equal(r.indice(2),null);assert.equal(r.escolherAutomatico("",i=>i[0]??null),null);const [a,b]=r.estado().disponiveis;assert.ok(a.pendente&&b.pendente);assert.equal(r.reatribuir(1,a.token),true);assert.equal(r.reatribuir(2,a.token),false);assert.equal(r.reatribuir(2,b.token),true);
});
test("encerrar origem local libera controle automatico sem perder vagas dedicadas",()=>{const r=new RoteadorDispositivos();r.atualizar([{index:0,id:"A",connected:true},{index:1,id:"B",connected:true}],[{vaga:1,indice:1}]);assert.equal(r.escolherAutomatico("",i=>i[0]??null),0);r.liberarAutomatico();const a=r.hub.tokenDoIndice(0)!;assert.equal(r.tokenOcupado(a),false);assert.equal(r.indice(1),1);});

test("evento de desconexao entre amostras impede heranca ambigua no mesmo indice",()=>{
 const r=new RoteadorDispositivos(),p=[{vaga:1,indice:0},{vaga:2,indice:1}],a={index:0,id:"Igual",connected:true},b={index:1,id:"Igual",connected:true};r.atualizar([a,b],p);r.hub.desconectar(0,"Igual");r.atualizar([a,b],p);assert.equal(r.indice(1),null);assert.equal(r.indice(2),1);assert.equal(r.estado().disponiveis.length,1);assert.ok(r.estado().disponiveis[0].pendente);assert.equal(r.reatribuir(1,r.estado().disponiveis[0].token),true);assert.equal(r.indice(1),0);
});
