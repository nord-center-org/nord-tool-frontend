import test from 'node:test';
import assert from 'node:assert/strict';
import { PARAMETROS_PADRAO, numeroDigitado, parametrosValidos } from './financeiroProspeccao.ts';

test('lê número em português ou com ponto', () => {
  assert.equal(numeroDigitado('10.000,50'), 10000.5);
  assert.equal(numeroDigitado('R$ 2500'), 2500);
  assert.equal(numeroDigitado('12.5'), 12.5);
  assert.ok(Number.isNaN(numeroDigitado('dez mil')));
  assert.ok(Number.isNaN(numeroDigitado('')));
});

test('valida os mesmos limites do servidor', () => {
  assert.ok(parametrosValidos(PARAMETROS_PADRAO));
  assert.equal(parametrosValidos({ ...PARAMETROS_PADRAO, valor: 50 }), false);
  assert.equal(parametrosValidos({ ...PARAMETROS_PADRAO, anos: 31 }), false);
  assert.equal(parametrosValidos({ ...PARAMETROS_PADRAO, anos: 2.5 }), false);
  assert.equal(parametrosValidos({ ...PARAMETROS_PADRAO, pcCdb: 200 }), false);
});
