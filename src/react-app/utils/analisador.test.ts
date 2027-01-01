import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fatiaDe, lerAnalise, mapa, trilhaAte, type BlocoAnalise } from './analisador.ts';

const bloco = (nome: string, tamanho: number, filhos: BlocoAnalise[] = [], pasta = filhos.length > 0): BlocoAnalise =>
  ({ nome, caminho: `C:/U/${nome}`, pasta, tamanho, filhos });

test('lê a análise do Exe e recusa formato estranho', () => {
  const v = { raiz: { ...bloco('U', 10, [bloco('a.txt', 10)]), caminho: 'C:/U' }, maiores: [{ nome: 'a.txt', caminho: 'C:/U/a.txt', tamanho: 10 }, { nome: 1 }], itens: 1, sem_acesso: 2, cortada: true };
  const a = lerAnalise(v);
  assert.equal(a?.raiz.filhos[0].nome, 'a.txt');
  assert.deepEqual([a?.maiores.length, a?.semAcesso, a?.cortada], [1, 2, true]);
  assert.equal(lerAnalise({ raiz: { nome: 'x', caminho: 'C:/x', pasta: true, tamanho: -1, filhos: [] } }), null);
  assert.equal(lerAnalise(null), null);
  assert.equal(lerAnalise({ raiz: { nome: 'x', caminho: 'C:/x', pasta: true, tamanho: 1, filhos: [{ nome: 2 }] } })?.raiz.filhos.length, 0);
});

test('o mapa cobre a área, proporcional ao tamanho, sem sobrepor', () => {
  const blocos = [bloco('a', 50), bloco('b', 25), bloco('c', 15), bloco('d', 10), bloco('vazio', 0)];
  const r = mapa(blocos, 0, 0, 200, 100);
  assert.equal(r.length, 4, 'bloco vazio não aparece');
  const area = (x: { largura: number; altura: number }) => x.largura * x.altura;
  assert.ok(Math.abs(r.reduce((s, x) => s + area(x), 0) - 20000) < 1e-6);
  for (const x of r) assert.ok(Math.abs(area(x) - 20000 * x.bloco.tamanho / 100) < 1e-6, x.bloco.nome);
  for (const p of r) for (const q of r) {
    if (p === q) continue;
    const sobrepoe = p.x < q.x + q.largura - 1e-9 && q.x < p.x + p.largura - 1e-9 && p.y < q.y + q.altura - 1e-9 && q.y < p.y + p.altura - 1e-9;
    assert.ok(!sobrepoe, `${p.bloco.nome} e ${q.bloco.nome}`);
  }
  assert.deepEqual(mapa([], 0, 0, 10, 10), []);
  assert.deepEqual(mapa(blocos, 0, 0, 0, 10), []);
});

test('trilha até a pasta aberta e a fatia em porcentagem', () => {
  const next = bloco('Next', 30, [bloco('planta.dwg', 30)]);
  const raiz = { ...bloco('U', 40, [bloco('Obra', 30, [next]), bloco('nota.txt', 10)]), caminho: 'C:/U' };
  assert.deepEqual(trilhaAte(raiz, next.caminho).map(b => b.nome), ['U', 'Obra', 'Next']);
  assert.deepEqual(trilhaAte(raiz, 'C:/outro'), []);
  assert.equal(fatiaDe(1, 3), '33,3%');
  assert.equal(fatiaDe(1, 0), '0%');
});
