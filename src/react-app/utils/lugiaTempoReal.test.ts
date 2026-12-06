import assert from "node:assert/strict";
import { test } from "node:test";

import { conectarTempoReal, conversaDaUrl, esperaReconexao, ESPERA_MAXIMA_MS, lerAvisoMensagem, type AvisoMensagem } from "./lugiaTempoReal.ts";

/** Leitor que entrega os pedaços e depois termina (conexão caída). */
function leitorDe(pedacos: string[]): ReadableStreamDefaultReader<string> {
  return new ReadableStream<string>({
    start(c) { pedacos.forEach(p => c.enqueue(p)); c.close(); },
  }).getReader();
}

const esperar = () => new Promise(r => setTimeout(r, 5));

test("espera de reconexão cresce e para no máximo", () => {
  assert.equal(esperaReconexao(0), 1000);
  assert.equal(esperaReconexao(1), 2000);
  assert.equal(esperaReconexao(3), 8000);
  assert.equal(esperaReconexao(50), ESPERA_MAXIMA_MS);
  assert.equal(esperaReconexao(-1), 1000);
});

test("aviso de mensagem só vale com id de conversa", () => {
  assert.deepEqual(lerAvisoMensagem('{"idConversa":40,"idAutor":3}'), { idConversa: 40, idAutor: 3 });
  assert.deepEqual(lerAvisoMensagem('{"idConversa":40}'), { idConversa: 40, idAutor: null });
  assert.equal(lerAvisoMensagem('{"idConversa":0}'), null);
  assert.equal(lerAvisoMensagem("não é json"), null);
});

test("conversa da URL vem da notificação", () => {
  assert.equal(conversaDaUrl("?conversa=40"), 40);
  assert.equal(conversaDaUrl("?x=1&conversa=7"), 7);
  assert.equal(conversaDaUrl("?conversa=abc"), null);
  assert.equal(conversaDaUrl("?conversa=0"), null);
  assert.equal(conversaDaUrl(""), null);
});

test("entrega os avisos de mensagem e reconecta quando o canal cai", async () => {
  const avisos: AvisoMensagem[] = [];
  const estados: boolean[] = [];
  const esperas: number[] = [];
  let aberturas = 0;
  let fechar = () => {};
  fechar = conectarTempoReal({
    abrir: async () => {
      aberturas += 1;
      if (aberturas === 1) {
        // Evento dividido em dois pedaços e um sinal de vida no meio.
        return leitorDe(["event:pronto\ndata:{\"ok\":true}\n\n:ok\n\nevent:mens", "agem\ndata:{\"idConversa\":40,\"idAutor\":3}\n\n"]);
      }
      if (aberturas === 2) throw new Error("rede fora");
      fechar();
      return leitorDe([]);
    },
    aoMensagem: a => avisos.push(a),
    aoMudarEstado: c => estados.push(c),
    dormir: async ms => { esperas.push(ms); },
  });
  for (let i = 0; i < 20 && aberturas < 3; i++) await esperar();
  assert.deepEqual(avisos, [{ idConversa: 40, idAutor: 3 }]);
  assert.equal(aberturas, 3);
  assert.deepEqual(estados, [true, false, false]);
  // Depois do "pronto" a contagem volta a zero: 1 s, depois 2 s.
  assert.deepEqual(esperas, [1000, 2000]);
});

test("para de tentar quando o servidor recusa o acesso", async () => {
  let aberturas = 0;
  const estados: boolean[] = [];
  conectarTempoReal({
    abrir: async () => { aberturas += 1; throw Object.assign(new Error("sem acesso"), { status: 403 }); },
    aoMensagem: () => assert.fail("não deveria avisar"),
    aoMudarEstado: c => estados.push(c),
    dormir: async () => {},
  });
  await esperar();
  await esperar();
  assert.equal(aberturas, 1);
  assert.deepEqual(estados, [false]);
});

test("fechar o canal interrompe a espera e não reconecta", async () => {
  let aberturas = 0;
  const fechar = conectarTempoReal({
    abrir: async () => { aberturas += 1; return leitorDe([]); },
    aoMensagem: () => {},
  });
  await esperar();
  fechar();
  await new Promise(r => setTimeout(r, 1100));
  assert.equal(aberturas, 1);
});
