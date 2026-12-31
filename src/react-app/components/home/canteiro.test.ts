import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CENAS, duracaoCena, estadoNoTempo } from "../../utils/desfile.ts";
import { CENARIOS_CANTEIRO, cenarioDoDia } from "./cenariosCanteiro.ts";
import { opcoesPassagem, posicaoEntrada } from "./passagensCanteiro.ts";

test("12 opções, uma por dia sem repetir após a virada de ciclo (horário de São Paulo)", () => {
  assert.equal(new Set(CENARIOS_CANTEIRO.map(c => c.id)).size,12);
  const dias = Array.from({length:120}, (_,i) => cenarioDoDia(new Date(Date.UTC(2026,0,i+1,12))).id);
  dias.slice(1).forEach((id,i) => assert.notEqual(id,dias[i]));
  assert.equal(cenarioDoDia(new Date("2026-12-08T03:00:00Z")).id,cenarioDoDia(new Date("2026-12-09T02:59:59Z")).id);
  assert.notEqual(cenarioDoDia(new Date("2026-12-09T03:00:00Z")).id,cenarioDoDia(new Date("2026-12-09T02:59:59Z")).id);
});

test("as passagens antigas continuam disponíveis, com entrada própria em cada obra", () => {
  const ids = new Set<string>();
  for (const c of CENARIOS_CANTEIRO) {
    const opcoes = opcoesPassagem(c);
    assert.ok(opcoes.length >= 5);
    opcoes.forEach(({ cena }) => { ids.add(cena.id); assert.ok(duracaoCena(cena)>0); });
    assert.ok(opcoes[1].cena.id.startsWith("entrada-"));
    const entrada = opcoes[1].cena.atores[0];
    const fim = estadoNoTempo(entrada, duracaoCena(opcoes[1].cena));
    assert.ok(posicaoEntrada((fim.x-160)*.083, false).z < 3);
  }
  assert.ok(CENAS.every(c=>ids.has(c.id)));
});

test("pedestres e veículos atravessam o centro do portão e estacionam para dentro", () => {
  for (const pedestre of [true,false]) {
    const antes=posicaoEntrada(-10,pedestre);
    assert.equal(antes.rotacao,0);
    const curva=Array.from({length:100},(_,i)=>posicaoEntrada(-9.7+i*.055,pedestre));
    const portal=curva.find(p=>p.z<3.28);
    assert.ok(portal && Math.abs(portal.x+6.7)<.25);
    assert.ok(curva.every((p,i)=>i===0 || p.z<=curva[i-1].z));
    const fim=posicaoEntrada(0,pedestre); assert.ok(Math.abs(fim.x+6.7)<.001 && Math.abs(fim.z-2.33)<.001 && Math.abs(fim.rotacao-Math.PI/2)<.001);
  }
});


test("login e Inicio nao retomam a obra 2D legada quando o WebGL falha", () => {
  for (const arquivo of ["../auth/TelaPublica.tsx", "../../pages/Home.tsx"]) {
    const codigo = readFileSync(new URL(arquivo, import.meta.url), "utf8");
    assert.ok(codigo.includes("CanteiroAbertura"));
    assert.doesNotMatch(codigo, /CenaObra|fallback=\{<CenaObra/);
  }
});
