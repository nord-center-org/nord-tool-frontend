import { test } from 'node:test';
import assert from 'node:assert/strict';

import { diagnosticar, juntarHistorico, lerHistorico, lerMedidas, HISTORICO_MAX, type Medidas } from './testeRede.ts';

// Só dados fictícios: nenhum endereço real da casa de ninguém.
const base: Medidas = { roteador: '192.0.2.1', roteadorMs: 2, dns: '192.0.2.1', dnsMs: 2, publicoMs: 20, nomeMs: 30 };

test('lê as medidas do Exe e recusa formato estranho', () => {
  assert.deepEqual(lerMedidas({ roteador: '192.0.2.1', roteador_ms: 3, dns: null, publico_ms: -1, nome_ms: 'x' }),
    { roteador: '192.0.2.1', roteadorMs: 3, dns: null, dnsMs: null, publicoMs: null, nomeMs: null });
  assert.equal(lerMedidas([]), null);
  assert.equal(lerMedidas(null), null);
});

test('o diagnóstico diz onde a conexão para, do aparelho para fora', () => {
  assert.match(diagnosticar({ ...base, roteador: null }).frase, /nenhuma rede/);
  assert.match(diagnosticar({ ...base, roteadorMs: null, publicoMs: null }).frase, /roteador não respondeu/);
  assert.match(diagnosticar({ ...base, publicoMs: null }).frase, /provedor/);
  assert.match(diagnosticar({ ...base, nomeMs: null }).frase, /DNS/);
  assert.equal(diagnosticar({ ...base, roteadorMs: null }).estado, 'ok', 'roteador que não responde ping não é culpado');
});

test('ping alto e DNS lento pedem atenção', () => {
  assert.deepEqual(diagnosticar({ ...base, publicoMs: 180 }).estado, 'atencao');
  assert.deepEqual(diagnosticar({ ...base, nomeMs: 900 }).estado, 'atencao');
  assert.deepEqual(diagnosticar(base), { estado: 'ok', frase: 'Tudo certo: a internet respondeu em 20 ms.' });
});

test('o histórico guarda as mais novas primeiro, até o limite', () => {
  let h = lerHistorico([{ quando: 1, publicoMs: 20, estado: 'ok' }, { quando: 'x' }, null]);
  assert.equal(h.length, 1);
  for (let i = 2; i < 40; i++) h = juntarHistorico(h, { quando: i, publicoMs: null, estado: 'falha' });
  assert.equal(h.length, HISTORICO_MAX);
  assert.equal(h[0].quando, 39);
  assert.equal(lerHistorico({}).length, 0);
});
