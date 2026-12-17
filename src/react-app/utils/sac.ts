/** Regras puras do SAC (sem React, testáveis em node). */

export type StatusChamado = "ABERTO" | "EM_ANDAMENTO" | "RESOLVIDO" | "RECUSADO";

export const STATUS_CHAMADO: { status: StatusChamado; rotulo: string; classe: string }[] = [
  { status: "ABERTO", rotulo: "Aberto", classe: "bg-blue-100 text-blue-700" },
  { status: "EM_ANDAMENTO", rotulo: "Em andamento", classe: "bg-amber-100 text-amber-800" },
  { status: "RESOLVIDO", rotulo: "Resolvido", classe: "bg-emerald-100 text-emerald-700" },
  { status: "RECUSADO", rotulo: "Recusado", classe: "bg-slate-200 text-slate-700" },
];

export const rotuloStatus = (s: string) => STATUS_CHAMADO.find(x => x.status === s)?.rotulo ?? s;
export const classeStatus = (s: string) => STATUS_CHAMADO.find(x => x.status === s)?.classe ?? "bg-slate-100 text-slate-600";

export const MAX_TITULO = 120;
export const MAX_DESCRICAO = 4000;
export const MAX_PRINTS = 6;
/** O servidor aceita até 5 MB por imagem; acima disso a imagem é reduzida antes de enviar. */
export const MAX_BYTES_PRINT = 4.8 * 1024 * 1024;

export interface RascunhoChamado { titulo: string; descricao: string }

/** O que falta para enviar (null = pode enviar). */
export function problemaDoRascunho(r: RascunhoChamado, prints: number): string | null {
  if (!r.titulo.trim()) return "Dê um título para o chamado.";
  if (r.titulo.trim().length > MAX_TITULO) return `O título deve ter no máximo ${MAX_TITULO} caracteres.`;
  if (!r.descricao.trim()) return "Descreva o que precisa mudar.";
  if (r.descricao.trim().length > MAX_DESCRICAO) return `A descrição deve ter no máximo ${MAX_DESCRICAO} caracteres.`;
  if (prints > MAX_PRINTS) return `No máximo ${MAX_PRINTS} imagens por chamado.`;
  return null;
}

export interface ChamadoResumo { cdStatus: string; dhCriacao: string; cdTipo?: string | null }

// ---------------------------------------------------------------- v6: tipo do chamado

export type TipoChamado = "ERRO" | "MELHORIA" | "DUVIDA";

/** Erro (algo não funciona), melhoria (uma ideia) ou dúvida; erro vai primeiro na esteira de quem administra. */
export const TIPOS_CHAMADO: { tipo: TipoChamado; rotulo: string; classe: string }[] = [
  { tipo: "ERRO", rotulo: "Erro", classe: "bg-red-100 text-red-700" },
  { tipo: "MELHORIA", rotulo: "Melhoria", classe: "bg-violet-100 text-violet-700" },
  { tipo: "DUVIDA", rotulo: "Dúvida", classe: "bg-sky-100 text-sky-700" },
];
export const TIPO_PADRAO: TipoChamado = "MELHORIA";
export const rotuloTipo = (t: string | null | undefined) => TIPOS_CHAMADO.find(x => x.tipo === (t ?? TIPO_PADRAO))?.rotulo ?? (t ?? "");
export const classeTipo = (t: string | null | undefined) => TIPOS_CHAMADO.find(x => x.tipo === (t ?? TIPO_PADRAO))?.classe ?? "bg-slate-100 text-slate-600";

/**
 * Ordem dos chamados. Para a pessoa ("pessoa"): em aberto primeiro (aberto, em andamento), depois os fechados; dentro
 * de cada grupo, os mais novos. v6, para quem administra ("admin"): erro primeiro e, depois, quem espera há mais tempo
 * (o mais antigo no topo), seja aberto ou em andamento; os fechados continuam no fim.
 */
