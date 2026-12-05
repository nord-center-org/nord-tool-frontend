/**
 * Lugia v6: no chat da Lugia dá para falar com a Lugia (IAs) ou com um assistente humano da Central da Equipe,
 * como o Rodolfo. A conversa com o Rodolfo vai para o login ligado à ficha dele; a resposta fica gravada como dele.
 */

export const ASSISTENTE_LUGIA = "lugia";

export interface AssistenteLugia {
  codigo: string;
  nome: string;
  cargo?: string | null;
  cor?: string | null;
  /** Só para quem administra a Lugia: o login que responde pela ficha. */
  idUsuario?: number | null;
  nmUsuario?: string | null;
  disponivel: boolean;
  souEu: boolean;
}

export interface OpcaoAssistente {
  codigo: string;
  nome: string;
  cargo?: string | null;
  disponivel: boolean;
}

/** Opções do seletor "Falar com": a Lugia primeiro, depois os assistentes (menos o próprio). */
export function opcoesAssistente(assistentes: AssistenteLugia[]): OpcaoAssistente[] {
  return [
    { codigo: ASSISTENTE_LUGIA, nome: "Lugia", cargo: "IAs", disponivel: true },
    ...assistentes.filter(a => !a.souEu).map(a => ({ codigo: a.codigo, nome: a.nome, cargo: a.cargo, disponivel: a.disponivel })),
  ];
}

export const ehAssistenteHumano = (codigo: string | null | undefined): boolean => !!codigo && codigo !== ASSISTENTE_LUGIA;

export const assistentePorCodigo = (assistentes: AssistenteLugia[], codigo: string | null | undefined): AssistenteLugia | undefined =>
  codigo ? assistentes.find(a => a.codigo === codigo) : undefined;

/** Nome mostrado no balão: o do assistente quando a mensagem foi a resposta dele; senão, o de quem escreveu. */
export function autorDoBalao(m: { assistente?: string | null; nmAutor?: string | null }, assistentes: AssistenteLugia[]): string {
  if (m.assistente) return assistentePorCodigo(assistentes, m.assistente)?.nome ?? m.assistente;
  return m.nmAutor ?? "Pessoa";
}

/** Faixa no topo da conversa com um assistente, vista por quem pergunta ou por quem responde por ele. */
export function faixaDaConversa(
  c: { assistente?: string | null; idPessoa?: number | null; nmDono?: string | null },
  idUsuario: number | null | undefined,
  assistentes: AssistenteLugia[],
): string | null {
  if (!c.assistente) return null;
  const nome = assistentePorCodigo(assistentes, c.assistente)?.nome ?? c.assistente;
  return c.idPessoa != null && c.idPessoa === idUsuario
    ? `Conversa com ${c.nmDono ?? "uma pessoa"}. Você responde como ${nome}.`
    : `Conversa com ${nome}. Ele responde aqui; nenhuma IA é chamada.`;
}

export const avisoSemLogin = (nome: string, admin: boolean): string =>
  admin
    ? `${nome} ainda não está ligado a um login do NordTool. Escolha abaixo o login que responde por ele.`
    : `${nome} ainda não está ligado a um login do NordTool. Peça a quem administra a Lugia para ligar.`;
