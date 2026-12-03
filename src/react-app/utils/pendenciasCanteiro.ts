/** Mapeamento de pendências, subaba Canteiro: regras puras (situação, atraso e relatório do dia). */

export type SituacaoRegistro = "ABERTA" | "NAO_CORRIGIDA" | "CORRIGIDA";

export interface RegistroPendencia {
  id: number;
  idPendencia: number;
  dtRegistro: string;
  cdSituacao: SituacaoRegistro;
  temFoto: boolean;
  txObservacao: string | null;
  nmUsuario: string | null;
}

export interface PendenciaCanteiro {
  id: number;
  nmLocal: string;
  txDescricao: string;
  dtOrigem: string;
  dtCorrigida: string | null;
  nmUsuario: string | null;
  registros: RegistroPendencia[];
}

/** yyyy-MM-dd → dd/mm. */
export const diaMes = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Hoje em yyyy-MM-dd no fuso de São Paulo (o mesmo do servidor). */
export function hojeIso(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

/** Dias corridos entre a origem e hoje (0 no mesmo dia). */
export function diasEmAberto(dtOrigem: string, hoje: string): number {
  const ms = Date.parse(`${hoje}T12:00:00Z`) - Date.parse(`${dtOrigem}T12:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

export type Estado = "nova" | "corrigida" | "nao-corrigida" | "a-revisar";

/**
 * nova: aberta hoje; corrigida: fechada; nao-corrigida: já revisada hoje e continua aberta;
 * a-revisar: de dias anteriores e ainda sem revisão hoje.
 */
export function estado(p: PendenciaCanteiro, hoje: string): Estado {
  if (p.dtCorrigida) return "corrigida";
  if (p.dtOrigem === hoje) return "nova";
  return p.registros.some(r => r.dtRegistro === hoje && r.cdSituacao === "NAO_CORRIGIDA") ? "nao-corrigida" : "a-revisar";
}

/** Rótulo da situação: "Corrigido", "Nova" ou "Não corrigido desde dd/mm". */
export function rotuloSituacao(p: PendenciaCanteiro, hoje: string): string {
  const e = estado(p, hoje);
  if (e === "corrigida") return "Corrigido";
  if (e === "nova") return "Nova";
  return `Não corrigido desde ${diaMes(p.dtOrigem)}`;
}

/** Primeira foto (antes) e a mais recente (depois), pelos registros com foto. */
export function fotosAntesDepois(p: PendenciaCanteiro): { antes: RegistroPendencia | null; depois: RegistroPendencia | null } {
  const comFoto = p.registros.filter(r => r.temFoto);
  const antes = comFoto[0] ?? null;
  const ultima = comFoto[comFoto.length - 1] ?? null;
  return { antes, depois: ultima && ultima !== antes ? ultima : null };
}

/** Abertas primeiro (mais antigas no topo), depois as corrigidas hoje. */
export function ordenar(lista: PendenciaCanteiro[]): PendenciaCanteiro[] {
  return [...lista].sort((a, b) => Number(!!a.dtCorrigida) - Number(!!b.dtCorrigida) || a.dtOrigem.localeCompare(b.dtOrigem) || a.id - b.id);
}

/** Texto do relatório do dia, pronto para colar nos grupos: abertas (com origem e dias em atraso), novas e corrigidas hoje. */
export function relatorioDoDia(lista: PendenciaCanteiro[], hoje: string, obra: string | null): string {
  const abertas = ordenar(lista).filter(p => !p.dtCorrigida && p.dtOrigem !== hoje);
  const novas = ordenar(lista).filter(p => !p.dtCorrigida && p.dtOrigem === hoje);
  const corrigidas = ordenar(lista).filter(p => p.dtCorrigida === hoje);
  const linha = (p: PendenciaCanteiro) => `• ${p.nmLocal}: ${p.txDescricao}`;
  const partes = [`*Pendências do canteiro${obra ? ` — ${obra}` : ""} — ${diaMes(hoje)}*`];
  partes.push("", `*Em aberto (${abertas.length})*`);
  partes.push(...(abertas.length
    ? abertas.map(p => { const d = diasEmAberto(p.dtOrigem, hoje); return `${linha(p)} — desde ${diaMes(p.dtOrigem)} (${d} ${d === 1 ? "dia" : "dias"} em atraso)`; })
    : ["• Nenhuma"]));
  partes.push("", `*Novas hoje (${novas.length})*`);
  partes.push(...(novas.length ? novas.map(linha) : ["• Nenhuma"]));
  if (corrigidas.length) partes.push("", `*Corrigidas hoje (${corrigidas.length})*`, ...corrigidas.map(linha));
  return partes.join("\n");
}
