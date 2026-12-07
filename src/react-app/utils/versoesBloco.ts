import type { VersaoBloco } from "../services/BlocoNotasService.ts";

/**
 * Compartilhamento v2: como cada versão anterior aparece na lista. O tamanho em caracteres e a diferença para o texto
 * atual ajudam a achar a versão certa (por exemplo, a mais longa, com o texto completo).
 */

const numero = new Intl.NumberFormat("pt-BR");

/** "12.345 caracteres". */
export function tamanhoTexto(n: number): string {
  return `${numero.format(n)} ${n === 1 ? "caractere" : "caracteres"}`;
}

/** "3.210 caracteres a mais que o atual", "a menos" ou "mesmo tamanho do atual". */
export function diferencaParaAtual(tamanhoVersao: number, tamanhoAtual: number): string {
  const d = tamanhoVersao - tamanhoAtual;
  if (d === 0) return "mesmo tamanho do atual";
  return `${tamanhoTexto(Math.abs(d))} a ${d > 0 ? "mais" : "menos"} que o atual`;
}

/** "Hoje, 22:01", "Ontem, 21:58" ou "05/12, 10:30" (no fuso de quem vê). */
export function quandoVersao(dh: string, agora: Date = new Date()): string {
  const d = new Date(dh);
  if (Number.isNaN(d.getTime())) return dh;
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dias = Math.round((dia(agora) - dia(d)) / 86_400_000);
  if (dias === 0) return `Hoje, ${hora}`;
  if (dias === 1) return `Ontem, ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${hora}`;
}

/** Linha de apoio de cada versão: tamanho, diferença e quem salvou por cima. */
export function detalheVersao(v: VersaoBloco, tamanhoAtual: number): string {
  const partes = [tamanhoTexto(v.nrTamanho), diferencaParaAtual(v.nrTamanho, tamanhoAtual)];
  if (v.nmAutor) partes.push(`substituída por ${v.nmAutor}`);
  return partes.join(" · ");
}

/** A versão com mais texto: costuma ser a que se quer de volta quando algo sumiu. */
export function maisLonga(versoes: VersaoBloco[]): VersaoBloco | null {
  return versoes.reduce<VersaoBloco | null>((m, v) => (!m || v.nrTamanho > m.nrTamanho ? v : m), null);
}

/** Nome da cópia feita a partir de uma versão: "Caderno do Estúdio (versão de Hoje, 22:01)". */
export function tituloDaCopia(titulo: string, v: VersaoBloco, agora: Date = new Date()): string {
  const sufixo = ` (versão de ${quandoVersao(v.dhRegistro, agora)})`;
  return (titulo.slice(0, 120 - sufixo.length) + sufixo).trim();
}
