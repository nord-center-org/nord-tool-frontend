import test from 'node:test';
import assert from 'node:assert/strict';
import { contaDaCategoria, fraseDaConta, reservaValida } from './financeiroAnalise.ts';
import type { FinanceiroAnalise, FinanceiroAnaliseCategoria } from '@/shared/types';

const moeda = (v: number) => `R$ ${v}`;
const cat = (o: Partial<FinanceiroAnaliseCategoria> = {}): FinanceiroAnaliseCategoria => ({
  idCategoria: 1, nmCategoria: 'Mercado fictício', vlMedia3: 1200, vlMedia6: 1050, vlMediana6: 1050, cdTendencia: 'SUBINDO',
  mesesForaDaCurva: [], vlProjetado: 0, vlSugerido: 1050, ...o,
});
const analise = (o: Partial<FinanceiroAnalise> = {}): FinanceiroAnalise => ({
  competencia: '2026-12', qtMesesAnalisados: 6, cdOrigemEntradas: 'RECORRENCIAS', vlEntradas: 5000, pcReserva: 10, vlReserva: 500,
  vlLimite: 4500, vlSomaMedianas: 3350, fatorAjuste: 1, vlSomaSugerido: 3350, categorias: [cat()], ...o,
});

test('reserva aceita só inteiros de 0 a 90', () => {
  assert.equal(reservaValida('10'), 10);
  assert.equal(reservaValida(' 0 '), 0);
  assert.equal(reservaValida('91'), null);
  assert.equal(reservaValida('-5'), null);
  assert.equal(reservaValida('7,5'), null);
});

test('a frase da conta diz se precisou cortar', () => {
  assert.match(fraseDaConta(analise(), moeda), /R\$ 5000 de entradas fixas, menos 10% de reserva, deixa R\$ 4500.*cabem/);
  const cortada = fraseDaConta(analise({ cdOrigemEntradas: 'MEDIANA', fatorAjuste: 0.5185, vlLimite: 2700 }), moeda);
  assert.match(cortada, /mediana das entradas/);
  assert.match(cortada, /cortada para 51,9%/);
});

test('a conta da categoria mostra o fixo e o corte só quando existem', () => {
  assert.equal(contaDaCategoria(cat(), 1, moeda), 'mediana R$ 1050 · 3 meses R$ 1200 · subindo');
  assert.equal(contaDaCategoria(cat({ vlProjetado: 2000, vlMediana6: 2000, cdTendencia: 'ESTAVEL' }), 0.5, moeda),
    'mediana R$ 2000 · fixo R$ 2000 · 3 meses R$ 1200 · estável');
  assert.match(contaDaCategoria(cat(), 0.5185, moeda), /variável × 51,9%/);
});