export function ordenarChamados<T extends ChamadoResumo>(lista: T[], modo: "pessoa" | "admin" = "pessoa"): T[] {
  const peso = (s: string) => (s === "ABERTO" ? 0 : s === "EM_ANDAMENTO" ? 1 : 2);
  if (modo === "admin") {
    const fechado = (c: ChamadoResumo) => (concluido(c) ? 1 : 0);
    const erro = (c: ChamadoResumo) => (c.cdTipo === "ERRO" ? 0 : 1);
    return [...lista].sort((a, b) => fechado(a) - fechado(b) || erro(a) - erro(b) || a.dhCriacao.localeCompare(b.dhCriacao));
  }
  return [...lista].sort((a, b) => peso(a.cdStatus) - peso(b.cdStatus) || b.dhCriacao.localeCompare(a.dhCriacao));
}

/** v5: resolvido ou recusado sai da esteira e vai para "Concluídos". */
export const concluido = (c: ChamadoResumo) => c.cdStatus === "RESOLVIDO" || c.cdStatus === "RECUSADO";

/**
 * v5: os da esteira (aberto e em andamento) e os concluídos (os mais novos primeiro). v6: a esteira de quem
 * administra ("admin") vem com erro primeiro e quem espera há mais tempo no topo; a da pessoa, os mais novos primeiro.
 */
export function separarConcluidos<T extends ChamadoResumo>(lista: T[], modo: "pessoa" | "admin" = "pessoa"): { esteira: T[]; concluidos: T[] } {
  return {
    esteira: ordenarChamados(lista.filter(c => !concluido(c)), modo),
    concluidos: ordenarChamados(lista.filter(concluido)),
  };
}

/** Dias corridos entre duas datas "AAAA-MM-DD" (ou ISO com hora; só a data conta). */
const diasEntre = (de: string, ate: string) => {
  const utc = (iso: string) => { const [a, m, d] = iso.slice(0, 10).split("-").map(Number); return Date.UTC(a, m - 1, d); };
  return Math.round((utc(ate) - utc(de)) / 86_400_000);
};

/** v6: há quantos dias o chamado espera (desde que foi aberto até `hoje`, "AAAA-MM-DD"); nunca negativo. */
export const diasEsperando = (c: ChamadoResumo, hoje: string) => Math.max(0, diasEntre(c.dhCriacao, hoje));

/** "hoje", "1 dia", "9 dias". */
export const rotuloEspera = (dias: number) => (dias <= 0 ? "hoje" : dias === 1 ? "1 dia" : `${dias} dias`);

