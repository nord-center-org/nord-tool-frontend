import { test } from 'node:test';
import assert from 'node:assert/strict';

import { lerHardware, resumo, usoDaMemoria } from './hardware.ts';

// Só dados fictícios: nenhum computador real.
const exemplo = {
  processador: { nome: 'Processador Exemplo 9000', fabricante: 'FabricanteX', nucleos: 8, linhas: 16, mhz: 3600 },
  memoria: { total: 32 * 2 ** 30, livre: 8 * 2 ** 30 },
  placa: { fabricante: 'Placas Teste', modelo: 'PT-100', computador: 'Desktop Teste', bios: 'BIOS Fict 1.2', bios_data: '01/02/2026' },
  videos: [{ nome: 'Vídeo Teste 1', memoria: 8 * 2 ** 30, driver: '31.0' }, { nome: 'Vídeo Teste 2', memoria: null, driver: '' }, { nome: 3 }],
};

test('lê o que o Exe manda e recusa formato estranho', () => {
  const h = lerHardware(exemplo);
  assert.equal(h?.processador.nucleos, 8);
  assert.equal(h?.placa.biosData, '01/02/2026');
  assert.deepEqual(h?.videos.map(v => [v.nome, v.memoria]), [['Vídeo Teste 1', 8 * 2 ** 30], ['Vídeo Teste 2', null]]);
  assert.equal(lerHardware(null), null);
  assert.equal(lerHardware({ processador: {} }), null);
  const torto = lerHardware({ ...exemplo, memoria: { total: 10, livre: 50 }, processador: { nome: 7, nucleos: -1 } });
  assert.deepEqual([torto?.processador.nome, torto?.processador.nucleos, torto?.memoria.livre], ['', 0, 10]);
});

test('uso da memória em porcentagem, sem dividir por zero', () => {
  assert.equal(usoDaMemoria({ total: 32, livre: 8 }), 75);
  assert.equal(usoDaMemoria({ total: 0, livre: 0 }), 0);
});

test('resumo para copiar, com o que falta marcado', () => {
  const h = lerHardware(exemplo)!;
  assert.equal(resumo(h), [
    'Processador: Processador Exemplo 9000 (8 núcleos, 16 linhas)',
    'Memória: 32 GB (75% em uso)',
    'Computador: Desktop Teste',
    'Placa-mãe: Placas Teste PT-100',
    'BIOS: BIOS Fict 1.2, 01/02/2026',
    'Vídeo: Vídeo Teste 1 (8 GB)',
    'Vídeo: Vídeo Teste 2',
  ].join('\n'));
  const vazio = lerHardware({ processador: {}, memoria: {}, placa: {}, videos: [] })!;
  assert.match(resumo(vazio), /Placa-mãe: não informado\nBIOS: não informado\nVídeo: não informado$/);
});
