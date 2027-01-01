import assert from "node:assert/strict";
import { test } from "node:test";

import { arredonda, discosTestaveis, lerResultado, queDisco } from "./velocidadeDisco.ts";

test("lerResultado confere a resposta do Exe", () => {
  assert.equal(lerResultado({}), null);
  const r = lerResultado({ letra: "C:", tamanho_mb: 64, escrita_mb_s: 900.5, leitura_mb_s: 2100, aleatoria_iops: 12000, aleatoria_mb_s: 46.9, duracao_ms: 5000 });
  assert.deepEqual(r, { letra: "C:", tamanhoMb: 64, escrita: 900.5, leitura: 2100, iops: 12000, aleatoria: 46.9, duracaoMs: 5000 });
  assert.equal(lerResultado({ letra: "C:", escrita_mb_s: 1, leitura_mb_s: "x" })?.leitura, 0);
});

test("discosTestaveis usa a mesma folga do Exe", () => {
  const g = 1024 ** 3;
  const d = (letra: string, livre: number) => ({ letra, nome: "", formato: "NTFS", total: 500 * g, livre, removivel: false });
  const lista = discosTestaveis([d("C:", 2 * g + 200 * 1024 ** 2), d("D:", 3 * g), d("\\\\?\\Volume", 9 * g)], "padrao");
  assert.deepEqual(lista.map(x => [x.disco.letra, x.cabe]), [["C:", false], ["D:", true]]);
  assert.equal(discosTestaveis([d("C:", 2 * g + 200 * 1024 ** 2)], "rapido")[0].cabe, true);
});

test("queDisco e arredonda", () => {
  const r = (leitura: number) => ({ letra: "C:", tamanhoMb: 64, escrita: 0, leitura, iops: 0, aleatoria: 0, duracaoMs: 0 });
  assert.match(queDisco(r(3000)), /NVMe/);
  assert.match(queDisco(r(520)), /SATA/);
  assert.match(queDisco(r(120)), /HD/);
  assert.match(queDisco(r(20)), /baixa/);
  assert.equal(arredonda(2100.4), "2.100");
  assert.equal(arredonda(46.94), "46,9");
});