/** Data de hoje no aparelho, "AAAA-MM-DD" (sem passar pelo UTC). */
export function hojeLocal(agora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`;
}

// ---------------------------------------------------------------- v6: busca e filtros

export interface FiltroChamados { busca: string; idUsuario: number | null; status: string; tipo: string }
export const FILTRO_VAZIO: FiltroChamados = { busca: "", idUsuario: null, status: "", tipo: "" };

/** Minúsculas e sem acento, para a busca achar "duvida" em "Dúvida". */
const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * v6: filtra a lista já carregada. A busca procura no título, na descrição e no número ("#97" ou "97"); pessoa,
 * status e tipo vazios não filtram.
 */
export function filtrarChamados<T extends ChamadoResumo & { id: number; nmTitulo: string; txDescricao: string; idUsuario: number }>(
  lista: T[], filtro: FiltroChamados,
): T[] {
  const termo = normalizar(filtro.busca.trim());
  const numero = /^#?\d+$/.test(termo) ? Number(termo.replace("#", "")) : null;
  return lista.filter(c => {
    if (filtro.idUsuario !== null && c.idUsuario !== filtro.idUsuario) return false;
    if (filtro.status && c.cdStatus !== filtro.status) return false;
    if (filtro.tipo && (c.cdTipo ?? TIPO_PADRAO) !== filtro.tipo) return false;
    if (!termo) return true;
    if (numero !== null && c.id === numero) return true;
    return normalizar(c.nmTitulo).includes(termo) || normalizar(c.txDescricao).includes(termo);
  });
}

/** v6: quem abriu os chamados da lista, para o filtro de pessoa (sem repetir, em ordem alfabética). */
export function pessoasDosChamados(lista: { idUsuario: number; nmUsuario: string }[]): { id: number; nome: string }[] {
  const mapa = new Map<number, string>();
  lista.forEach(c => { if (!mapa.has(c.idUsuario)) mapa.set(c.idUsuario, c.nmUsuario); });
  return [...mapa].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

// ---------------------------------------------------------------- v6: concluídos por página, recusa, reabrir, excluir

/** O servidor manda os concluídos de 300 em 300 (a esteira vem sempre inteira). */
export const PAGINA_CONCLUIDOS = 300;
/** Uma página cheia indica que pode haver concluídos mais antigos. */
export const temMaisConcluidos = (naPagina: number) => naPagina >= PAGINA_CONCLUIDOS;

/** Id do concluído mais antigo da lista (para pedir os anteriores a ele), ou null se não há concluídos. */
export function antesDeConcluidos(lista: ({ id: number } & ChamadoResumo)[]): number | null {
  const ids = lista.filter(concluido).map(c => c.id);
  return ids.length ? Math.min(...ids) : null;
}

/** Junta a página nova à lista sem repetir chamado (o que já estava fica como está). */
export function juntarChamados<T extends { id: number }>(lista: T[], novos: T[]): T[] {
  const ids = new Set(lista.map(c => c.id));
  return [...lista, ...novos.filter(c => !ids.has(c.id))];
}

export const MSG_RECUSA_SEM_MOTIVO = "Diga por que o chamado foi recusado";

/** v6: o que impede salvar a resposta do administrador (null = pode salvar). Recusar exige o motivo. */
export function problemaDaResposta(statusAntes: string, status: string, texto: string): string | null {
  if (status === "RECUSADO" && status !== statusAntes && !texto.trim()) return MSG_RECUSA_SEM_MOTIVO;
  return null;
}

/** v6: dias depois de resolvido em que quem abriu ainda pode dizer "não resolveu". */
export const PRAZO_REABRIR_DIAS = 7;

/** v6: quem abriu pode reabrir o chamado resolvido há até 7 dias (`hoje` = "AAAA-MM-DD"). */
export function podeReabrir(c: ChamadoResumo & { dhAtualizacao?: string | null }, hoje: string): boolean {
  if (c.cdStatus !== "RESOLVIDO") return false;
  if (!c.dhAtualizacao) return true;
  return diasEntre(c.dhAtualizacao, hoje) <= PRAZO_REABRIR_DIAS;
}

/** v6: algum administrador já respondeu ou mudou o status. */
export const respondido = (c: { txResposta?: string | null; idUsuarioResposta?: number | null }) =>
  c.idUsuarioResposta != null || !!c.txResposta;

/**
 * v6: quem pode excluir. O administrador, só chamado sem resposta (spam ou duplicado: o resto se recusa com o motivo);
 * quem abriu, só o próprio, aberto e sem resposta.
 */
export function podeExcluir(c: ChamadoResumo & { txResposta?: string | null; idUsuarioResposta?: number | null }, admin: boolean): boolean {
  if (respondido(c)) return false;
  return admin || c.cdStatus === "ABERTO";
}

/** Quantos chamados ainda esperam os administradores (aberto ou em andamento). */
export const pendentes = (lista: ChamadoResumo[]) => lista.filter(c => c.cdStatus === "ABERTO" || c.cdStatus === "EM_ANDAMENTO").length;

// ---------------------------------------------------------------- exportação

export interface ChamadoExportado {
  id: number; nmTitulo: string; txDescricao: string; txTela: string | null; cdStatus: string; txResposta: string | null;
  nmUsuario: string; nmUsuarioResposta: string | null; dhCriacao: string; imagens: number[];
}

const data = (iso: string) => {
  const [d, h] = iso.split("T");
  const [a, m, dia] = d.split("-");
  return `${dia}/${m}/${a}${h ? ` ${h.slice(0, 5)}` : ""}`;
};

// ---------------------------------------------------------------- v4: exportação em PDF

/** Nome do PDF: chamados-sac-2026-11-04.pdf. */
export const nomePdfChamados = (hoje: string) => `chamados-sac-${hoje}.pdf`;

/** Data e hora como no app ("04/11/2026 15:30"). */
export const dataChamado = data;

/** Caracteres extras do Windows-1252 (o que a fonte padrão do PDF sabe escrever além do Latin-1). */
const CP1252 = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

/** Deixa o texto escrevível pela fonte padrão do PDF: emojis e símbolos de fora viram "?", tabs viram espaços. */
export function paraFontePdf(texto: string): string {
  let r = "";
  for (const ch of texto.replace(/\r\n?/g, "\n").replace(/\t/g, "  ")) {
    const c = ch.codePointAt(0)!;
    if (ch === "\n" || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || CP1252.includes(ch)) r += ch;
    else if (c >= 0x300 && c <= 0x36f) continue; // acento solto (já veio junto da letra no normalize)
    else r += "?";
  }
  return r;
}

/**
 * Quebra o texto em linhas que cabem em `largura` (medida por `medir`), respeitando as quebras de linha dele e
 * partindo palavras que sozinhas não cabem.
 */
export function quebrarTexto(texto: string, largura: number, medir: (t: string) => number): string[] {
  const linhas: string[] = [];
  for (const paragrafo of texto.normalize("NFC").split("\n")) {
    if (!paragrafo.trim()) { linhas.push(""); continue; }
    let atual = "";
    for (const palavra of paragrafo.split(/\s+/).filter(Boolean)) {
      const tentativa = atual ? `${atual} ${palavra}` : palavra;
      if (medir(tentativa) <= largura) { atual = tentativa; continue; }
      if (atual) linhas.push(atual);
      // palavra maior que a linha: parte em pedaços
      let resto = palavra;
      while (medir(resto) > largura && resto.length > 1) {
        let n = resto.length - 1;
        while (n > 1 && medir(resto.slice(0, n)) > largura) n--;
        linhas.push(resto.slice(0, n));
        resto = resto.slice(n);
      }
      atual = resto;
    }
    linhas.push(atual);
  }
  return linhas;
}

/** Tamanho da imagem para caber em maxL × maxA sem distorcer (nunca aumenta). */
export function encaixar(l: number, a: number, maxL: number, maxA: number): { l: number; a: number } {
  if (l <= 0 || a <= 0) return { l: 0, a: 0 };
  const f = Math.min(1, maxL / l, maxA / a);
  return { l: l * f, a: a * f };
}


// ---------------------------------------------------------------- botão do SAC (v3)

/** Primeiro nome, para a saudação ("Ana Maria Souza" → "Ana"). */
export const primeiroNome = (nome: string | null | undefined) => (nome ?? "").trim().split(/\s+/)[0]?.slice(0, 20) ?? "";

/** "Bom dia, Ana!" / "Boa tarde!" pela hora (0–23). */
export function saudacaoSac(nome: string | null | undefined, hora: number): string {
  const periodo = hora >= 5 && hora < 12 ? "Bom dia" : hora >= 12 && hora < 18 ? "Boa tarde" : "Boa noite";
  const n = primeiroNome(nome);
  return n ? `${periodo}, ${n}!` : `${periodo}!`;
}

/**
 * Onde o botão do SAC fica: escondido no próprio SAC; no Início, um pouco acima, para não cobrir o mascote das
 * novidades (que fica no canto); nas outras telas, no canto inferior direito.
 */
export function posicaoBotaoSac(caminho: string): "escondido" | "acima-do-mascote" | "canto" {
  if (caminho === "/sac" || caminho.startsWith("/sac/")) return "escondido";
  if (caminho === "/") return "acima-do-mascote";
  return "canto";
}
