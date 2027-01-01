import { test } from 'node:test';
import assert from 'node:assert/strict';

import { lerInventario, linhas, paraCsv, paraHtml } from './inventario.ts';

// Só dados fictícios: nenhum computador real.
const exemplo = {
  hardware: {
    processador: { nome: 'Processador Exemplo', fabricante: 'X', nucleos: 4, linhas: 8, mhz: 3000 },
    memoria: { total: 16 * 2 ** 30, livre: 4 * 2 ** 30 },
    placa: { fabricante: 'Placas Teste', modelo: 'PT-1', computador: '', bios: 'BIOS 1', bios_data: '01/01/2026' },
    videos: [{ nome: 'Vídeo Teste', memoria: 2 ** 30, driver: '1' }],
  },
  sistema: { nome: 'Windows 11 Pro', versao: '24H2', build: '26100.1' },
  discos: [{ letra: 'C:', nome: 'Sistema', formato: 'NTFS', total: 500 * 2 ** 30, livre: 100 * 2 ** 30, removivel: false }, { nome: 'sem letra' }],
  programas: [{ nome: 'Editor "Fictício"', versao: '1.0', fabricante: 'Editora <Um>' }, { versao: '2' }],
};

test('lê o inventário e descarta itens estranhos', () => {
  const inv = lerInventario(exemplo);
  assert.equal(inv?.discos.length, 1);
  assert.equal(inv?.programas.length, 1);
  assert.equal(inv?.sistema.build, '26100.1');
  assert.equal(lerInventario({ ...exemplo, hardware: null }), null);
  assert.equal(lerInventario({ ...exemplo, programas: 'x' }), null);
});

test('linhas por seção, com disco e programa', () => {
  const l = linhas(lerInventario(exemplo)!);
  assert.deepEqual(l[0], ['Windows', 'Versão', 'Windows 11 Pro 24H2']);
  assert.deepEqual(l.find(x => x[0] === 'Disco'), ['Disco', 'C: Sistema', '100 GB livres de 500 GB (NTFS)']);
  assert.deepEqual(l.at(-1), ['Programa', 'Editor "Fictício"', '1.0 · Editora <Um>']);
});

test('CSV com aspas escapadas e HTML sem marcação injetada', () => {
  const inv = lerInventario(exemplo)!;
  const csv = paraCsv(inv);
  assert.ok(csv.startsWith('\uFEFF"Seção";"Item";"Valor"\r\n'));
  assert.ok(csv.includes('"Programa";"Editor ""Fictício""";"1.0 · Editora <Um>"'));
  const html = paraHtml(inv, new Date(Date.UTC(2027, 0, 1, 12, 0)));
  assert.ok(html.includes('<td>Editor &quot;Fictício&quot;</td><td>1.0 · Editora &lt;Um&gt;</td>'));
  assert.ok(!html.includes('<script'));
  assert.ok(html.includes('Gerado pelo NordTool em 01/01/2027'));
});
