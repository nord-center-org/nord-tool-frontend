import assert from "node:assert/strict";
import test from "node:test";
import { LIMITE_JOGOS_RECENTES, lerJogosRecentes, registrarJogoRecente, type JogoRecente } from "./jogosRecentes.ts";

function fixture() {
  const dados = new Map<string, string>();
  return { dados, getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => dados.set(k, v) };
}
const jogo = (id: number): JogoRecente => ({ chave: "nativo-jogo-" + id, tipo: "nord", nome: "Jogo " + id });
const privado: JogoRecente = { chave: "local-250a12ca-86b5-41d0-9b52-bc3c9fe6aa3c", tipo: "ps2", nome: "Disco privado" };

test("mais recente primeiro, sem repetir e com o limite da prateleira", () => {
  const s = fixture();
  for (let i = 0; i < 8; i++) registrarJogoRecente(s, "123", jogo(i));
  registrarJogoRecente(s, "123", { ...jogo(4), nome: "Jogo editado" });
  const recentes = lerJogosRecentes(s, "123");
  assert.equal(recentes.length, LIMITE_JOGOS_RECENTES);
  assert.deepEqual(recentes.map(j => j.nome), ["Jogo editado", "Jogo 7", "Jogo 6", "Jogo 5", "Jogo 3"]);
});

test("contas são separadas, e sem login não há leituras ou gravações", () => {
  const s = fixture();
  assert.deepEqual(registrarJogoRecente(s, "", privado), []);
  assert.deepEqual(registrarJogoRecente(s, "001", privado), []);
  assert.equal(s.dados.size, 0);
  registrarJogoRecente(s, "1", privado);
  registrarJogoRecente(s, "2", jogo(5));
  assert.deepEqual(lerJogosRecentes(s, "1"), [privado]);
  assert.deepEqual(lerJogosRecentes(s, "2"), [jogo(5)]);
});

test("conteúdo inválido e armazenamento bloqueado não quebram o launcher", () => {
  const s = fixture();
  registrarJogoRecente(s, "1", jogo(3));
  const chave = [...s.dados.keys()][0];
  s.setItem(chave, JSON.stringify([{ ...jogo(3), chave: "javascript:irrelevante" }, jogo(4), jogo(4), null, privado]));
  assert.deepEqual(lerJogosRecentes(s, "1"), [jogo(4), privado]);
  s.setItem(chave, "{");
  assert.deepEqual(lerJogosRecentes(s, "1"), []);
  assert.deepEqual(lerJogosRecentes(undefined, "1"), []);
});

test("um recente antigo mostra Wilddraw pelo ID estável sem gravar no armazenamento", () => {
  const s = fixture();
  registrarJogoRecente(s, "123", privado);
  const chave = [...s.dados.keys()][0];
  const antes = JSON.stringify([{ chave: "nativo-limiar", tipo: "nord", nome: "Arqueiros" }, privado]);
  s.setItem(chave, antes);
  assert.deepEqual(lerJogosRecentes(s, "123"), [{ chave: "nativo-limiar", tipo: "nord", nome: "Wilddraw" }, privado]);
  assert.equal(s.getItem(chave), antes);
});
