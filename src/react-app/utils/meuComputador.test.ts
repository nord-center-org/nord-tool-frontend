import test from 'node:test';
import assert from 'node:assert/strict';
import { descreverUltimoSinal, estadoDoComputador, podeChamar, temVersaoMinima, type Computador } from './meuComputador.ts';

const agora = new Date('2026-12-31T12:00:00Z');

test('último sinal em palavras', () => {
  assert.equal(descreverUltimoSinal('2026-12-31T11:59:30Z', agora), 'agora');
  assert.equal(descreverUltimoSinal('2026-12-31T11:59:00Z', agora), 'há 1 minuto');
  assert.equal(descreverUltimoSinal('2026-12-31T11:15:00Z', agora), 'há 45 minutos');
  assert.equal(descreverUltimoSinal('2026-12-31T11:00:00Z', agora), 'há 1 hora');
  assert.equal(descreverUltimoSinal('2026-12-31T02:00:00Z', agora), 'há 10 horas');
  assert.equal(descreverUltimoSinal('2026-12-30T12:00:00Z', agora), 'há 1 dia');
  assert.equal(descreverUltimoSinal('2026-12-28T12:00:00Z', agora), 'há 3 dias');
  assert.equal(descreverUltimoSinal('2026-12-31T12:05:00Z', agora), 'agora');
  assert.equal(descreverUltimoSinal('não é data', agora), 'sem sinal');
});

test('versão mínima só aparece quando existe', () => {
  assert.equal(temVersaoMinima('0.0.0'), false);
  assert.equal(temVersaoMinima('1.2.0'), true);
  assert.equal(temVersaoMinima(''), false);
});

test('estado: atualizar vem antes de online', () => {
  const base: Computador = {
    cdAparelho: 'a', nmAparelho: 'Lugia', cdVersao: '1.0.0', cdPlataforma: 'exe',
    dhUltimaPresenca: '2026-12-31T12:00:00Z', inOnline: true, inAbaixoDaMinima: false,
  };
  assert.deepEqual(estadoDoComputador(base), { texto: 'Online', tom: 'ok' });
  assert.deepEqual(estadoDoComputador({ ...base, inOnline: false }), { texto: 'Offline', tom: 'neutro' });
  assert.equal(estadoDoComputador({ ...base, inAbaixoDaMinima: true }).tom, 'alerta');
});

test('trazer para a frente: só outro computador online e sem pedido esperando', () => {
  const c: Computador = {
    cdAparelho: 'lugia', nmAparelho: 'Lugia', cdVersao: '0.1.0', cdPlataforma: 'exe',
    dhUltimaPresenca: '2026-12-31T12:00:00Z', inOnline: true, inAbaixoDaMinima: false,
  };
  assert.equal(podeChamar(c, null), true);
  assert.equal(podeChamar(c, 'lugia'), false);
  assert.equal(podeChamar({ ...c, inOnline: false }, null), false);
  assert.equal(podeChamar({ ...c, cdComandos: ['MOSTRAR_NORDTOOL'] }, null), false);
});
