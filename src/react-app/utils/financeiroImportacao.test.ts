import test from 'node:test';
import assert from 'node:assert/strict';
import { achadosEmOrdem, contasUsadas, extratoCobreOMes, fraseDaImportacao, podeDesfazer, problemaDoArquivo } from './financeiroImportacao.ts';
import type { FinanceiroImportacao } from '@/shared/types';

const base: FinanceiroImportacao = {
  idImportacao: 1, cdFormato: 'OFX', dtInicio: '01/11/2026', dtFim: '30/11/2026', qtLinhas: 3, qtLancadas: 3,
  qtRepetidas: 0, qtMesFechado: 0, qtAClassificar: 3, cdSituacao: 'CONCLUIDA', dhCriacao: '27/12/2026 20:00',
};

test('aceita os formatos que o servidor lê e recusa o resto antes de enviar', () => {
  assert.equal(problemaDoArquivo('Extrato.OFX', 1000), null);
  assert.equal(problemaDoArquivo('extrato.xlsx', 1000), null);
  assert.equal(problemaDoArquivo('extrato.pdf', 1000), null);
  assert.match(problemaDoArquivo('extrato.docx', 1000) ?? '', /OFX, CSV, XLSX ou PDF/);
  assert.match(problemaDoArquivo('extrato.csv', 6 * 1024 * 1024) ?? '', /5 MB/);
  assert.match(problemaDoArquivo('extrato.csv', 0) ?? '', /vazio/);
});

test('a frase diz o que entrou, o que já existia e o período', () => {
  assert.equal(fraseDaImportacao(base), '3 lançamentos novos (01/11/2026 a 30/11/2026).');
  assert.equal(fraseDaImportacao({ ...base, qtLancadas: 1, qtRepetidas: 2, qtMesFechado: 1, dtFim: '01/11/2026' }),
    '1 lançamento novo, 2 repetidos de outro extrato, 1 ficou de fora por ser de mês fechado (01/11/2026).');
});

test('desfazer só para importação concluída com lançamentos', () => {
  assert.equal(podeDesfazer(base), true);
  assert.equal(podeDesfazer({ ...base, cdSituacao: 'DESFEITA' }), false);
  assert.equal(podeDesfazer({ ...base, qtLancadas: 0 }), false);
});

test('o extrato cobre o mês quando chega perto do último dia', () => {
  assert.equal(extratoCobreOMes([base], '2026-11'), true);
  assert.equal(extratoCobreOMes([{ ...base, dtFim: '20/11/2026' }], '2026-11'), false);
  assert.equal(extratoCobreOMes([{ ...base, dtInicio: '01/12/2026', dtFim: '31/12/2026' }], '2026-11'), false);
  assert.equal(extratoCobreOMes([{ ...base, dtFim: '27/11/2026' }], '2026-11'), true);
  assert.equal(extratoCobreOMes([{ ...base, cdSituacao: 'DESFEITA' }], '2026-11'), false);
  assert.equal(extratoCobreOMes([{ ...base, dtInicio: '15/02/2026', dtFim: '25/02/2026' }], '2026-02'), true);
});

test('a frase conta o que a conferência achou (SPEC-39 E13 a E15)', () => {
  assert.equal(fraseDaImportacao({ ...base, qtLancadas: 4, qtJaLancadas: 2, qtTransferencias: 1, qtCategoriasNovas: 2, qtRevisar: 1 }),
    '4 lançamentos novos, 2 já estavam lançados à mão, 1 transferência entre suas contas, 2 categorias novas, 1 para revisar (01/11/2026 a 30/11/2026).');
});

test('sugere as contas já usadas sem repetir', () => {
  assert.deepEqual(contasUsadas([{ ...base, nmConta: 'Banco Beta' }, { ...base, nmConta: 'banco beta' }, { ...base, nmConta: 'Banco Alfa' }, base]),
    ['Banco Alfa', 'Banco Beta']);
});

test('o que pede revisão vem primeiro', () => {
  const a = (cdAchado: 'JA_LANCADA' | 'REVISAR' | 'TRANSFERENCIA' | 'TRANSFERENCIA_POSSIVEL' | 'CATEGORIA_NOVA') =>
    ({ cdAchado, idLancamento: 1, dtLancamento: '01/11/2026', dsLancamento: 'X', vlLancamento: 1, cdTipo: 'SAIDA' as const, dsMotivo: '' });
  assert.deepEqual(achadosEmOrdem([a('CATEGORIA_NOVA'), a('JA_LANCADA'), a('REVISAR'), a('TRANSFERENCIA'), a('TRANSFERENCIA_POSSIVEL')]).map(x => x.cdAchado),
    ['REVISAR', 'TRANSFERENCIA_POSSIVEL', 'TRANSFERENCIA', 'JA_LANCADA', 'CATEGORIA_NOVA']);
  assert.deepEqual(achadosEmOrdem(undefined), []);
});
