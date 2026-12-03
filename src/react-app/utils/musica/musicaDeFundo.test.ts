import { test } from "node:test";
import assert from "node:assert/strict";
import { acordeAgora, acordesDaMusica, deslocamentoDaMusica, relogioMusica } from "./musicaDeFundo.ts";
import type { SegmentoAcorde } from "./analise.ts";

const seg = (inicio: number, fim: number, acorde: string): SegmentoAcorde => ({ inicio, fim, acorde });
const analise = { versao: 3, duracao: 20, tom: { tonica: 7, menor: false, confianca: 1 }, bpm: 120, batidas: [], notasBaixo: [],
  acordes: [seg(0, 4, "G"), seg(4, 8, "D"), seg(8, 10, "N"), seg(10, 14, "Em"), seg(14, 20, "C")] };
const base = { cifra: "", analise, tempos: null, temposAcordes: null, duracao: 20, ajustes: { semitons: 0, andamento: 1, instrumento: "baixo4" as const, semitonsCifra: 0 } };

test("sem cifra: acordes reconhecidos no áudio (sem os trechos sem acorde)", () => {
  assert.deepEqual(acordesDaMusica(base).map(a => a.acorde), ["G", "D", "Em", "C"]);
});

test("com cifra com tempo: os acordes da cifra", () => {
  const m = { ...base, cifra: "[Intro]\nA  E\n\nF#m  D\n", tempos: [0, 10] };
  const nomes = acordesDaMusica(m).map(a => a.acorde);
  assert.deepEqual(nomes, ["A", "E", "F#m", "D"]);
});

test("acorde agora e o próximo diferente", () => {
  const s = [seg(0, 4, "G"), seg(4, 6, "G"), seg(6, 8, "D")];
  assert.deepEqual([acordeAgora(s, 1).agora?.acorde, acordeAgora(s, 1).depois?.acorde], ["G", "D"]);
  assert.equal(acordeAgora(s, 7).agora?.acorde, "D");
  assert.equal(acordeAgora(s, 7).depois, null);
  assert.equal(acordeAgora(s, 9).agora, null, "depois do fim");
  assert.equal(acordeAgora([seg(2, 4, "A")], 1).depois?.acorde, "A", "antes do primeiro");
});

test("deslocamento da música em relação ao início da gravação", () => {
  assert.equal(deslocamentoDaMusica(0, 3000), -3, "a música começou 3 s depois da gravação");
  assert.equal(deslocamentoDaMusica(30, 0), 30, "já estava no segundo 30 quando a gravação começou");
  assert.equal(deslocamentoDaMusica(12.5, 2500), 10);
  assert.equal(relogioMusica(75.9), "1:15");
});
