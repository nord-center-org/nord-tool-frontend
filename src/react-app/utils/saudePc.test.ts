import { test } from 'node:test';
import assert from 'node:assert/strict';

import { avaliar, lerSaude } from './saudePc.ts';

// Só dados fictícios: nenhum computador real.
const GB = 2 ** 30;
const agora = new Date(Date.UTC(2027, 0, 10, 12));
const base = {
  discos: [{ letra: 'C:', nome: 'Sistema', formato: 'NTFS', total: 500 * GB, livre: 200 * GB, removivel: false }],
  inicio: [{ nome: 'Chat Fictício', origem: 'sua conta', ligado: true }, { nome: 'Player Teste', origem: 'sua conta', ligado: false }],
  atualizacoes: { reinicio_pendente: false, pausadas_ate: '' },
  defender: { versao: '1.2.3', definicoes_em: agora.getTime() / 1000 - 86400, tempo_real: true },
};

test('tudo certo quando nada pede atenção', () => {
  const a = avaliar(lerSaude(base)!, agora);
  assert.deepEqual(a.map(x => x.estado), ['ok', 'ok', 'ok', 'ok']);
  assert.equal(a[1].frase, '1 programa abre com o Windows.');
  assert.equal(a[3].frase, 'Proteção ligada e definições de 1 dia atrás.');
  assert.equal(lerSaude({}), null);
});

test('cada área pede atenção pela sua regra', () => {
  const s = lerSaude({
    ...base,
    discos: [{ ...base.discos[0], livre: 20 * GB }, { letra: 'E:', nome: 'Pendrive', formato: 'FAT32', total: 8 * GB, livre: 0, removivel: true }],
    inicio: Array.from({ length: 16 }, (_, i) => ({ nome: `Programa ${i}`, origem: 'sua conta', ligado: true })),
    atualizacoes: { reinicio_pendente: false, pausadas_ate: '2027-01-15T10:00:00Z' },
    defender: { ...base.defender, definicoes_em: agora.getTime() / 1000 - 9 * 86400 },
  })!;
  const a = avaliar(s, agora);
  assert.deepEqual(a.map(x => x.estado), ['atencao', 'atencao', 'atencao', 'atencao']);
  assert.match(a[0].frase, /^C: está com só 20 GB livres/);
  assert.ok(!a[0].frase.includes('E:'), 'o pendrive não conta');
  assert.equal(a[2].frase, 'As atualizações estão pausadas até 15/01.');
  assert.equal(a[3].frase, 'As definições de vírus têm 9 dias. Atualize em Segurança do Windows.');
  const reinicio = avaliar(lerSaude({ ...base, atualizacoes: { reinicio_pendente: true }, defender: { tempo_real: false } })!, agora);
  assert.deepEqual([reinicio[2].estado, reinicio[3].frase], ['atencao', 'A proteção em tempo real está desligada. Ligue em Segurança do Windows.']);
});

test('sem dados não vira alarme falso', () => {
  const a = avaliar(lerSaude({ discos: [], inicio: [], atualizacoes: {}, defender: {} })!, agora);
  assert.deepEqual(a.map(x => x.estado), ['sem', 'ok', 'ok', 'sem']);
  assert.equal(avaliar(lerSaude({ ...base, atualizacoes: { pausadas_ate: '2026-12-01T00:00:00Z' } })!, agora)[2].estado, 'ok');
});
