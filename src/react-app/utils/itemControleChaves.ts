import type { RetiradaControleChaves, StatusRetiradaControleChaves } from '../services/ControleChavesService';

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

/** Os mesmos nomes de status em todo o módulo (painel, histórico, filtro, comprovante e exportação). */
export const ROTULOS_STATUS_RETIRADA: Record<StatusRetiradaControleChaves, string> = {
  ABERTO: 'Em campo',
  RECEBIDO: 'Devolvida',
  CANCELADO: 'Cancelada',
};

export function rotuloStatusRetirada(status?: string | null): string {
  const chave = (status ?? '').trim().toUpperCase() as StatusRetiradaControleChaves;
  return ROTULOS_STATUS_RETIRADA[chave] ?? (status?.trim() || '—');
}

/** Classes do selo de status (âmbar em campo, verde devolvida, cinza cancelada). */
export function classeStatusRetirada(status?: string | null): string {
  switch ((status ?? '').trim().toUpperCase()) {
    case 'ABERTO': return 'bg-amber-100 text-amber-800';
    case 'RECEBIDO': return 'bg-emerald-100 text-emerald-800';
    case 'CANCELADO': return 'bg-slate-200 text-slate-600';
    default: return 'bg-slate-100 text-slate-600';
  }
}
