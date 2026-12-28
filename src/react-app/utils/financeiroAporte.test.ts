import test from 'node:test';
import assert from 'node:assert/strict';
import { alvosParaParametro, formatarPct, percentualValido } from './financeiroAporte.ts';

test('monta o parâmetro de alvos só com os maiores que zero', () => {
  assert.equal(alvosParaParametro({ AAAA11: 30, BBBB11: 0, CCCC11: 20 }), 'AAAA11:30,CCCC11:20');
  assert.equal(alvosParaParametro({}), '');
});

test('percentual aceita inteiro de 0 a 100', () => {
  assert.equal(percentualValido('50'), 50);
  assert.equal(percentualValido('100'), 100);
  assert.equal(percentualValido('101'), null);
  assert.equal(percentualValido('1,5'), null);
});

test('formata percentual em português e diz quando falta dado', () => {
  assert.equal(formatarPct(12.5), '12,5%');
  assert.equal(formatarPct(null), 'sem dado');
});
