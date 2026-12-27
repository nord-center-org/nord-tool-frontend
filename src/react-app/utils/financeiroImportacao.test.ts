import test from 'node:test';
import assert from 'node:assert/strict';
import { fraseDaImportacao, podeDesfazer, problemaDoArquivo } from './financeiroImportacao.ts';
import type { FinanceiroImportacao } from '@/shared/types';

const base: FinanceiroImportacao = {
  idImportacao: 1, cdFormato: 'OFX', dtInicio: '01/11/2026', dtFim: '30/11/2026', qtLinhas: 3, qtLancadas: 3,
  qtRepetidas: 0, qtMesFechado: 0, qtAClassificar: 3, cdSituacao: 'CONCLUIDA', dhCriacao: '27/12/2026 20:00',
};

test('aceita os formatos que o servidor lê e recusa o resto antes de enviar', () => {
  assert.equal(problemaDoArquivo('Extrato.OFX', 1000), null);
  assert.equal(problemaDoArquivo('extrato.xlsx', 1000), null);
  assert.match(problemaDoArquivo('extrato.pdf', 1000) ?? '', /OFX, CSV ou XLSX/);
  assert.match(problemaDoArquivo('extrato.csv', 6 * 1024 * 1024) ?? '', /5 MB/);
  assert.match(problemaDoArquivo('extrato.csv', 0) ?? '', /vazio/);
});

test('a frase diz o que entrou, o que já existia e o período', () => {
  assert.equal(fraseDaImportacao(base), '3 lançamentos novos (01/11/2026 a 30/11/2026).');
  assert.equal(fraseDaImportacao({ ...base, qtLancadas: 1, qtRepetidas: 2, qtMesFechado: 1, dtFim: '01/11/2026' }),
    '1 lançamento novo, 2 já estavam no NordTool, 1 ficou de fora por ser de mês fechado (01/11/2026).');
});

test('desfazer só para importação concluída com lançamentos', () => {
  assert.equal(podeDesfazer(base), true);
  assert.equal(podeDesfazer({ ...base, cdSituacao: 'DESFEITA' }), false);
  assert.equal(podeDesfazer({ ...base, qtLancadas: 0 }), false);
});
