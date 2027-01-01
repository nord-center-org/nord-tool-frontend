import { linkDoControle, normalizarCodigo } from "./sala.ts";

/**
 * Convite para a sala, etapa 40 do plano NordGames: o mesmo link do QR vai para o WhatsApp ou para o compartilhar do
 * celular, e o código de 4 letras fica de reserva no texto. O botão no painel da sala entra com a vez das Novidades;
 * o convidado sem conta (só apelido e avatar) depende do bilhete de convidado no backend, que ainda não existe.
 */
export interface Convite { titulo: string; texto: string; url: string }

export function montarConvite(origem: string, codigo: string, nomeJogo: string): Convite {
  const url = linkDoControle(origem, codigo);
  return {
    titulo: `${nomeJogo} no NordTool`,
    texto: `Bora jogar ${nomeJogo}? Abre o link no celular ou digita o código ${codigo} em Games → Controle.`,
    url,
  };
}

/** Link que abre o WhatsApp com a mensagem pronta (a pessoa escolhe o contato). */
export function linkWhatsApp(c: Convite): string {
  return `https://wa.me/?text=${encodeURIComponent(`${c.texto} ${c.url}`)}`;
}

type NavegadorConvite = {
  share?: (d: { title: string; text: string; url: string }) => Promise<void>;
  clipboard?: { writeText: (t: string) => Promise<void> };
};

/**
 * Compartilhar do aparelho, se houver; senão copia o link. Uma interação de quem convida, e o convidado só abre o link.
 */
export async function compartilharConvite(c: Convite, nav: NavegadorConvite | undefined = globalThis.navigator as NavegadorConvite | undefined):
  Promise<"compartilhado" | "cancelado" | "copiado" | "sem-suporte"> {
  if (nav?.share) {
    try { await nav.share({ title: c.titulo, text: c.texto, url: c.url }); return "compartilhado"; }
    catch (e) { if ((e as { name?: string })?.name === "AbortError") return "cancelado"; }
  }
  if (nav?.clipboard) {
    try { await nav.clipboard.writeText(`${c.texto} ${c.url}`); return "copiado"; } catch { /* sem permissão */ }
  }
  return "sem-suporte";
}

/** Só a vaga de anfitrião confirmada no jogo correto pode gerar um convite. */
export function salaAceitaParaConvite<T extends {jogo:string;codigo:string;estado:string;aceita:boolean}>(jogo:string,sala:T|null,erro:string|null=null):sala is T {
  return Boolean(jogo&&sala&&sala.jogo===jogo&&sala.estado==="conectado"&&sala.aceita===true&&!erro&&typeof sala.codigo==="string"&&sala.codigo.length===4&&normalizarCodigo(sala.codigo)===sala.codigo);
}
