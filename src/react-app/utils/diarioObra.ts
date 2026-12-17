/** Regras puras do Diário de obra (FUNC-09), sem React (testáveis em node). */
import type { ItemRelatorio } from "./relatorioFotografico.ts";

export type StatusDia = "ABERTO" | "FECHADO";
export type TipoEvento = "ABERTO" | "FECHADO" | "REABERTO";

/** Mesmo limite do backend (DiarioObraServiceImpl.MAX_FOTOS). */
export const MAX_FOTOS = 40;
/** Quem tem ESCRITA abre até 7 dias para trás; o ADMIN do diário abre qualquer data (backend: MAX_DIAS_RETROATIVOS). */
export const MAX_DIAS_RETROATIVOS = 7;
/** A lista de dias abre com esta janela e "Ver dias mais antigos" busca a anterior do mesmo tamanho. */
export const DIAS_POR_PAGINA = 60;
/** Acima desta quantidade de fotos, o vídeo vem com "uma foto por dia" marcado. */
export const FOTOS_PARA_CAPA = 300;

export interface FotoDia { id: number; idDiario: number; idImagem?: number; txLegenda: string | null; nrOrdem: number; nmUsuario?: string | null; dhEnvio?: string }
/** Linha do histórico do dia. Sem id: montada a partir do próprio dia (registrado antes do histórico existir). */
export interface EventoDia {
  id?: number; idDiario: number; cdEvento: TipoEvento; idUsuario?: number | null; nmUsuario?: string | null; dhEvento?: string | null;
  txMotivo?: string | null; nrVersaoPdf?: number | null;
}
export interface DiaObra {
  id: number; idObra: number; dtDia: string; txResumo?: string | null; cdStatus: StatusDia; temPdf: boolean;
  idUsuarioCriacao?: number; nmCriacao?: string | null; nmFechamento?: string | null; dhCriacao?: string | null; dhFechamento?: string | null;
  qtFotos?: number; idFotoCapa?: number | null; fotos?: FotoDia[]; eventos?: EventoDia[]; txLegendaAchada?: string | null;
}

const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** "2026-12-01" → "01/12/2026". */
export const dataBr = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** "2026-12-05T17:42:10" → "05/12 17:42" (hora como veio do servidor, já em São Paulo). */
export function dataHoraBr(iso: string | null | undefined): string {
  if (!iso) return "";
  const [d, h] = iso.split("T");
  const [, m, dia] = d.split("-");
  return `${dia}/${m}${h ? ` ${h.slice(0, 5)}` : ""}`;
}

/** "2026-12-01" → "terça, 01/12/2026" (a data é do calendário, sem fuso). */
export function rotuloDia(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()]}, ${dataBr(iso)}`;
}

/** Dias corridos entre duas datas, contando as duas pontas (0 se o fim vem antes). */
export function diasNoPeriodo(de: string, ate: string): number {
  const ms = Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`);
  return Number.isFinite(ms) && ms >= 0 ? Math.round(ms / 86_400_000) + 1 : 0;
}

/** Soma (ou subtrai) dias de uma data ISO. */
export function somarDias(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Os dias que entram no PDF ou no vídeo: o período inteiro ou só os marcados; sempre do mais antigo ao mais novo. */
export function diasEscolhidos(dias: DiaObra[], marcados: Set<number> | null): DiaObra[] {
  return dias.filter(d => !marcados || marcados.has(d.id)).sort((a, b) => a.dtDia.localeCompare(b.dtDia));
}

/** Cada dia vira uma seção do PDF no padrão do Relatório fotográfico (título = dia; texto = resumo). */
export function itensDoPdf(dias: DiaObra[]): ItemRelatorio[] {
  return dias.map((d, n) => ({
    id: d.id, nrOrdem: n + 1, nmItem: rotuloDia(d.dtDia).replace(/^./, c => c.toUpperCase()), txOrientacao: null, txResposta: d.txResumo ?? null,
    fotos: (d.fotos ?? []).map((f, i) => ({ id: f.id, idItem: d.id, nrOrdem: i + 1, txLegenda: f.txLegenda, idImagem: f.idImagem })),
  }));
}

export interface QuadroVideo { idFoto: number; data: string; legenda: string | null }

/**
 * As fotos do vídeo de evolução em ordem cronológica (dia, depois a ordem da foto no dia). Com `umaPorDia`, só a
 * primeira foto de cada dia (a capa), para períodos longos.
 */
export function quadrosDoVideo(dias: DiaObra[], umaPorDia = false): QuadroVideo[] {
  return diasEscolhidos(dias, null).flatMap(d => {
    const fotos = [...(d.fotos ?? [])].sort((a, b) => a.nrOrdem - b.nrOrdem || a.id - b.id);
    return (umaPorDia ? fotos.slice(0, 1) : fotos).map(f => ({ idFoto: f.id, data: d.dtDia, legenda: f.txLegenda }));
  });
}

/** Segundos de vídeo: cada foto fica `porFoto` s; a transição é sobreposta. */
export const duracaoDoVideo = (fotos: number, porFoto: number) => Math.max(0, fotos * porFoto);

/** Duração para a tela: "45 s", "4 min", "1 h 05 min". */
export function duracaoTexto(segundos: number): string {
  const s = Math.max(0, Math.ceil(segundos));
  if (s < 60) return `${s} s`;
  const min = Math.round(s / 60);
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
}

/** Nome do arquivo: "Diário de obra - Obra X - 01-12-2026.pdf" ou "… - 01-11-2026 a 30-11-2026.mp4". */
export function nomeDoArquivo(obra: string | null | undefined, de: string, ate: string | null, ext: string): string {
  const f = (iso: string) => iso.split("-").reverse().join("-");
  const periodo = ate && ate !== de ? `${f(de)}-a-${f(ate)}` : f(de);
  // sem acento: alguns navegadores trocam o nome por "download" quando tem
  const base = ["Diario de obra", obra].filter(Boolean).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 _-]+/g, " ").trim().replace(/\s+/g, "-").slice(0, 60);
  return `${base}-${periodo}.${ext}`;
}

