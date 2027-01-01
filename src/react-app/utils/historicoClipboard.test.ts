import assert from "node:assert/strict";
import { test } from "node:test";

import { cifrar, decifrar, novaChave } from "./cofreClipboard.ts";
import { MAX_ITENS_CLIPBOARD, filtrar, guardar, lerLista, limitar, motivoSegredo, normalizarEtiquetas, quandoVence, todasEtiquetas, type ItemClipboard } from "./historicoClipboard.ts";

const DIA = 86_400_000;
let n = 0;
const id = () => `i${++n}`;

test("motivoSegredo barra senha, código, chave e cartão, e deixa texto comum", () => {
  assert.equal(motivoSegredo("Tr0c@r!senha"), "senha");
  assert.equal(motivoSegredo("senha: abc123"), "senha");
  assert.equal(motivoSegredo("482913"), "código");
  assert.equal(motivoSegredo("ghp_abcdefghijklmnopqrstuvwxyz0123"), "chave");
  assert.equal(motivoSegredo("eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl"), "chave");
  assert.equal(motivoSegredo("4111 1111 1111 1111"), "cartão");
  assert.equal(motivoSegredo("-----BEGIN RSA PRIVATE KEY-----\nabc"), "chave");
  assert.equal(motivoSegredo("   "), "vazio");
  assert.equal(motivoSegredo("Concretagem da laje do 3º andar às 7h"), null);
  assert.equal(motivoSegredo("https://nordtool.com.br/obras?id=12"), null);
  assert.equal(motivoSegredo("joao@empresa.com.br"), null);
  assert.equal(motivoSegredo("apartamento"), null);
  assert.equal(motivoSegredo("12345678901"), null, "CPF sem Luhn de cartão não é barrado como cartão");
});

test("guardar põe no topo, sobe o repetido e respeita o prazo", () => {
  let lista: ItemClipboard[] = [];
  lista = guardar(lista, "um", 1000, 7, id);
  lista = guardar(lista, "dois", 2000, 1, id);
  assert.deepEqual(lista.map(i => i.texto), ["dois", "um"]);
  assert.equal(lista[0].vence, 2000 + DIA);
  const fixado = lista.map(i => i.texto === "um" ? { ...i, fixo: true, etiquetas: ["obra"] } : i);
  const depois = guardar(fixado, "um", 3000, 7, id);
  assert.equal(depois.length, 2);
  assert.equal(depois[0].texto, "um");
  assert.ok(depois[0].fixo && depois[0].etiquetas[0] === "obra");
});

test("limitar tira os vencidos e os mais antigos não fixos", () => {
  const base = (i: number, fixo = false): ItemClipboard => ({ id: `x${i}`, texto: `t${i}`, criado: i, fixo, etiquetas: [], vence: i + 10 });
  assert.deepEqual(limitar([base(1), base(2, true), base(50)], 20).map(i => i.id), ["x2", "x50"]);
  const muitos = Array.from({ length: MAX_ITENS_CLIPBOARD + 3 }, (_, i) => base(i, i === 0));
  const sobra = limitar(muitos);
  assert.equal(sobra.length, MAX_ITENS_CLIPBOARD);
  assert.ok(sobra.some(i => i.id === "x0"), "o fixo mais antigo fica");
  assert.ok(!sobra.some(i => i.id === "x1"));
});

test("filtrar busca sem acento no texto e nas etiquetas, fixos primeiro", () => {
  const lista: ItemClipboard[] = [
    { id: "a", texto: "Medição da torre 2", criado: 1, fixo: false, etiquetas: ["medição"], vence: 99 },
    { id: "b", texto: "Pedido de cimento", criado: 2, fixo: false, etiquetas: [], vence: 99 },
    { id: "c", texto: "Endereço da obra", criado: 0, fixo: true, etiquetas: ["obra"], vence: 0 },
  ];
  assert.deepEqual(filtrar(lista, "").map(i => i.id), ["c", "b", "a"]);
  assert.deepEqual(filtrar(lista, "medicao torre").map(i => i.id), ["a"]);
  assert.deepEqual(filtrar(lista, "", "obra").map(i => i.id), ["c"]);
  assert.deepEqual(todasEtiquetas(lista), ["medição", "obra"]);
  assert.equal(quandoVence(lista[2], 5), "Fixado, não vence");
  assert.equal(quandoVence({ ...lista[0], vence: 3 * DIA }, DIA / 2), "Vence em 3 dias");
});

test("normalizarEtiquetas e lerLista", () => {
  assert.deepEqual(normalizarEtiquetas(["  Obra ", "obra", "", "Torre 2"]), ["obra", "torre 2"]);
  assert.equal(normalizarEtiquetas(["a", "b", "c", "d", "e", "f"]).length, 5);
  assert.deepEqual(lerLista([{ id: "a" }, "x", null]), []);
  assert.deepEqual(lerLista("nada"), []);
});

test("cifrar e decifrar voltam à mesma lista, e outra chave não lê", async () => {
  const chave = await novaChave();
  const lista: ItemClipboard[] = [{ id: "a", texto: "Texto com acento: ção", criado: 1, fixo: true, etiquetas: ["x"], vence: 2 }];
  const c = await cifrar(chave, lista);
  assert.ok(!new TextDecoder().decode(c.dados).includes("acento"), "o texto não fica legível");
  assert.deepEqual(await decifrar(chave, c), lista);
  await assert.rejects(decifrar(await novaChave(), c));
});
