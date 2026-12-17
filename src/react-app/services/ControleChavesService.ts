import { apiFetch } from './apiClient';

export type TipoItemControleChaves = 'APARTAMENTO' | 'FERRAMENTA';
export type StatusRetiradaControleChaves = 'ABERTO' | 'RECEBIDO' | 'CANCELADO';

/** Apartamento na busca da Nova Retirada; quando a chave está em campo, vem com quem está e desde quando. */
export interface ApartamentoControleChaves {
  idApartamentoVistoria: number; nmApartamentoVistoria: string;
  inEmCampo?: boolean; inEntregue?: boolean;
  cdCodigoRetirada?: string | null; nmPessoaRetirante?: string | null; dtRetirada?: string | null;
}
export interface FerramentaControleChaves {
  idFerramenta: number; nmFerramenta: string;
  inEmCampo?: boolean; cdCodigoRetirada?: string | null; nmPessoaRetirante?: string | null; dtRetirada?: string | null;
}
/** Obra = fase cadastrada (Nord 1, Nord 2, Energy...). idObra é o id da fase. */
export interface ObraControleChaves { idObra: string; nmObra: string }
export interface RetiranteControleChaves {
  idUserRetirada: number; nmPessoaRetirante: string; nmPermissaoRetirante?: string;
}
export interface LiberadorControleChaves {
  idUserLiberacao: number; nmPessoaLiberador: string; nmPermissaoLiberador?: string;
}
export interface RecebedorControleChaves {
  idUserRecebimento: number; nmPessoaRecebedor: string; nmPermissaoRecebedor?: string;
}
export interface RetiradaControleChaves {
  idRequisicao: number; cdCodigoRetirada: string; nmTipoItem: TipoItemControleChaves;
  apartamentoControleChavesDto?: ApartamentoControleChaves | null;
  ferramentaControleChavesDto?: FerramentaControleChaves | null;
  retiranteControleChavesDto: RetiranteControleChaves;
  liberadorControleChavesDto: LiberadorControleChaves;
  recebedorControleChavesDto?: RecebedorControleChaves | null;
  dtRetirada: string; dtRecebimento?: string | null; nmStatusRetiradaControle: StatusRetiradaControleChaves;
  dtPrevisaoDevolucao?: string | null; dsMotivo?: string | null; cdLoteRetirada?: string | null;
  idUserDevolucao?: number | null; nmPessoaDevolucao?: string | null;
  dtCancelamento?: string | null; nmPessoaCancelamento?: string | null; txMotivoCancelamento?: string | null;
  /** Registro antigo com dados que não batem: aparece, mas marcado. */
  inDadosIncompletos?: boolean;
}
export interface PessoaEmCampoControleChaves { idUserRetirada: number | null; nmPessoaRetirante: string; qtItens: number }
export interface DashboardControleChaves {
  qtChavesEmCampo: number; qtChavesNoQuadro: number; qtChavesEntregues: number;
  /** Retiradas em aberto, da que está há mais tempo em campo para a mais nova. */
  retiradasAbertas: RetiradaControleChaves[];
  porPessoa: PessoaEmCampoControleChaves[];
  /** Obra que o servidor aplicou; null quando a obra salva não existe mais (mostra todas). */
  idObraAplicada?: string | null;
}
export interface PaginaRetiradasControleChaves {
  itens: RetiradaControleChaves[]; total: number; pagina: number; limite: number;
}
export interface FiltroHistoricoControleChaves {
  busca?: string; status?: string; idObra?: string;
  /** AAAA-MM-DD (inclusive). */
  de?: string; ate?: string;
  idApartamento?: number; idFerramenta?: number; idRetirante?: number;
  limite?: number; pagina?: number;
}
/** Usuário ativo que pode retirar chave ou ferramenta. */
export interface PessoaControleChaves { id: number; nmNome: string; nmCargo?: string | null; nmEmpresa?: string | null }
export interface NovaRetiradaControleChaves {
  nmTipoItem: TipoItemControleChaves;
  idApartamentoVistoria?: number;
  idFerramenta?: number;
  /** Usuário que está retirando. Quem libera é o usuário logado. */
  idUserRetirada: number;
  /** AAAA-MM-DDTHH:mm, no horário de quem usa. */
  dtPrevisaoDevolucao?: string;
  dsMotivo?: string;
}
export interface NovaRetiradaLoteControleChaves {
  nmTipoItem: TipoItemControleChaves;
  idsItem: number[];
  idUserRetirada: number;
  dtPrevisaoDevolucao?: string;
  dsMotivo?: string;
}
export interface ConfiguracaoControleChaves {
  /** Vazio = todos os cargos com acesso de escrita podem liberar. */
  idsCargosLiberadores: number[];
  inPodeLiberar: boolean;
  inPodeCancelar: boolean;
}

const BASE_PATH = '/controleChaves';

const lista = <T>(conteudo: unknown): T[] => (Array.isArray(conteudo) ? conteudo as T[] : []);

