import assert from "node:assert/strict";
import { test } from "node:test";

import { autorDoBalao, avisoSemLogin, ehAssistenteHumano, faixaDaConversa, opcoesAssistente, type AssistenteLugia } from "./lugiaAssistente.ts";

const rodolfo: AssistenteLugia = { codigo: "rodolfo", nome: "Rodolfo", cargo: "Coordenação da Equipe", disponivel: true, souEu: false };

test("seletor mostra a Lugia e os assistentes, menos o próprio", () => {
  assert.deepEqual(opcoesAssistente([rodolfo]).map(o => o.codigo), ["lugia", "rodolfo"]);
  assert.deepEqual(opcoesAssistente([{ ...rodolfo, souEu: true }]).map(o => o.codigo), ["lugia"]);
  assert.equal(opcoesAssistente([{ ...rodolfo, disponivel: false }])[1].disponivel, false);
});

test("assistente humano é qualquer código menos lugia", () => {
  assert.equal(ehAssistenteHumano("rodolfo"), true);
  assert.equal(ehAssistenteHumano("lugia"), false);
  assert.equal(ehAssistenteHumano(null), false);
});

test("balão da resposta leva o nome do assistente", () => {
  assert.equal(autorDoBalao({ assistente: "rodolfo", nmAutor: "Login qualquer" }, [rodolfo]), "Rodolfo");
  assert.equal(autorDoBalao({ assistente: null, nmAutor: "Nicolas" }, [rodolfo]), "Nicolas");
  assert.equal(autorDoBalao({ assistente: "outro" }, [rodolfo]), "outro");
});

test("faixa da conversa muda para quem responde pelo assistente", () => {
  const c = { assistente: "rodolfo", idPessoa: 9, nmDono: "Nicolas" };
  assert.equal(faixaDaConversa(c, 9, [rodolfo]), "Conversa com Nicolas. Você responde como Rodolfo.");
  assert.match(faixaDaConversa(c, 7, [rodolfo]) ?? "", /^Conversa com Rodolfo\./);
  assert.equal(faixaDaConversa({ assistente: null }, 7, [rodolfo]), null);
});

test("aviso sem login diz o que fazer conforme quem vê", () => {
  assert.match(avisoSemLogin("Rodolfo", true), /Escolha abaixo/);
  assert.match(avisoSemLogin("Rodolfo", false), /Peça a quem administra/);
});
