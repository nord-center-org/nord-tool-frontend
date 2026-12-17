import type { RetiradaControleChaves } from '../services/ControleChavesService';
import { itemDaRetirada, rotuloStatusRetirada } from './itemControleChaves.ts';

/**
 * Regras de tela do Controle de Chaves v3 (sem React, testadas em controleChaves.test.ts).
 * As datas do servidor vêm sem fuso ("2026-12-16T08:30:00") e são lidas no horário local.
 */

export type NivelTempoEmCampo = 'normal' | 'atencao' | 'atrasada';

const MINUTO = 60_000;
export const HORAS_ATENCAO = 8;
export const HORAS_ATRASO = 24;
export const HORA_PADRAO_DEVOLUCAO = 17;

export const lerData = (valor?: string | null): number | null => {
  if (!valor) return null;
  const t = new Date(valor).getTime();
  return Number.isNaN(t) ? null : t;
};

/** Minutos desde a retirada (0 se a data falta ou está no futuro). */
export function minutosEmCampo(dtRetirada: string | null | undefined, agora: number): number {
  const inicio = lerData(dtRetirada);
  return inicio === null ? 0 : Math.max(0, Math.floor((agora - inicio) / MINUTO));
}

/** "15 min", "9 h 10 min", "1 d 3 h". */
export function formatarDuracao(minutos: number): string {
  const m = Math.max(0, Math.floor(minutos));
  if (m < 60) return `${m} min`;
  const horas = Math.floor(m / 60);
  if (horas < 24) {
    const resto = m % 60;
    return resto ? `${horas} h ${resto} min` : `${horas} h`;
  }
  const dias = Math.floor(horas / 24);
  const restoHoras = horas % 24;
  return restoHoras ? `${dias} d ${restoHoras} h` : `${dias} d`;
}

/** Passou da previsão de devolução (ou, sem previsão, está há mais de 24 h em campo). */
export function estaAtrasada(dtRetirada: string | null | undefined, dtPrevisao: string | null | undefined, agora: number): boolean {
  const previsao = lerData(dtPrevisao);
  if (previsao !== null) return previsao < agora;
  return minutosEmCampo(dtRetirada, agora) >= HORAS_ATRASO * 60;
}

/** Vermelho quando atrasada; âmbar depois de 8 h em campo; normal antes disso. */
export function nivelTempoEmCampo(dtRetirada: string | null | undefined, dtPrevisao: string | null | undefined, agora: number): NivelTempoEmCampo {
  if (estaAtrasada(dtRetirada, dtPrevisao, agora) || minutosEmCampo(dtRetirada, agora) >= HORAS_ATRASO * 60) return 'atrasada';
  return minutosEmCampo(dtRetirada, agora) >= HORAS_ATENCAO * 60 ? 'atencao' : 'normal';
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** AAAA-MM-DD no horário local. */
export function dataIso(data: Date): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

/** Previsão sugerida: hoje às 17h; depois das 17h, amanhã às 17h. Formato do campo datetime-local. */
export function previsaoPadrao(agora: Date): string {
  const alvo = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), HORA_PADRAO_DEVOLUCAO, 0, 0, 0);
  if (agora.getTime() >= alvo.getTime()) alvo.setDate(alvo.getDate() + 1);
  return `${dataIso(alvo)}T${doisDigitos(alvo.getHours())}:${doisDigitos(alvo.getMinutes())}`;
}

export type PeriodoRapido = 'hoje' | '7dias' | 'mes';

/** Atalhos do filtro de período do histórico (datas inclusivas). */
export function periodoRapido(periodo: PeriodoRapido, agora: Date): { de: string; ate: string } {
  const ate = dataIso(agora);
  if (periodo === 'hoje') return { de: ate, ate };
  if (periodo === '7dias') {
    const inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - 6);
    return { de: dataIso(inicio), ate };
  }
  return { de: dataIso(new Date(agora.getFullYear(), agora.getMonth(), 1)), ate };
}

export function totalPaginas(total: number, limite: number): number {
  if (!limite || limite <= 0) return 1;
  return Math.max(1, Math.ceil(Math.max(0, total) / limite));
}

/** Texto gravado na etiqueta QR de cada apartamento. */
export const PREFIXO_ETIQUETA = 'CHAVE:';
export const textoEtiqueta = (nomeApartamento: string) => `${PREFIXO_ETIQUETA}${nomeApartamento.trim()}`;

/** O que foi digitado ou lido pela câmera, pronto para a busca (sem espaços nas pontas, em maiúsculas). */
export function normalizarCodigoLido(texto: string): string {
  return texto.trim().replace(/\s+/g, ' ').toUpperCase();
}

