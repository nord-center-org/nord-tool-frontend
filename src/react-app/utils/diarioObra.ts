/** Regras puras do Diário de obra (FUNC-09), sem React (testáveis em node). */
import type { ItemRelatorio } from "./relatorioFotografico.ts";

export type StatusDia = "ABERTO" | "FECHADO";

export interface FotoDia { id: number; idDiario: number; idImagem?: number; txLegenda: string | null; nrOrdem: number; nmUsuario?: string | null; dhEnvio?: string }
export interface DiaObra {
  id: number; idObra: number; dtDia: string; txResumo?: string | null; cdStatus: StatusDia; temPdf: boolean;
  idUsuarioCriacao?: number; nmCriacao?: string | null; nmFechamento?: string | null; dhFechamento?: string | null;
  qtFotos?: number; idFotoCapa?: number | null; fotos?: FotoDia[];
}

const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** "2026-12-01" → "01/12/2026". */
export const dataBr = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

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

/** As fotos do vídeo de evolução em ordem cronológica (dia, depois a ordem da foto no dia). */
export function quadrosDoVideo(dias: DiaObra[]): QuadroVideo[] {
  return diasEscolhidos(dias, null).flatMap(d => [...(d.fotos ?? [])].sort((a, b) => a.nrOrdem - b.nrOrdem || a.id - b.id)
    .map(f => ({ idFoto: f.id, data: d.dtDia, legenda: f.txLegenda })));
}

/** Segundos de vídeo: cada foto fica `porFoto` s; a transição é sobreposta. */
export const duracaoDoVideo = (fotos: number, porFoto: number) => Math.max(0, fotos * porFoto);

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
