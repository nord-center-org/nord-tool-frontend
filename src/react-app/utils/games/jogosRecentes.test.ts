import assert from "node:assert/strict";
import test from "node:test";
import { nomeJogo } from "./catalogo.ts";
import { LIMITE_JOGOS_RECENTES, comNomesAtuais, lerJogosRecentes, registrarJogoRecente, type JogoRecente } from "./jogosRecentes.ts";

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

test("recente nativo antigo mostra o nome atual pelo ID, sem mudar a chave guardada; importado fica como está", () => {
  const s = fixture();
  registrarJogoRecente(s, "123", privado);
  registrarJogoRecente(s, "123", { chave: "nativo-cartas", tipo: "nord", nome: "Nome antigo" });
  registrarJogoRecente(s, "123", { chave: "nativo-sumiu", tipo: "nord", nome: "Jogo fora do catálogo" });
  const atuais = comNomesAtuais(lerJogosRecentes(s, "123"), id => ({ cartas: "Four Colors" } as Record<string, string>)[id]);
  assert.deepEqual(atuais.map(j => [j.chave, j.nome]), [
    ["nativo-sumiu", "Jogo fora do catálogo"],
    ["nativo-cartas", "Four Colors"],
    [privado.chave, "Disco privado"],
  ]);
  assert.match(s.dados.get("nord-games-recentes-v1:123") ?? "", /Nome antigo/);
});

test("nomes P4 resolvem antigos recentes sem alterar IDs, saves nem jogos importados", () => {
  const s = fixture();
  const antigos = [["caos", "Fast and Furious", "Redline"], ["encaixe", "Tetris", "Gridlock"], ["torres", "Worms", "Trench: Artillery Tactics"], ["arkanoid", "Arkanoid", "Quebra-Tijolos"]] as const;
  registrarJogoRecente(s, "123", { ...privado, nome: "Tetris importado" });
  for (const [id, antigo] of antigos) registrarJogoRecente(s, "123", { chave: "nativo-" + id, tipo: "nord", nome: antigo });
  const antes = s.dados.get("nord-games-recentes-v1:123");
  const atuais = comNomesAtuais(lerJogosRecentes(s, "123"), nomeJogo);
  for (const [id, , nome] of antigos) assert.equal(atuais.find(j => j.chave === "nativo-" + id)?.nome, nome);
  assert.equal(atuais.find(j => j.chave === privado.chave)?.nome, "Tetris importado");
  assert.equal(s.dados.get("nord-games-recentes-v1:123"), antes);
});
