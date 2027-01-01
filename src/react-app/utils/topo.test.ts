import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fraseAtalho, lerTopo } from './topo.ts';

test('lê o estado e descarta itens estranhos', () => {
  const e = lerTopo({ atalho: true, janelas: [{ id: 7, titulo: 'Planilha' }, { id: 9, titulo: '' }, { titulo: 'sem id' }, null] });
  assert.deepEqual(e, { atalho: true, janelas: [{ id: 7, titulo: 'Planilha' }, { id: 9, titulo: 'janela sem título' }] });
  assert.equal(lerTopo({ janelas: [] }), null);
  assert.equal(lerTopo([]), null);
});

test('a frase explica o atalho ou por que ele não vale', () => {
  assert.match(fraseAtalho({ atalho: true, janelas: [] }), /aperte Win \+ Ctrl \+ T/);
  assert.match(fraseAtalho({ atalho: false, janelas: [] }), /não está valendo/);
});
