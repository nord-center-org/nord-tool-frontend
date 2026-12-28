import test from 'node:test';
import assert from 'node:assert/strict';
import { chaveRecorrente, formDaSugestao, separarRecorrentes } from './financeiroRecorrentes.ts';
import type { FinanceiroRecorrenteSugerido } from '@/shared/types';

const s = (cdTipo: 'ENTRADA' | 'SAIDA', dsPadrao: string): FinanceiroRecorrenteSugerido => ({
  dsPadrao, dsExemplo: dsPadrao.toUpperCase(), cdTipo, idCategoria: 1, nmCategoria: 'X', idPessoa: 3, vlSugerido: 100, nrDia: 5, qtMeses: 4,
});

test('a recorrência começa no mês seguinte, virando o ano em dezembro', () => {
  assert.equal(formDaSugestao(s('SAIDA', 'aluguel teste'), '2026-12-27').dtInicio, '2027-01-01');
  assert.equal(formDaSugestao(s('SAIDA', 'aluguel teste'), '2026-03-02').dtInicio, '2026-04-01');
  assert.equal(formDaSugestao(s('SAIDA', 'aluguel teste'), '2026-03-02').nrDia, 5);
});

test('separa entradas e saídas e esconde as ignoradas', () => {
  const lista = [s('ENTRADA', 'salario ficticio'), s('SAIDA', 'aluguel teste'), s('SAIDA', 'streaming exemplo')];
  const r = separarRecorrentes(lista, [chaveRecorrente(lista[2])]);
  assert.equal(r.entradas.length, 1);
  assert.deepEqual(r.saidas.map(x => x.dsPadrao), ['aluguel teste']);
});
