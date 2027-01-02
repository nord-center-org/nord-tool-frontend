import test from "node:test";
import assert from "node:assert/strict";
import { MedidorLatencia, textoLatencia } from "./latencia.ts";

test("mede ida e volta por vaga e ignora eco repetido ou desconhecido", () => {
  const m = new MedidorLatencia();
  const a = m.criar(0, 1000), b = m.criar(1, 1000);
  assert.equal(m.receber(a.seq, 1020, 0), 20);
  assert.equal(m.receber(a.seq, 1030, 0), null);
  assert.equal(m.receber(999, 1030, 0), null);
  assert.equal(m.receber(b.seq, 1080, 1), 80);
  assert.deepEqual(m.leitura(0), { vaga: 0, estado: "ok", ultimaMs: 20, mediaMs: 20, p95Ms: 20, amostras: 1, perdidas: 0 });
  assert.equal(m.leitura(2), null);
});

test("aviso acima de 50 ms pela média, e janela das últimas 30", () => {
  const m = new MedidorLatencia();
  for (let i = 0; i < 40; i++) { const e = m.criar(0, i * 100); m.receber(e.seq, i * 100 + (i < 10 ? 200 : 30), 0); }
  for (let i = 0; i < 5; i++) { const e = m.criar(3, i * 100); m.receber(e.seq, i * 100 + 70, 3); }
  assert.equal(m.leitura(0)!.amostras, 30);
  assert.equal(m.leitura(0)!.mediaMs, 30, "os 10 primeiros, lentos, saíram da janela");
  assert.deepEqual(m.acimaDoLimite(), [3]);
});

test("eco que passa do prazo conta como perdido", () => {
  const m = new MedidorLatencia(500);
  const lento = m.criar(2, 0);
  assert.equal(m.receber(lento.seq, 900, 2), null);
  m.criar(2, 1000); m.criar(2, 3000);
  const ok = m.criar(2, 3000); m.receber(ok.seq, 3040, 2);
  assert.equal(m.leitura(2)!.perdidas, 2);
  m.esquecer(2); assert.equal(m.leitura(2), null);
});

test("texto do perfil na pausa", () => {
  assert.equal(textoLatencia({ vaga: 0, estado: "ok", ultimaMs: 30, mediaMs: 28, p95Ms: 41, amostras: 20, perdidas: 0 }, "P1"), "P1: 28 ms (p95 41)");
  assert.equal(textoLatencia({ vaga: 2, estado: "sem-resposta", ultimaMs: null, mediaMs: null, p95Ms: null, amostras: 0, perdidas: 3 }, "P3"), "P3: sem resposta · 3 perdidas");
  assert.equal(textoLatencia({ vaga: 1, estado: "ok", ultimaMs: 90, mediaMs: 74, p95Ms: 120, amostras: 20, perdidas: 2 }, "P2"), "P2: 74 ms (p95 120) · 2 perdidas · atraso alto");
});

test("eco devolvido por outra vaga não consome o pedido de ninguém", () => {
  const m = new MedidorLatencia();
  const a = m.criar(0, 1000);
  assert.equal(m.receber(a.seq, 1010, 5), null, "a vaga 5 tentou usar o seq da vaga 0");
  assert.equal(m.leitura(5), null);
  assert.equal(m.receber(a.seq, 1025, 0), 25, "o dono ainda recebe o próprio eco");
  assert.equal(m.receber(a.seq, 1030, 0), null);
});

test("com todos os ecos perdidos a vaga aparece sem resposta, mesmo sem pedido novo", () => {
  const m = new MedidorLatencia(500);
  for (let i = 0; i < 4; i++) m.criar(1, i * 100);
  assert.equal(m.leitura(1)!.estado, "aguardando");
  const l = m.leitura(1, 2000)!;
  assert.equal(l.estado, "sem-resposta"); assert.equal(l.perdidas, 4); assert.equal(l.mediaMs, null);
  assert.deepEqual(m.semResposta(2000), [1]);
  assert.deepEqual(m.acimaDoLimite(), [], "sem amostra não é atraso alto, é sem resposta");
  const volta = m.criar(1, 2100); m.receber(volta.seq, 2130, 1);
  assert.equal(m.leitura(1, 2200)!.estado, "ok");
  assert.deepEqual(m.semResposta(2200), []);
});

test("vaga saudável que perde tudo aparece sem resposta e volta ao receber eco", () => {
  const m = new MedidorLatencia(500);
  const a = m.criar(0, 0); m.receber(a.seq, 20, 0);
  assert.equal(m.leitura(0)!.estado, "ok");
  m.criar(0, 100);
  const caida = m.leitura(0, 3000)!;
  assert.equal(caida.estado, "sem-resposta", "o pedido de 100 venceu sem eco depois do último sucesso");
  assert.equal(caida.mediaMs, 20, "os tempos ficam como os últimos conhecidos");
  assert.deepEqual(m.semResposta(3000), [0]);
  assert.match(textoLatencia(caida, "P1"), /sem resposta/);
  const volta = m.criar(0, 3100); m.receber(volta.seq, 3130, 0);
  assert.equal(m.leitura(0, 3200)!.estado, "ok");
  assert.deepEqual(m.semResposta(3200), []);
});

test("pedido antigo que vence depois de um eco mais novo não marca a vaga como sem resposta", () => {
  const m = new MedidorLatencia(500);
  m.criar(0, 0);
  const b = m.criar(0, 100); m.receber(b.seq, 120, 0);
  const l = m.leitura(0, 600)!;
  assert.equal(l.estado, "ok", "o eco do pedido de 100 é mais novo que o pedido perdido de 0");
  assert.equal(l.perdidas, 1, "a perda conta no total");
  assert.deepEqual(m.semResposta(600), []);
  m.criar(0, 700);
  assert.equal(m.leitura(0, 1300)!.estado, "sem-resposta", "pedido novo depois do eco venceu");
  const c = m.criar(0, 1400); m.receber(c.seq, 1420, 0);
  assert.equal(m.leitura(0, 1500)!.estado, "ok");
});

test("eco fora de ordem: o eco antigo que chega depois do novo não apaga a perda de um pedido mais novo", () => {
  const m = new MedidorLatencia(500);
  const a = m.criar(0, 0); const b = m.criar(0, 50); m.criar(0, 100);
  m.receber(b.seq, 80, 0); m.receber(a.seq, 90, 0);
  assert.equal(m.leitura(0, 650)!.estado, "sem-resposta", "o pedido de 100 é mais novo que os dois ecos e venceu");
});


 test("p95 de performance.now é apresentado em milissegundos inteiros", () => {
  const m = new MedidorLatencia(); const p = m.criar(1, 0); m.receber(p.seq, 172.4000000037253, 1);
  assert.match(textoLatencia(m.leitura(1)!, "QA"), /p95 172\)/);
});
