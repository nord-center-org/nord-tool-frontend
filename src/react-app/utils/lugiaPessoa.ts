/**
 * Lugia v5: conversa com uma pessoa dentro do chat da Lugia. As mensagens ficam gravadas sem passar por
 * nenhuma IA; dono e pessoa veem a mesma conversa, com "lida" e contagem de não lidas para cada lado.
 */

/** Valor do seletor de modelo que troca a IA por uma pessoa. */
export const OPCAO_PESSOA = "pessoa";

export interface PessoaLugia {
  id: number;
  nome: string;
}

/** O que a lista de conversas precisa saber de cada uma (campos de pessoa só nas conversas com pessoa). */
export interface ConversaComPessoa {
  id: number;
  idDono?: number | null;
  nmDono?: string | null;
  idPessoa?: number | null;
  nmPessoa?: string | null;
  naoLidas?: number | null;
  lidaPeloOutroEm?: string | null;
  /** Lugia v6: conversa com um assistente humano (ex.: "rodolfo"). */
  assistente?: string | null;
}

export interface MensagemComAutor {
  papel: string;
  idAutor?: number | null;
  criadaEm?: string | null;
}

export type FiltroConversas = "todas" | "pessoas";

export const ehConversaComPessoa = (c: ConversaComPessoa | null | undefined): boolean => c?.idPessoa != null;

/** Só quem criou a conversa renomeia ou exclui; a pessoa convidada só conversa. */
export const souDono = (c: ConversaComPessoa, idUsuario: number | null | undefined): boolean =>
  c.idDono == null || c.idDono === idUsuario;

/** Nome de quem está do outro lado da conversa, visto por quem está logado. */
export function nomeDoOutro(c: ConversaComPessoa, idUsuario: number | null | undefined): string {
  if (!ehConversaComPessoa(c)) return "";
  return (souDono(c, idUsuario) ? c.nmPessoa : c.nmDono) ?? "Pessoa";
}

/** Mensagem escrita por quem está logado: numa conversa com pessoa vale o autor; com IA, o papel. */
export function ehMinha(m: MensagemComAutor, idUsuario: number | null | undefined): boolean {
  if (m.papel === "pessoa") return m.idAutor != null && m.idAutor === idUsuario;
  return m.papel === "usuario";
}

/** "lida" quando o outro lado abriu a conversa depois que a mensagem foi enviada. */
export function statusLeitura(criadaEm: string | null | undefined, lidaPeloOutroEm: string | null | undefined): "enviada" | "lida" {
  if (!criadaEm || !lidaPeloOutroEm) return "enviada";
  const enviada = Date.parse(criadaEm);
  const lida = Date.parse(lidaPeloOutroEm);
  return Number.isFinite(enviada) && Number.isFinite(lida) && lida >= enviada ? "lida" : "enviada";
}

/** Índice da última mensagem minha, onde aparece o "Enviada"/"Lida" (-1 se não houver). */
export function indiceUltimaMinha(mensagens: MensagemComAutor[], idUsuario: number | null | undefined): number {
  for (let i = mensagens.length - 1; i >= 0; i--) if (ehMinha(mensagens[i], idUsuario)) return i;
  return -1;
}

export const totalNaoLidas = (conversas: ConversaComPessoa[]): number =>
  conversas.reduce((soma, c) => soma + Math.max(0, c.naoLidas ?? 0), 0);

export function filtrarConversas<T extends ConversaComPessoa>(conversas: T[], filtro: FiltroConversas): T[] {
  return filtro === "pessoas" ? conversas.filter(ehConversaComPessoa) : conversas;
}
