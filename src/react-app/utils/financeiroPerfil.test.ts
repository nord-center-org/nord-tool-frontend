import test from 'node:test';
import assert from 'node:assert/strict';
import { faltando, respostasValidas } from './financeiroPerfil.ts';
import type { FinanceiroPerguntaPerfil } from '@/shared/types';

const perguntas: FinanceiroPerguntaPerfil[] = [
  { cdPergunta: 'PRAZO', dsPergunta: 'Quando?', opcoes: [{ cdOpcao: 'ATE_1', dsOpcao: 'Logo' }, { cdOpcao: 'MAIS_5', dsOpcao: 'Depois' }] },
  { cdPergunta: 'PERDA', dsPergunta: 'Se cair?', opcoes: [{ cdOpcao: 'ESPERA', dsOpcao: 'Espero' }] },
];

test('lista o que falta responder, na ordem', () => {
  assert.deepEqual(faltando(perguntas, {}).map(p => p.cdPergunta), ['PRAZO', 'PERDA']);
  assert.deepEqual(faltando(perguntas, { PRAZO: 'MAIS_5' }).map(p => p.cdPergunta), ['PERDA']);
  assert.deepEqual(faltando(perguntas, { PRAZO: 'MAIS_5', PERDA: 'ESPERA' }), []);
});

test('descarta resposta que não existe mais no questionário', () => {
  assert.deepEqual(respostasValidas(perguntas, { PRAZO: 'VELHA', PERDA: 'ESPERA', SOBRA: 'X' }), { PERDA: 'ESPERA' });
});
