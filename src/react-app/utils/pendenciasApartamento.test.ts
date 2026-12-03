import assert from "node:assert/strict";
import test from "node:test";

import type { Pavimento } from "./escadinha.ts";
import { andarDoApartamento, pavimentoDoAndar, quando, ultimaPorCelula, ultimoLugar, type MarcacaoApartamento } from "./pendenciasApartamento.ts";

const pav = (id: string, tipo: Pavimento["tipo"], sigla = id.toUpperCase(), nome = id): Pavimento => ({ id, nome, sigla, tipo, altura: 3 });
const PAVS = [pav("ss1", "subsolo", "SS1", "Subsolo 1"), pav("terreo", "terreo", "T", "Térreo"), pav("p1", "tipo", "1º", "1º pavimento"), pav("p2", "tipo"), pav("p15", "tipo"), pav("barrilete", "barrilete")];
const m = (id: number, celula: string, s: MarcacaoApartamento["cdSituacao"], dh: string, idTorre = 1): MarcacaoApartamento =>
  ({ id, idApartamento: 1, idTorre, cdCelula: celula, nmAtividade: "A", cdSituacao: s, txDescricao: null, temFoto: false, nmUsuario: "Ana", dhCriacao: dh });

test("andar pelo código do apartamento", () => {
  assert.equal(andarDoApartamento("N1-102"), 1);
  assert.equal(andarDoApartamento("T2-1504"), 15);
  assert.equal(andarDoApartamento("M1-003"), 0);
  assert.equal(andarDoApartamento("Casa A"), null);
});

test("pavimento do andar: térreo, tipo pelo número e nada fora da grade", () => {
  assert.equal(pavimentoDoAndar(PAVS, 0)?.id, "terreo");
  assert.equal(pavimentoDoAndar(PAVS, 1)?.id, "p1");
  assert.equal(pavimentoDoAndar(PAVS, 15)?.id, "p15");
  assert.equal(pavimentoDoAndar(PAVS, 7), null);
  assert.equal(pavimentoDoAndar(PAVS, null), null);
});

test("último lugar marcado e última marcação de cada célula", () => {
  const lista = [m(1, "p2|A|x", "PENDENCIA", "2026-12-01T10:00:00"), m(2, "p2|B|y", "CONCLUIDA", "2026-12-02T09:00:00"), m(3, "p2|A|x", "CONCLUIDA", "2026-12-02T08:00:00"), m(4, "p9|A|x", "PENDENCIA", "2026-12-03T08:00:00", 2)];
  assert.deepEqual(ultimoLugar(lista), { idTorre: 2, idPavimento: "p9", lado: "A" });
  assert.equal(ultimoLugar([]), null);
  const ultimas = ultimaPorCelula(lista, 1);
  assert.equal(ultimas.get("p2|A|x")?.cdSituacao, "CONCLUIDA");
  assert.equal(ultimas.size, 2);
  assert.equal(quando("2026-12-03T00:23:57"), "03/12 00:23");
});
