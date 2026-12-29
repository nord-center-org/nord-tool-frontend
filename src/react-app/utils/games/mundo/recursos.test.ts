import { test } from "node:test";
import assert from "node:assert/strict";
import { GerenteRecursos, ORCAMENTO_MB } from "./recursos.ts";

class Falso {
  liberado = false;
  readonly nome: string;
  readonly mb: number;
  constructor(nome: string, mb: number) { this.nome = nome; this.mb = mb; }
  dispose() { this.liberado = true; }
}
const MB = 1024 * 1024;
const pedido = (nome: string, mb: number, contador?: { n: number }) => ({
  carregar: async () => { if (contador) contador.n++; return new Falso(nome, mb); },
  bytes: (r: Falso) => r.mb * MB,
});

test("dois pedidos iguais ao mesmo tempo viram uma carga só", async () => {
  const g = new GerenteRecursos(1), c = { n: 0 };
  const [a, b] = await Promise.all([g.pedir("pedra", pedido("pedra", 10, c)), g.pedir("pedra", pedido("pedra", 10, c))]);
  assert.equal(c.n, 1);
  assert.equal(a, b);
  assert.equal(g.quantidade, 1);
});

test("falha usa a reserva; sem reserva avisa e devolve vazio sem travar", async () => {
  const g = new GerenteRecursos(1);
  const r = await g.pedir("ceu", { carregar: () => Promise.reject(new Error("rede")), reserva: () => new Falso("ceu-leve", 1), bytes: (x: Falso) => x.mb * MB });
  assert.equal(r?.nome, "ceu-leve");
  assert.equal(g.usandoReserva("ceu"), true);
  assert.equal(await g.pedir("som", { carregar: () => Promise.reject(new Error("rede")), bytes: () => 0 }), null);
  assert.deepEqual(g.falhas, ["som"]);
});

test("passa do orçamento: libera os soltos mais antigos e nunca os presos", async () => {
  const g = new GerenteRecursos(0); // 96 MB
  const a = await g.pedir("a", pedido("a", 40)) as Falso;
  const b = await g.pedir("b", pedido("b", 40)) as Falso;
  g.soltar("a"); g.soltar("b");
  await g.pedir("b", pedido("b", 40)); // b volta a ser usado, a fica sendo o mais antigo
  await g.pedir("c", pedido("c", 40));
  assert.equal(a.liberado, true);
  assert.equal(b.liberado, false);
  assert.ok(g.bytesEmUso <= ORCAMENTO_MB[0] * MB);
  // Presos passam do limite, mas não são liberados.
  const d = await g.pedir("d", pedido("d", 90)) as Falso;
  assert.equal(d.liberado, false);
});

test("sair da cena libera tudo, inclusive o que chega depois", async () => {
  const g = new GerenteRecursos(2);
  const x = await g.pedir("x", pedido("x", 5)) as Falso;
  let solta!: (v: Falso) => void;
  const tardio = new Falso("y", 5);
  const p = g.pedir("y", { carregar: () => new Promise<Falso>(r => { solta = r; }), bytes: () => 5 * MB });
  await Promise.resolve();
  g.encerrar();
  solta(tardio);
  assert.equal(await p, null);
  assert.equal(x.liberado, true);
  assert.equal(tardio.liberado, true);
  assert.equal(g.quantidade, 0);
  assert.equal(await g.pedir("z", pedido("z", 1)), null);
});

test("baixar o nível corta os soltos até caber", async () => {
  const g = new GerenteRecursos(3);
  for (const n of ["a", "b", "c"]) { await g.pedir(n, pedido(n, 60)); g.soltar(n); }
  assert.equal(g.quantidade, 3);
  g.mudarNivel(0);
  assert.ok(g.bytesEmUso <= ORCAMENTO_MB[0] * MB);
  assert.equal(Number(g.quantidade), 1);
});

test("fábrica que falha na hora ainda usa a reserva, e peso inválido libera o recurso", async () => {
  const g = new GerenteRecursos(1);
  const r = await g.pedir("tela", { carregar: () => { throw new Error("sem WebGL"); }, reserva: () => new Falso("tela-leve", 1), bytes: (x: Falso) => x.mb * MB });
  assert.equal(r?.nome, "tela-leve");
  const criado = new Falso("x", 1);
  assert.equal(await g.pedir("x", { carregar: async () => criado, bytes: () => Number.NaN }), null);
  assert.equal(criado.liberado, true);
  assert.ok(g.falhas.includes("x"));
});

test("dois esperando a mesma carga e saída da cena: o recurso é liberado uma vez só", async () => {
  const g = new GerenteRecursos(2);
  let solta!: (v: Falso) => void;
  let descartes = 0;
  const tardio = new Falso("y", 5);
  tardio.dispose = () => { descartes++; };
  const pedido = { carregar: () => new Promise<Falso>(r => { solta = r; }), bytes: () => 5 * MB };
  const a = g.pedir("y", pedido), b = g.pedir("y", pedido);
  await Promise.resolve();
  g.encerrar();
  solta(tardio);
  assert.deepEqual(await Promise.all([a, b]), [null, null]);
  assert.equal(descartes, 1);
});
