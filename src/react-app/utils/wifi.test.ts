import { test } from 'node:test';
import assert from 'node:assert/strict';

import { disputa, lerLeitura, lerRedes, recomendar, type Rede } from './wifi.ts';

// Só dados fictícios: nenhuma rede real.
const rede = (nome: string, canal: number, sinal: number, faixa = '2,4 GHz', conectada = false): Rede =>
  ({ nome, bssid: '', dbm: -50, sinal, canal, faixa, seguranca: 'WPA2', conectada });

test('lê as redes e descarta itens estranhos', () => {
  const r = lerRedes([{ nome: '', canal: 6, faixa: '2,4 GHz', sinal: 140 }, { nome: 'x' }, null]);
  assert.deepEqual(r?.map(x => [x.nome, x.sinal]), [['(rede oculta)', 100]]);
  assert.equal(lerRedes({}), null);
});

test('lê a busca com o aviso de quando o Windows negou uma busca nova', () => {
  assert.deepEqual(lerLeitura({ redes: [], aviso: 'última lista' }), { redes: [], aviso: 'última lista' });
  assert.deepEqual(lerLeitura({ redes: [] }), { redes: [], aviso: null });
  assert.equal(lerLeitura([]), null);
});

test('a disputa pesa pelo sinal e, na 2,4 GHz, conta os canais vizinhos', () => {
  const redes = [rede('Casa', 6, 90, '2,4 GHz', true), rede('Vizinho A', 6, 80), rede('Vizinho B', 4, 50), rede('Vizinho C', 11, 20)];
  assert.equal(disputa(redes, '2,4 GHz', 6), 0.8 + 0.5, 'a própria rede não conta');
  assert.equal(disputa(redes, '2,4 GHz', 1), 0.5);
  assert.equal(disputa(redes, '2,4 GHz', 11), 0.2);
});

test('recomenda o canal menos disputado e só sugere trocar quando vale a pena', () => {
  // O canal 11 também sofre: o Vizinho B no 7 invade até o 11.
  const cheio = [rede('Casa', 6, 90, '2,4 GHz', true), rede('Vizinho A', 6, 80), rede('Vizinho B', 7, 70), rede('Vizinho C', 1, 30)];
  assert.deepEqual(recomendar(cheio), [{
    faixa: '2,4 GHz', canal: 1, atual: 6,
    frase: 'Sua rede está no canal 6 da 2,4 GHz. Trocar para o 1 nas configurações do roteador deve dar menos interferência.',
  }]);
  const tranquilo = [rede('Casa', 11, 90, '2,4 GHz', true), rede('Vizinho', 1, 40), rede('Cinco', 36, 60, '5 GHz')];
  assert.deepEqual(recomendar(tranquilo).map(r => r.frase), ['Sua rede já está num bom canal da 2,4 GHz (11).', 'Na 5 GHz, o canal 40 é o menos disputado.']);
  assert.deepEqual(recomendar([]), []);
});
