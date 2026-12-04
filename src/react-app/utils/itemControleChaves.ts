import type { RetiradaControleChaves } from '../services/ControleChavesService';

type ItemRetirada = Pick<RetiradaControleChaves,
  'nmTipoItem' | 'apartamentoControleChavesDto' | 'ferramentaControleChavesDto'>;

export function itemDaRetirada(retirada?: ItemRetirada | null): { rotulo: string; nome: string } {
  if (retirada?.nmTipoItem === 'FERRAMENTA') {
    return { rotulo: 'Ferramenta', nome: retirada.ferramentaControleChavesDto?.nmFerramenta ?? '' };
  }
  if (retirada?.nmTipoItem === 'APARTAMENTO') {
    return { rotulo: 'Apartamento', nome: retirada.apartamentoControleChavesDto?.nmApartamentoVistoria ?? '' };
  }
  return { rotulo: 'Item', nome: '' };
}
