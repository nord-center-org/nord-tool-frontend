import assert from 'node:assert/strict';
import test from 'node:test';
import { itemDaRetirada } from './itemControleChaves.ts';

const apartamentoControleChavesDto = { idApartamentoVistoria: 1, nmApartamentoVistoria: 'Torre 1 · 101' };
const ferramentaControleChavesDto = { idFerramenta: 2, nmFerramenta: 'Parafusadeira' };

test('apresenta ferramenta como ferramenta no recebimento, mesmo que venha um apartamento', () => {
  assert.deepEqual(itemDaRetirada({ nmTipoItem: 'FERRAMENTA', ferramentaControleChavesDto, apartamentoControleChavesDto }),
    { rotulo: 'Ferramenta', nome: 'Parafusadeira' });
});

test('conserva nome e rótulo do apartamento no recebimento de uma chave', () => {
  assert.deepEqual(itemDaRetirada({ nmTipoItem: 'APARTAMENTO', apartamentoControleChavesDto }),
    { rotulo: 'Apartamento', nome: 'Torre 1 · 101' });
});

test('não usa o nome de outro tipo quando o item está ausente', () => {
  assert.deepEqual(itemDaRetirada({ nmTipoItem: 'FERRAMENTA', apartamentoControleChavesDto }),
    { rotulo: 'Ferramenta', nome: '' });
  assert.deepEqual(itemDaRetirada(null), { rotulo: 'Item', nome: '' });
});

test('status com os mesmos nomes em português em todo o módulo', async () => {
  const { rotuloStatusRetirada, classeStatusRetirada } = await import('./itemControleChaves.ts');
  assert.equal(rotuloStatusRetirada('ABERTO'), 'Em campo');
  assert.equal(rotuloStatusRetirada('recebido'), 'Devolvida');
  assert.equal(rotuloStatusRetirada('CANCELADO'), 'Cancelada');
  assert.equal(rotuloStatusRetirada('OUTRO'), 'OUTRO');
  assert.equal(rotuloStatusRetirada(null), '—');
  assert.match(classeStatusRetirada('CANCELADO'), /slate/);
  assert.match(classeStatusRetirada('x'), /slate-100/);
});
