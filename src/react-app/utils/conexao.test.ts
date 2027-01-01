import assert from "node:assert/strict";
import { test } from "node:test";

import { mudarConexao } from "./conexao.ts";

test("mudarConexao só mostra que voltou depois de cair", () => {
  assert.equal(mudarConexao("online", "offline"), "offline");
  assert.equal(mudarConexao("offline", "online"), "voltou");
  assert.equal(mudarConexao("online", "online"), "online");
  assert.equal(mudarConexao("voltou", "tempo"), "online");
  assert.equal(mudarConexao("offline", "tempo"), "offline");
  assert.equal(mudarConexao("voltou", "offline"), "offline");
  assert.equal(mudarConexao("voltou", "online"), "voltou");
});