const semAcento = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export interface PessoaFiltravel { id: number; nmNome: string; nmCargo?: string | null; nmEmpresa?: string | null }

/** Busca de "Retirado por": por nome, cargo ou empresa, sem ligar para acento. */
export function filtrarPessoas<T extends PessoaFiltravel>(pessoas: T[], busca: string): T[] {
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  if (!termos.length) return pessoas;
  return pessoas.filter(p => {
    const texto = semAcento([p.nmNome, p.nmCargo ?? '', p.nmEmpresa ?? ''].join(' '));
    return termos.every(t => texto.includes(t));
  });
}

/** Soma uma retirada para a pessoa (contagem guardada no aparelho). */
export function registrarRetirante(contagem: Record<string, number>, idPessoa: number): Record<string, number> {
  const chave = String(idPessoa);
  return { ...contagem, [chave]: (Number(contagem[chave]) || 0) + 1 };
}

/** As pessoas que mais retiraram neste aparelho, da que mais retirou para a que menos. */
export function retirantesFrequentes<T extends PessoaFiltravel>(pessoas: T[], contagem: Record<string, number>, quantidade = 5): T[] {
  return pessoas
    .filter(p => (Number(contagem[String(p.id)]) || 0) > 0)
    .sort((a, b) => (Number(contagem[String(b.id)]) || 0) - (Number(contagem[String(a.id)]) || 0)
      || a.nmNome.localeCompare(b.nmNome, 'pt-BR'))
    .slice(0, quantidade);
}

export const formatarDataHora = (valor?: string | null): string => {
  const t = lerData(valor);
  return t === null ? '—' : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(t);
};

export const formatarHora = (valor?: string | null): string => {
  const t = lerData(valor);
  return t === null ? '—' : new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(t);
};

export interface DadosComprovante {
  codigo: string;
  item: string;
  retirante: string;
  cargoEmpresa?: string | null;
  liberador: string;
  dtRetirada?: string | null;
  dtPrevisao?: string | null;
  motivo?: string | null;
}

/** Texto do comprovante para copiar ou mandar no WhatsApp. */
export function textoComprovante(d: DadosComprovante): string {
  const linhas = [
    `Retirada registrada · ${d.codigo}`,
    `Item: ${d.item}`,
    `Retirado por: ${d.retirante}${d.cargoEmpresa ? ` · ${d.cargoEmpresa}` : ''}`,
    `Liberado por: ${d.liberador}`,
    `Hora: ${formatarDataHora(d.dtRetirada)}`,
  ];
  if (d.dtPrevisao) linhas.push(`Devolver até: ${formatarDataHora(d.dtPrevisao)}`);
  if (d.motivo) linhas.push(`Motivo: ${d.motivo}`);
  return linhas.join('\n');
}

export const linkWhatsApp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

export const MOTIVOS_RAPIDOS = ['Vistoria', 'Reparo', 'Cliente', 'Limpeza', 'Outro'] as const;

export const COLUNAS_EXPORTACAO = [
  'Código', 'Item', 'Tipo', 'Retirado por', 'Liberado por', 'Retirada', 'Previsão', 'Motivo',
  'Devolvido por', 'Recebido por', 'Devolução', 'Status', 'Cancelamento',
] as const;

/** Linhas da planilha e do PDF do histórico, na ordem de COLUNAS_EXPORTACAO. */
export function linhasExportacao(retiradas: RetiradaControleChaves[]): string[][] {
  return retiradas.map(r => {
    const item = itemDaRetirada(r);
    const cancelamento = r.nmStatusRetiradaControle === 'CANCELADO'
      ? [r.nmPessoaCancelamento, r.txMotivoCancelamento].filter(Boolean).join(' · ')
      : '';
    return [
      r.cdCodigoRetirada ?? '',
      item.nome,
      item.rotulo,
      r.retiranteControleChavesDto?.nmPessoaRetirante ?? '',
      r.liberadorControleChavesDto?.nmPessoaLiberador ?? '',
      r.dtRetirada ? formatarDataHora(r.dtRetirada) : '',
      r.dtPrevisaoDevolucao ? formatarDataHora(r.dtPrevisaoDevolucao) : '',
      r.dsMotivo ?? '',
      r.nmPessoaDevolucao ?? '',
      r.recebedorControleChavesDto?.nmPessoaRecebedor ?? '',
      r.dtRecebimento ? formatarDataHora(r.dtRecebimento) : '',
      rotuloStatusRetirada(r.nmStatusRetiradaControle),
      cancelamento,
    ];
  });
}
