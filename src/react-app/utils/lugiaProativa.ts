/**
 * Lugia v4 (fase 3, "proativa"): sugestões de agenda por regras, sem IA paga. Ela olha o Cronograma semanal dos
 * próximos dias, acha os dias cheios e sugere mover uma demanda pontual para um dia mais livre. Datas sempre AAAA-MM-DD.
 */
import type { CronogramaSemanalItem } from "../services/CronogramaSemanalService";
import { posicaoNoPeriodo } from "./periodoAgenda.ts";

/** Acima disto o dia está cheio. */
export const LIMITE_DIA = 5;
/** Quantos dias à frente a Lugia olha (contando hoje). */
export const HORIZONTE_DIAS = 7;
/** No máximo isto de sugestões na tela inicial. */
export const MAX_SUGESTOES = 3;

const NOMES = ["Domingo", "Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira", "Sábado"];
const CURTOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

const dois = (n: number) => String(n).padStart(2, "0");
const dataUtc = (iso: string) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
const paraYmd = (d: Date) => `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}`;

export function somarDias(iso: string, dias: number): string {
  const d = dataUtc(iso);
  d.setUTCDate(d.getUTCDate() + dias);
  return paraYmd(d);
}

/** "quinta" ou "quinta (11/12)" quando não for desta semana. */
export function nomeCurtoDoDia(iso: string, comData = false): string {
  const nome = CURTOS[dataUtc(iso).getUTCDay()];
  return comData ? `${nome} (${iso.slice(8, 10)}/${iso.slice(5, 7)})` : nome;
}

/** Aceita "dd/MM/aaaa HH:mm:ss" (backend), "aaaa-MM-dd" ou "aaaa-MM-ddTHH:mm". */
export function dataIso(valor?: string | null): string | null {
  if (!valor) return null;
  const [data] = valor.split(/[ T]/);
  if (!data) return null;
  if (data.includes("-")) return data.slice(0, 10);
  const [dia, mes, ano] = data.split("/");
  return dia && mes && ano ? `${ano}-${mes}-${dia}` : null;
}

/** Hora "HH:mm" da demanda (09:00 quando não tem). */
export function horaDe(valor?: string | null): string {
  const hora = valor?.split(/[ T]/)[1];
  return hora ? hora.slice(0, 5) : "09:00";
}

const conta = (item: CronogramaSemanalItem) => item.nmStatusCronograma !== "finalizada";

/** Demandas que ocupam o dia: fixas do dia da semana (menos as puladas) e pontuais cujo período cobre o dia. */
export function demandasDoDia(itens: CronogramaSemanalItem[], dia: string, puladas: ReadonlySet<string> = new Set()): CronogramaSemanalItem[] {
  const nome = NOMES[dataUtc(dia).getUTCDay()];
  return itens.filter(item => {
    if (!conta(item)) return false;
    if (item.flFixo) return item.nmDiaSemana === nome && !puladas.has(`${item.id}|${dia}`);
    return posicaoNoPeriodo(dataIso(item.dtAgendamento), dataIso(item.dtFimAgendamento), dia) !== null;
  });
}

export interface Sugestao {
  /** Estável, para "Agora não": id da demanda e dia de origem. */
  chave: string;
  item: CronogramaSemanalItem;
  de: string;
  para: string;
  cargaDe: number;
  cargaPara: number;
  texto: string;
}

/** Só a própria demanda pontual de um dia, ainda não finalizada e sem prazo antes do novo dia. */
function podeMover(item: CronogramaSemanalItem, dia: string, para: string): boolean {
  if (item.flFixo || item.flProprio === false || !conta(item) || !item.id) return false;
  const inicio = dataIso(item.dtAgendamento);
  const fim = dataIso(item.dtFimAgendamento);
  if (inicio !== dia || (fim && fim > inicio)) return false;
  const prazo = dataIso(item.dtPrazo);
  return !prazo || prazo >= para;
}

/** Dia livre (de segunda a sábado) mais perto da origem, dentro da janela; null se nenhum serve. */
function melhorDestino(carga: Map<string, number>, dias: string[], origem: string, limite: number): string | null {
  const cargaOrigem = carga.get(origem) ?? 0;
  // Domingo não entra: o Cronograma não tem rotina de domingo.
  const livres = dias.filter(d => d !== origem && dataUtc(d).getUTCDay() !== 0 && (carga.get(d) ?? 0) <= limite - 2 && (carga.get(d) ?? 0) < cargaOrigem - 1);
  if (!livres.length) return null;
  const distancia = (d: string) => Math.abs(dataUtc(d).getTime() - dataUtc(origem).getTime());
  livres.sort((a, b) => (carga.get(a) ?? 0) - (carga.get(b) ?? 0) || distancia(a) - distancia(b) || a.localeCompare(b));
  return livres[0];
}