/** Texto que acompanha o PDF/vídeo no WhatsApp quando o aparelho não compartilha arquivos. */
export function textoParaCompartilhar(obra: string | null | undefined, de: string, ate: string | null, oQue: "PDF" | "vídeo"): string {
  const periodo = ate && ate !== de ? `de ${dataBr(de)} a ${dataBr(ate)}` : `de ${dataBr(de)}`;
  return `Diário de obra${obra ? ` (${obra})` : ""} ${periodo}: segue o ${oQue}.`;
}

/** Quantas fotos do dia estão sem legenda (conferência antes de fechar). */
export function semLegenda(dia: Pick<DiaObra, "fotos">): number {
  return (dia.fotos ?? []).filter(f => !(f.txLegenda ?? "").trim()).length;
}

/** O que falta antes de fechar: fotos sem legenda e resumo vazio. `null` quando está tudo preenchido. */
export function faltasParaFechar(dia: DiaObra): { semLegenda: number; resumoVazio: boolean; fotos: number } | null {
  const falta = { semLegenda: semLegenda(dia), resumoVazio: !(dia.txResumo ?? "").trim(), fotos: dia.fotos?.length ?? 0 };
  return falta.semLegenda > 0 || falta.resumoVazio ? falta : null;
}

/** Há quantos dias um dia anterior a hoje continua aberto (0 para hoje ou para o futuro). */
export const diasEmAberto = (dtDia: string, hoje: string) => Math.max(0, diasNoPeriodo(dtDia, hoje) - 1);

/** Dias anteriores a hoje que ainda estão abertos (sem PDF), do mais novo ao mais antigo. */
export function diasAbertos(dias: DiaObra[], hoje: string): DiaObra[] {
  return dias.filter(d => d.cdStatus === "ABERTO" && d.dtDia.slice(0, 10) < hoje).sort((a, b) => b.dtDia.localeCompare(a.dtDia));
}

/** A janela anterior da lista: os `DIAS_POR_PAGINA` dias antes de `desde`. */
export function janelaAnterior(desde: string, dias = DIAS_POR_PAGINA): { de: string; ate: string } {
  return { de: somarDias(desde, -dias), ate: somarDias(desde, -1) };
}

/** Junta páginas da lista sem repetir dias, do mais novo ao mais antigo. */
export function juntarDias(atuais: DiaObra[], novos: DiaObra[]): DiaObra[] {
  const ids = new Set(atuais.map(d => d.id));
  return [...atuais, ...novos.filter(d => !ids.has(d.id))].sort((a, b) => b.dtDia.localeCompare(a.dtDia));
}

/** Nova ordem dos ids das fotos ao mover a foto da posição `de` para `de + passo` (fora dos limites, nada muda). */
export function moverFoto(fotos: FotoDia[], de: number, passo: -1 | 1): number[] {
  const ids = fotos.map(f => f.id);
  const para = de + passo;
  if (de < 0 || de >= ids.length || para < 0 || para >= ids.length) return ids;
  [ids[de], ids[para]] = [ids[para], ids[de]];
  return ids;
}

/** Quantas fotos ainda cabem no dia (o resto da escolha fica de fora). */
export const fotosQueCabem = (noDia: number, escolhidas: number) => Math.max(0, Math.min(escolhidas, MAX_FOTOS - noDia));

/** Minúsculas e sem acento, para comparar a busca com o texto. */
export const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Trecho do texto em volta do que foi buscado (sem diferenciar acento e maiúscula), com "…" onde foi cortado.
 * `null` quando o texto não tem o termo.
 */
export function trechoDaBusca(texto: string | null | undefined, termo: string, folga = 40): string | null {
  // NFC: cada letra acentuada é um caractere só, então a posição no texto sem acento vale no texto original.
  const t = (texto ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  const q = semAcento(termo.replace(/\s+/g, " ").trim());
  if (!t || !q) return null;
  const i = semAcento(t).indexOf(q);
  if (i < 0) return null;
  const ini = Math.max(0, i - folga);
  const fim = Math.min(t.length, i + q.length + folga);
  return `${ini > 0 ? "…" : ""}${t.slice(ini, fim).trim()}${fim < t.length ? "…" : ""}`;
}

/** Rótulo de uma linha do histórico do dia. */
export function rotuloEvento(cd: TipoEvento): string {
  return cd === "ABERTO" ? "Aberto" : cd === "FECHADO" ? "Fechado" : "Reaberto";
}
