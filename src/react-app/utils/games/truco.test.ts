import test from "node:test";
import assert from "node:assert/strict";
import {
  aplicarAcaoTruco, criarBaralhoTruco, criarEstadoTruco, forcaCartaTruco,
  proximaManilha, proximaMaoTruco, timeDoJogador, quadroTrucoPrivado, sortearIndiceTrucoSeguro, type CartaTruco,
} from "./truco.ts";

test("o baralho tem 40 cartas únicas", () => {
  const baralho = criarBaralhoTruco();
  assert.equal(baralho.length, 40);
  assert.equal(new Set(baralho.map(c => c.id)).size, 40);
});

test("vira determina a próxima manilha e volta de 3 para 4", () => {
  assert.equal(proximaManilha({ valor: "7", naipe: "ouros", id: "v" }), "Q");
  assert.equal(proximaManilha({ valor: "3", naipe: "ouros", id: "v" }), "4");
});

test("manilhas paulistas vencem cartas comuns e desempate usa naipe", () => {
  const setePaus: CartaTruco = { valor: "7", naipe: "paus", id: "7-paus" };
  const seteOuros: CartaTruco = { valor: "7", naipe: "ouros", id: "7-ouros" };
  const tresPaus: CartaTruco = { valor: "3", naipe: "paus", id: "3-paus" };
  assert.ok(forcaCartaTruco(setePaus, "paulista", "7") > forcaCartaTruco(tresPaus, "paulista", "7"));
  assert.ok(forcaCartaTruco(setePaus, "paulista", "7") > forcaCartaTruco(seteOuros, "paulista", "7"));
});

test("manilhas fixas mineiras têm força superior", () => {
  const quatroPaus: CartaTruco = { valor: "4", naipe: "paus", id: "4-paus" };
  const tresPaus: CartaTruco = { valor: "3", naipe: "paus", id: "3-paus" };
  assert.ok(forcaCartaTruco(quatroPaus, "mineiro", "5") > forcaCartaTruco(tresPaus, "mineiro", "5"));
});

test("seed repete distribuição e forma duplas cruzadas", () => {
  const a = criarEstadoTruco({ semente: 321, jogadores: 4 });
  const b = criarEstadoTruco({ semente: 321, jogadores: 4 });
  assert.deepEqual(a.maos, b.maos);
  assert.ok(a.maos.every(m => m.length === 3));
  assert.deepEqual([0, 1, 2, 3].map(i => timeDoJogador(i, 4)), [0, 1, 0, 1]);
  assert.equal(new Set(a.maos.flat().map(c => c.id)).size, 12);
});

test("ação fora da vez não altera estado", () => {
  const e = criarEstadoTruco({ semente: 7, jogadores: 2 });
  const result = aplicarAcaoTruco(e, { tipo: "jogar", jogador: (e.proximo + 1) % 2, indice: 0 });
  assert.equal(result, e);
});

test("jogar remove uma carta, avança a vez e preserva o estado anterior", () => {
  const e = criarEstadoTruco({ semente: 7, jogadores: 2 });
  const result = aplicarAcaoTruco(e, { tipo: "jogar", jogador: e.proximo, indice: 0 });
  assert.equal(e.maos[e.proximo].length, 3);
  assert.equal(result.maos[0].length + result.maos[1].length, 5);
  assert.equal(result.proximo, 0);
});

test("pedido de Truco pode ser aceito ou corrido pelo valor previamente aceito", () => {
  const e = criarEstadoTruco({ semente: 8, jogadores: 2 });
  const timeQuePede = timeDoJogador(e.proximo, e.jogadores);
  const pediu = aplicarAcaoTruco(e, { tipo: "pedir", jogador: e.proximo });
  assert.equal(pediu.pendente, true);
  assert.equal(pediu.valorAposta, 3);
  const correu = aplicarAcaoTruco(pediu, { tipo: "correr", jogador: pediu.proximo });
  assert.equal(correu.encerrada, true);
  assert.equal(correu.placar[timeQuePede], 1);
});

test("Truco Mineiro parte de dois tentos e sobe para quatro", () => {
  const e = criarEstadoTruco({ semente: 11, variante: "mineiro", jogadores: 2 });
  assert.equal(e.valorAposta, 2);
  const pediu = aplicarAcaoTruco(e, { tipo: "pedir", jogador: e.proximo });
  assert.equal(pediu.valorAposta, 4);
});