const plural = (n: number) => `${n} ${n === 1 ? "demanda" : "demandas"}`;

/**
 * Sugestões da tela inicial: para cada dia cheio dos próximos dias, a demanda que dá para mover e o dia mais livre.
 * Uma por dia cheio, no máximo MAX_SUGESTOES, e cada mudança já conta na carga dos dias seguintes.
 */
export function sugestoesDaSemana(itens: CronogramaSemanalItem[], hoje: string, opcoes: {
  puladas?: ReadonlySet<string>; ignoradas?: ReadonlySet<string>; limite?: number; dias?: number; maximo?: number;
} = {}): Sugestao[] {
  const { puladas = new Set<string>(), ignoradas = new Set<string>(), limite = LIMITE_DIA, dias = HORIZONTE_DIAS, maximo = MAX_SUGESTOES } = opcoes;
  // A partir de amanhã: hoje já está em andamento.
  const janela = Array.from({ length: dias }, (_, i) => somarDias(hoje, i + 1));
  const carga = new Map(janela.map(d => [d, demandasDoDia(itens, d, puladas).length]));
  const usadas = new Set<number>();
  const sugestoes: Sugestao[] = [];
  for (const de of janela) {
    if (sugestoes.length >= maximo) break;
    if ((carga.get(de) ?? 0) <= limite) continue;
    const para = melhorDestino(carga, janela, de, limite);
    if (!para) continue;
    const candidatas = demandasDoDia(itens, de, puladas)
      .filter(item => podeMover(item, de, para) && !usadas.has(item.id!) && !ignoradas.has(`${item.id}|${de}`))
      // Sem prazo primeiro; depois a mais tarde do dia (a que mais pesa no fim do dia).
      .sort((a, b) => Number(!!a.dtPrazo) - Number(!!b.dtPrazo) || horaDe(b.dtAgendamento).localeCompare(horaDe(a.dtAgendamento)));
    const item = candidatas[0];
    if (!item) continue;
    const cargaDe = carga.get(de) ?? 0;
    const cargaPara = carga.get(para) ?? 0;
    usadas.add(item.id!);
    carga.set(de, cargaDe - 1);
    carga.set(para, cargaPara + 1);
    const semanaQueVem = dataUtc(para).getTime() - dataUtc(hoje).getTime() >= 6 * 86_400_000;
    const nomePara = nomeCurtoDoDia(para, semanaQueVem);
    sugestoes.push({
      chave: `${item.id}|${de}`, item, de, para, cargaDe, cargaPara,
      texto: `${nomePara.charAt(0).toUpperCase()}${nomePara.slice(1)} ${cargaPara ? `está mais livre (${plural(cargaPara)})` : "está livre"}. Quer mover “${item.nmCronogramaSemanal}” de ${nomeCurtoDoDia(de)} (${plural(cargaDe)}) para lá?`,
    });
  }
  return sugestoes;
}

/**
 * No formulário: ao agendar num dia cheio, um dia mais livre perto dele (entre 3 dias antes e 7 depois, nunca no
 * passado). null quando o dia não está cheio ou não há dia melhor.
 */
export function sugerirOutroDia(itens: CronogramaSemanalItem[], dia: string, hoje: string, opcoes: {
  idIgnorar?: number; puladas?: ReadonlySet<string>; limite?: number;
} = {}): { carga: number; para: string; cargaPara: number } | null {
  const { idIgnorar, puladas = new Set<string>(), limite = LIMITE_DIA } = opcoes;
  const outros = itens.filter(i => i.id !== idIgnorar);
  // O dia fica cheio com esta demanda: já tem o limite.
  const cargaDia = demandasDoDia(outros, dia, puladas).length;
  if (cargaDia < limite) return null;
  const janela = Array.from({ length: 11 }, (_, i) => somarDias(dia, i - 3)).filter(d => d >= hoje);
  const carga = new Map(janela.map(d => [d, demandasDoDia(outros, d, puladas).length]));
  carga.set(dia, cargaDia + 1);
  const para = melhorDestino(carga, janela, dia, limite);
  return para ? { carga: cargaDia, para, cargaPara: carga.get(para) ?? 0 } : null;
}

/** A demanda com o novo dia, no formato que o formulário do Cronograma manda para o serviço (mesma hora). */
export function moverPara(item: CronogramaSemanalItem, para: string): CronogramaSemanalItem {
  return {
    ...item,
    dtPrazo: dataIso(item.dtPrazo),
    dtAgendamento: `${para}T${horaDe(item.dtAgendamento)}`,
    dtFimAgendamento: null,
  };
}

/** "Agora não" fica guardado neste aparelho, por pessoa. */
export const chaveIgnoradas = (idUsuario?: number | null) => `nordtool.lugia.sugestoes.ignoradas.${idUsuario ?? "anonimo"}`;
