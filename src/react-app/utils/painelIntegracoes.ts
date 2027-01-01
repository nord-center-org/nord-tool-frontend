/**
 * Painel de integrações, parte 1 (SPEC-40 E111): junta o que já existe (Defender e cofre do Windows no Exe, links
 * de integração da conta) e diz em palavras simples o que pede atenção. Só mostra: nada é revogado nem apagado.
 */
import type { IntegracaoToken } from "./integracao";

export const DIAS_SEM_USO = 60;
const DIA = 86_400_000;

/** "2026-12-01T10:00:00" como o servidor manda, lido como data local sem fuso. */
function dataDoServidor(dh: string | null | undefined): number | null {
  const m = dh?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)).getTime() : null;
}

const inicioDoDia = (ms: number) => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };

/** Dias de calendário desde o último uso, ou desde a criação quando nunca foi usado; null sem nenhuma data. */
export function diasSemUso(t: Pick<IntegracaoToken, "dhUltimoUso" | "dhCriacao">, agora: Date): number | null {
  const d = dataDoServidor(t.dhUltimoUso) ?? dataDoServidor(t.dhCriacao);
  return d === null ? null : Math.max(0, Math.round((inicioDoDia(agora.getTime()) - inicioDoDia(d)) / DIA));
}

export function situacaoLink(t: Pick<IntegracaoToken, "dhUltimoUso" | "dhCriacao">, agora: Date): { atencao: boolean; frase: string } {
  const dias = diasSemUso(t, agora);
  const nunca = !t.dhUltimoUso;
  if (dias === null) return { atencao: false, frase: "O servidor não contou quando foi usado." };
  if (dias >= DIAS_SEM_USO) return { atencao: true, frase: `${nunca ? "Nunca usado, criado" : "Sem uso"} há ${dias} dias. Se ninguém usa mais, revogue.` };
  if (nunca) return { atencao: false, frase: dias === 0 ? "Criado hoje e ainda não usado." : `Criado há ${dias} ${dias === 1 ? "dia" : "dias"} e ainda não usado.` };
  return { atencao: false, frase: dias === 0 ? "Usado hoje." : `Usado há ${dias} ${dias === 1 ? "dia" : "dias"}.` };
}

/** Só o endereço do servidor do aparelho, sem o token. */
export function servidorDoAparelho(api: string): string {
  try { return new URL(api).host; } catch { return "servidor desconhecido"; }
}

/** Os que pedem atenção primeiro, depois os mais recentes. */
export function ordenarLinks(lista: IntegracaoToken[], agora: Date): IntegracaoToken[] {
  return [...lista].sort((a, b) => Number(situacaoLink(b, agora).atencao) - Number(situacaoLink(a, agora).atencao) || (diasSemUso(a, agora) ?? 1e9) - (diasSemUso(b, agora) ?? 1e9));
}

/** O atalho da Segurança do Windows no menu Iniciar, em português ou inglês. */
export function atalhoSeguranca<T extends { nome: string }>(programas: T[]): T | null {
  return programas.find(p => /^(segurança do windows|windows security)$/i.test(p.nome.trim())) ?? null;
}
