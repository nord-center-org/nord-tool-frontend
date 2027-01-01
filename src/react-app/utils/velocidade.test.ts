import { test } from 'node:test';
import assert from 'node:assert/strict';

import { BAIXAR, SUBIR, fraseVelocidade, mbps, medirVelocidade, melhor } from './velocidade.ts';

test('megabits por segundo a partir de bytes e ms', () => {
  assert.equal(mbps(10_000_000, 800), 100);
  assert.equal(mbps(1_000_000, 0), null);
  assert.equal(mbps(0, 100), null);
});

test('o aquecimento não conta e vale a maior medida', () => {
  assert.equal(melhor([500, 10, 40]), 40);
  assert.equal(melhor([500, null, null]), null);
});

test('mede com uma busca falsa, sem internet, e só fala com o serviço declarado', async () => {
  const urls: string[] = [];
  let relogio = 0;
  const buscar = async (url: string, init?: RequestInit) => {
    urls.push(`${init?.method} ${url}`);
    relogio += 100; // cada transferência leva 100 ms no relógio falso
    return new Response(new Uint8Array(1));
  };
  const v = await medirVelocidade(buscar, () => relogio);
  assert.equal(urls.length, BAIXAR.length + SUBIR.length);
  assert.ok(urls.every(u => u.includes('https://speed.cloudflare.com/')));
  assert.equal(v.baixarMbps, mbps(10_000_000, 100));
  assert.equal(v.subirMbps, mbps(5_000_000, 100));
});

test('a frase diz o que a velocidade permite', () => {
  assert.match(fraseVelocidade({ baixarMbps: null, subirMbps: null }), /não respondeu/);
  assert.match(fraseVelocidade({ baixarMbps: 150, subirMbps: 40 }), /^Download de 150 Mbps e upload de 40 Mbps: dá para tudo/);
  assert.match(fraseVelocidade({ baixarMbps: 5, subirMbps: null }), /podem travar/);
});
