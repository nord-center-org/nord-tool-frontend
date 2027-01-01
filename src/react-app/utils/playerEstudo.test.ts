import { test } from "node:test";
import assert from "node:assert/strict";

import {
  ARQUIVOS_GUARDADOS, adicionarMarcador, ajustarVelocidade, chaveDoArquivo, formatarTempo, guardarMarcadores, lerMarcadores,
  marcadoresEmCsv, montarTrecho, passoDoTrecho,
} from "./playerEstudo.ts";

test("tempo escrito e velocidade fina com limites", () => {
  assert.equal(formatarTempo(75.4), "1:15");
  assert.equal(formatarTempo(3725), "1:02:05");
  assert.equal(formatarTempo(NaN), "0:00");
  assert.equal(ajustarVelocidade(1, 0.05), 1.05);
  assert.equal(ajustarVelocidade(1.03, 0), 1.05, "arredonda ao passo");
  assert.equal(ajustarVelocidade(0.3, -0.1), 0.25);
  assert.equal(ajustarVelocidade(2.95, 0.5), 3);
});

test("trecho de A até B, sem fim ou com número de voltas", () => {
  assert.deepEqual(montarTrecho(20, 10, 0), { a: 10, b: 20, vezes: null });
  assert.equal(montarTrecho(5, 5.1, null), null);
  const sempre = montarTrecho(10, 20, null)!;
  assert.deepEqual(passoDoTrecho(15, sempre, 0), { voltarPara: null, feitas: 0 });
  assert.deepEqual(passoDoTrecho(20, sempre, 7), { voltarPara: 10, feitas: 8 });
  const duas = montarTrecho(10, 20, 2)!;
  assert.deepEqual(passoDoTrecho(20, duas, 0), { voltarPara: 10, feitas: 1 });
  assert.deepEqual(passoDoTrecho(20, duas, 1), { voltarPara: null, feitas: 2 }, "na segunda volta segue adiante");
});

test("marcadores em ordem, sem repetir o mesmo ponto, guardados por arquivo", () => {
  let m = adicionarMarcador([], 30.04, "Refrão");
  m = adicionarMarcador(m, 5, "");
  m = adicionarMarcador(m, 30.0, "Refrão de novo");
  assert.deepEqual(m, [{ tempo: 5, nome: "Marcador 2" }, { tempo: 30, nome: "Refrão de novo" }]);
  const mem = new Map<string, string>();
  const armazenamento = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
  const chave = chaveDoArquivo({ name: "aula.mp4", size: 10, lastModified: 1 });
  guardarMarcadores(armazenamento, chave, m, 1);
  assert.deepEqual(lerMarcadores(armazenamento, chave), m);
  assert.deepEqual(lerMarcadores(armazenamento, "outro"), []);
  for (let i = 0; i < ARQUIVOS_GUARDADOS + 3; i++) guardarMarcadores(armazenamento, `f${i}`, m, 10 + i);
  assert.deepEqual(lerMarcadores(armazenamento, chave), [], "o mais antigo sai quando passa do limite");
  assert.deepEqual(lerMarcadores({ getItem: () => "{quebrado" }, chave), []);
});

test("CSV dos marcadores com aspas e sem fórmula", () => {
  const csv = marcadoresEmCsv([{ tempo: 65.5, nome: "=SOMA(A1)" }, { tempo: 3, nome: 'Fala "importante"' }]);
  assert.equal(csv, 'tempo;segundos;nome\r\n1:05;65,5;"\'=SOMA(A1)"\r\n0:03;3;"Fala ""importante"""\r\n');
});
