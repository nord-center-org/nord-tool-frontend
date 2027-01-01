import assert from "node:assert/strict";
import test from "node:test";
import { validarManifestoMidias } from "./ativos-games.mjs";
const a = "a".repeat(64), b = "b".repeat(64), c = "c".repeat(64);
const ids = ["limiar", "kart"];
function midia(path = "public/games-player/limiar/modelo.glb.gz", bytes = 100, sha256 = a, consumidores = ["limiar"]) {
  return { path, bytes, sha256, consumidores };
}
function registro(m) {
  return { ...m, situacao: "comprovada", tipo: "modelo", origem: "Criação própria", autoria: "Equipe", direitos: "Distribuição e modificação documentadas", ferramenta: "Blender 4.5", fonte: "projeto original identificado", motivo: "figura", fallback: "malha procedural", etapa: "E005", cacheHash: m.sha256, carregamento: "sob demanda", testeFalha: "teste de ausência chama fallback", provaQualidade: "evidência de viewport" };
}
const validar = (midias, registros = midias.map(registro), base = []) => validarManifestoMidias({ midias, registros, base, ids });
test("ativos: aceita prova completa, mídia compartilhada conta uma vez para cada jogo", () => {
  const m = midia(undefined, 100, a, ids), n = midia("src/react-app/components/games/jogos/kart/texture.webp", 200, b, ["kart"]);
  const r = validar([m,n]); assert.deepEqual(r.erros, []); assert.deepEqual(r.porJogo, { limiar: 100, kart: 300 }); assert.equal(r.delta, 300);
});
test("ativos: nega arquivo sem registro, registro fantasma, versão ou consumidor divergentes", () => {
  const m = midia(); assert.match(validar([m], []).erros.join(), /sem registro/);
  assert.match(validar([], [registro(m)]).erros.join(), /sem arquivo/);
  assert.match(validar([m], [{ ...registro(m), sha256: b }]).erros.join(), /hash/);
  assert.match(validar([m], [{ ...registro(m), consumidores:["kart"] }]).erros.join(), /consumidores/);
  assert.match(validar([midia(undefined, 99, a, [])]).erros.join(), /consumidores/);
});
test("ativos: sem direitos documentados, cache versionado ou fallback não é elegível", () => {
  const m = midia(), r = registro(m);
  assert.match(validar([m], [{ ...r, direitos:"", fallback:"", cacheHash:b }]).erros.join(), /direitos/);
  assert.match(validar([m], [{ ...r, fallback:"" }]).erros.join(), /fallback/);
  assert.match(validar([m], [{ ...r, cacheHash:b }]).erros.join(), /cache/);
});
test("ativos: duplicata de path, traversal, jogo desconhecido e bytes inválidos são erros", () => {
  const m = midia(); assert.match(validar([m,m]).erros.join(), /duplicado/);
  assert.match(validar([midia("../fora.png")]).erros.join(), /path/);
  assert.match(validar([midia(undefined, 12, a, ["inexistente"])]).erros.join(), /consumidores/);
  assert.match(validar([midia(undefined, -1)]).erros.join(), /bytes/);
});
test("ativos: teto por jogo é decimal e compartilha peso integral", () => {
  const x = midia("public/games-player/global.webp", 8000000, a, ids), y = midia("public/games-player/extra.png", 1, b, ["kart"]);
  assert.equal(validar([x], [registro(x)],[registro(x)]).erros.length, 0);
  const r = validar([x,y], [registro(x),registro(y)],[registro(x)]); assert.equal(r.porJogo.kart, 8000001); assert.match(r.erros.join(), /kart.*8000000/);
});
test("ativos: delta usa bytes de novos/mudados, sem crédito por remoção", () => {
  const old = midia("public/games-player/old.webp", 1000000, a), next = midia("public/games-player/new.webp", 2000000, b);
  assert.equal(validar([next], [registro(next)], [registro(old)]).delta, 2000000);
  const newer = midia(next.path, 2000001, c); assert.match(validar([newer], [registro(newer)], [registro(old)]).erros.join(), /delta.*2000000/);
  assert.equal(validar([next], [registro(next)], [registro(next)]).delta, 0);
  assert.equal(validar([next], [registro(next)], [{...next,situacao:"pendente"}]).delta,0);
  const moved = midia("public/games-player/moved.webp", old.bytes, old.sha256);
  assert.equal(validar([moved], [registro(moved)], [registro(old)]).delta, 0);
  assert.equal(validar([moved], [registro(moved)], [{ ...registro(old), direitos:"" }]).delta, old.bytes);
});