test("aposta aceita vira o novo valor mínimo da mão", () => {
  const e = criarEstadoTruco({ semente: 10, jogadores: 2 });
  const pediu = aplicarAcaoTruco(e, { tipo: "pedir", jogador: e.proximo });
  const aceitou = aplicarAcaoTruco(pediu, { tipo: "aceitar", jogador: pediu.proximo });
  assert.equal(aceitou.pendente, false);
  assert.equal(aceitou.valorAceito, 3);
});

test("terceira vaza aceita cartas dos jogadores restantes e a partida chega ao alvo", () => {
  for (const variante of ["paulista", "mineiro"] as const) {
    for (const semente of [1, 42, 999]) for (const jogadores of [2, 4, 6] as const) {
      let e = criarEstadoTruco({ semente, variante, jogadores, alvo: 6 });
      for (let t = 0; t < 4000 && e.vencedor === null; t++) {
        if (e.encerrada) { e = proximaMaoTruco(e, t * 31 + 7); continue; }
        const n = aplicarAcaoTruco(e, e.pendente ? { tipo: "aceitar", jogador: e.proximo } : { tipo: "jogar", jogador: e.proximo, indice: 0 });
        assert.notEqual(n, e, `jogada recusada (${variante}, semente ${semente}, ${jogadores} jogadores, vaza ${e.vazas.length})`);
        assert.ok(n.vazas.length <= 3);
        e = n;
      }
      assert.notEqual(e.vencedor, null);
    }
  }
});

test("mão e carta coberta privadas em todas as vagas; dados novos não escapam",()=>{const e=criarEstadoTruco({semente:42,jogadores:4});const escondida=e.maos[1][0];e.vazas=[{timeVencedor:null,jogadas:[{jogador:1,carta:escondida,coberta:true}]}];const extra={...e,segredoFuturo:"nao enviar"};for(let v=-1;v<5;v++){const q=quadroTrucoPrivado(extra,v);assert.deepEqual(q.maos.map(m=>m.length),e.maos.map((m,i)=>i===v?m.length:0));assert.deepEqual(q.contagem,[3,3,3,3]);assert.equal(q.vazas[0].jogadas[0].carta,null);assert.equal(Object.hasOwn(q,"segredoFuturo"),false);if(v>=0&&v<4){assert.notEqual(q.maos[v],e.maos[v]);assert.deepEqual(q.maos[v],e.maos[v]);}}});
test("baralho remoto usa sorteio seguro por troca; modo local segue seed reproduzível",()=>{const pedidos:number[]=[];const a=criarEstadoTruco({semente:1,jogadores:8,sortearIndice:n=>{pedidos.push(n);return 0;}});const b=criarEstadoTruco({semente:99,jogadores:8,sortearIndice:()=>0});assert.deepEqual(a,b);assert.deepEqual(pedidos,Array.from({length:39},(_,i)=>40-i));assert.equal(new Set([...a.maos.flat(),a.vira].map(c=>c.id)).size,25);assert.throws(()=>criarEstadoTruco({semente:1,sortearIndice:n=>n}),/invalido/);for(let i=0;i<200;i++){const j=sortearIndiceTrucoSeguro(40);assert.ok(j>=0&&j<40);}assert.deepEqual(criarEstadoTruco({semente:22}),criarEstadoTruco({semente:22}));});

test("a projeção também remove metadados futuros das próprias cartas e da vira pública", () => {
  const estado = criarEstadoTruco({ semente: 72, jogadores: 4 });
  Object.assign(estado.vira, { segredo: "vira" });
  Object.assign(estado.maos[1][0], { segredo: "mao" });
  const jogada = { ...estado.maos[2][0], segredo: "jogada" };
  estado.vazas = [{ timeVencedor: null, jogadas: [{ jogador: 2, carta: jogada, coberta: false }] }];
  const quadro = quadroTrucoPrivado(estado, 1);
  assert.deepEqual(Object.keys(quadro.vira).sort(), ["id", "naipe", "valor"]);
  assert.deepEqual(Object.keys(quadro.maos[1][0]).sort(), ["id", "naipe", "valor"]);
  assert.deepEqual(Object.keys(quadro.vazas[0].jogadas[0].carta!).sort(), ["id", "naipe", "valor"]);
  assert.deepEqual(quadro.maos.map(m => m.length), [0, 3, 0, 0]);
  assert.ok(!JSON.stringify(quadro).includes("segredo"));
});