export const ControleChavesService = {
  listarPessoas() {
    return apiFetch<PessoaControleChaves[]>(`${BASE_PATH}/pessoas`);
  },
  async listarObras(options: { signal?: AbortSignal } = {}) {
    const conteudo = await apiFetch<unknown>(`${BASE_PATH}/obras`, { signal: options.signal });
    if (!Array.isArray(conteudo)) throw new Error('Formato inválido ao carregar as obras.');
    return conteudo as ObraControleChaves[];
  },
  /** grupo: QUADRO (não entregue e sem retirada aberta) ou ENTREGUE; sem grupo = todos. */
  async listarApartamentos(busca: string, options: { idObra?: string; grupo?: 'QUADRO' | 'ENTREGUE'; limite?: number; pagina?: number; signal?: AbortSignal } = {}) {
    const params = new URLSearchParams({ busca, limite: String(options.limite ?? 20), pagina: String(options.pagina ?? 0) });
    if (options.idObra) params.set('idObra', options.idObra);
    if (options.grupo) params.set('grupo', options.grupo);
    return lista<ApartamentoControleChaves>(await apiFetch<unknown>(`${BASE_PATH}/apartamentos?${params}`, { signal: options.signal }));
  },
  async listarFerramentas(busca: string, options: { idObra?: string; limite?: number; pagina?: number; signal?: AbortSignal } = {}) {
    const params = new URLSearchParams({ busca, limite: String(options.limite ?? 20), pagina: String(options.pagina ?? 0) });
    if (options.idObra) params.set('idObra', options.idObra);
    return lista<FerramentaControleChaves>(await apiFetch<unknown>(`${BASE_PATH}/ferramentas?${params}`, { signal: options.signal }));
  },
  buscarDashboard(idObra?: string, options: { signal?: AbortSignal } = {}) {
    const params = new URLSearchParams();
    if (idObra) params.set('idObra', idObra);
    const consulta = params.toString();
    return apiFetch<DashboardControleChaves>(`${BASE_PATH}/dashboard${consulta ? `?${consulta}` : ''}`, { signal: options.signal });
  },
  listarHistorico(filtro: FiltroHistoricoControleChaves = {}, options: { signal?: AbortSignal } = {}) {
    const params = new URLSearchParams({
      busca: filtro.busca ?? '', status: filtro.status ?? '',
      limite: String(filtro.limite ?? 20), pagina: String(filtro.pagina ?? 0),
    });
    if (filtro.idObra) params.set('idObra', filtro.idObra);
    if (filtro.de) params.set('de', filtro.de);
    if (filtro.ate) params.set('ate', filtro.ate);
    if (filtro.idApartamento) params.set('idApartamento', String(filtro.idApartamento));
    if (filtro.idFerramenta) params.set('idFerramenta', String(filtro.idFerramenta));
    if (filtro.idRetirante) params.set('idRetirante', String(filtro.idRetirante));
    return apiFetch<PaginaRetiradasControleChaves>(`${BASE_PATH}/historico?${params}`, { signal: options.signal });
  },
  /** Retirada em campo pelo código (RET-2026-000123), só o número, ou a etiqueta QR do apartamento. */
  buscarAbertaPorCodigo(codigo: string) {
    return apiFetch<RetiradaControleChaves>(`${BASE_PATH}/retiradas/abertas/busca?${new URLSearchParams({ codigo })}`);
  },
  criarRetirada(payload: NovaRetiradaControleChaves) {
    return apiFetch<RetiradaControleChaves>(`${BASE_PATH}/retiradas`, { method: 'POST', body: JSON.stringify(payload) });
  },
  criarRetiradaLote(payload: NovaRetiradaLoteControleChaves) {
    return apiFetch<RetiradaControleChaves[]>(`${BASE_PATH}/retiradas/lote`, { method: 'POST', body: JSON.stringify(payload) });
  },
  /** Quem recebe é o usuário logado; quem devolveu é, por padrão, quem retirou. */
  receberRetirada(id: number, idUserDevolucao?: number) {
    return apiFetch<RetiradaControleChaves>(`${BASE_PATH}/retiradas/${id}/recebimento`, {
      method: 'PATCH', body: JSON.stringify(idUserDevolucao ? { idUserDevolucao } : {}),
    });
  },
  receberRetiradaLote(idsRequisicao: number[], idUserDevolucao?: number) {
    return apiFetch<RetiradaControleChaves[]>(`${BASE_PATH}/retiradas/recebimento`, {
      method: 'PATCH', body: JSON.stringify(idUserDevolucao ? { idsRequisicao, idUserDevolucao } : { idsRequisicao }),
    });
  },
  cancelarRetirada(id: number, txMotivoCancelamento: string) {
    return apiFetch<RetiradaControleChaves>(`${BASE_PATH}/retiradas/${id}/cancelamento`, {
      method: 'PATCH', body: JSON.stringify({ txMotivoCancelamento }),
    });
  },
  buscarConfiguracao() {
    return apiFetch<ConfiguracaoControleChaves>(`${BASE_PATH}/configuracao`);
  },
  salvarConfiguracao(idsCargosLiberadores: number[]) {
    return apiFetch<ConfiguracaoControleChaves>(`${BASE_PATH}/configuracao`, {
      method: 'PUT', body: JSON.stringify({ idsCargosLiberadores }),
    });
  },
};
