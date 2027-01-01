/**
 * Regras puras do explorador de arquivos do Exe (SPEC-40 E019): o que o Exe devolve (src-tauri/src/explorador.rs),
 * as abas de cada painel e o tamanho legível. A tela fica em pages/FerramentaExplorador.tsx.
 */
import { normalizarBusca } from "./navegacao.ts";

export interface RaizExplorador { nome: string; caminho: string }
export interface ItemExplorador { nome: string; caminho: string; pasta: boolean; tamanho: number; modificado: number }
export interface PastaExplorador { caminho: string; trilha: RaizExplorador[]; itens: ItemExplorador[]; cortada: boolean }
/** Pré-visualização (parte 2): imagem em base64, texto, imagem grande demais ou nenhum (tipos que não são lidos). */
export interface PreviaExplorador { tipo: "imagem" | "texto" | "grande" | "nenhum"; mime: string; dados: string; cortado: boolean }

/** Uma aba: a pasta aberta nela. */
export interface Aba { id: number; caminho: string }
/** Um painel: as abas e qual está aberta. */
export interface Painel { abas: Aba[]; ativa: number }

export const MAX_ABAS = 8;

// Contenção E019: escrita só volta após correção de identidade, concorrência e permissões.
export const EXPLORADOR_ESCRITA_DISPONIVEL: boolean = false;
export const AVISO_EXPLORADOR_LEITURA = "Explorador temporariamente em modo somente leitura. As ações de arquivo, compactados e menu do Windows voltarão após a validação de segurança.";

export interface ResultadoPastaExplorador { chave: string; pasta: PastaExplorador | null }
export function chavePastaExplorador(aba: Aba, versao: number, recarga: number): string {
  return JSON.stringify([aba.id, aba.caminho, versao, recarga]);
}
export function pastaDaSolicitacao(resultado: ResultadoPastaExplorador | null, chave: string): PastaExplorador | null {
  return resultado?.chave === chave ? resultado.pasta : null;
}

const ehRaiz = (x: unknown): x is RaizExplorador =>
  !!x && typeof x === "object" && typeof (x as RaizExplorador).nome === "string" && typeof (x as RaizExplorador).caminho === "string";

const ehItem = (x: unknown): x is ItemExplorador => {
  const i = x as ItemExplorador;
  return ehRaiz(x) && typeof i.pasta === "boolean" && Number.isFinite(i.tamanho) && Number.isFinite(i.modificado);
};

/** As raízes que vieram do Exe; vazio fora do Exe ou com a permissão desligada. */
export function lerRaizes(v: unknown): RaizExplorador[] {
  return Array.isArray(v) ? v.filter(ehRaiz) : [];
}

/** A pasta que veio do Exe, ou null se a resposta não tem o formato esperado. */
export function lerPasta(v: unknown): PastaExplorador | null {
  const p = v as PastaExplorador | null;
  if (!p || typeof p !== "object" || typeof p.caminho !== "string" || !Array.isArray(p.itens) || !Array.isArray(p.trilha)) return null;
  return { caminho: p.caminho, trilha: p.trilha.filter(ehRaiz), itens: p.itens.filter(ehItem), cortada: p.cortada === true };
}

/** Painel novo com uma aba na pasta dada. */
export function painelNovo(caminho: string, id: number): Painel {
  return { abas: [{ id, caminho }], ativa: id };
}

/** Abre uma aba nova na pasta, ao lado da ativa, até 8 abas por painel (a mais antiga, que não seja a ativa, sai). */
export function abrirAba(p: Painel, caminho: string, id: number): Painel {
  let abas = [...p.abas];
  const pos = abas.findIndex(a => a.id === p.ativa);
  abas.splice(pos + 1, 0, { id, caminho });
  if (abas.length > MAX_ABAS) {
    const sai = abas.find(a => a.id !== p.ativa && a.id !== id);
    abas = abas.filter(a => a !== sai);
  }
  return { abas, ativa: id };
}

/** Fecha a aba; a vizinha da direita (ou da esquerda) fica ativa. A última aba nunca fecha. */
export function fecharAba(p: Painel, id: number): Painel {
  if (p.abas.length <= 1) return p;
  const pos = p.abas.findIndex(a => a.id === id);
  if (pos < 0) return p;
  const abas = p.abas.filter(a => a.id !== id);
  const ativa = p.ativa === id ? abas[Math.min(pos, abas.length - 1)].id : p.ativa;
  return { abas, ativa };
}

/** Troca a pasta da aba ativa. */
export function navegar(p: Painel, caminho: string): Painel {
  return { ...p, abas: p.abas.map(a => (a.id === p.ativa ? { ...a, caminho } : a)) };
}

export function abaAtiva(p: Painel): Aba {
  return p.abas.find(a => a.id === p.ativa) ?? p.abas[0];
}

/** "1,5 MB", "820 KB", "12 bytes". */
export function tamanhoLegivel(bytes: number): string {
  if (bytes < 1024) return `${bytes} ${bytes === 1 ? "byte" : "bytes"}`;
  const unidades = ["KB", "MB", "GB", "TB"];
  let v = bytes / 1024;
  let u = 0;
  while (v >= 1024 && u < unidades.length - 1) { v /= 1024; u++; }
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} ${unidades[u]}`;
}

/** O nome que a aba mostra: o último pedaço do caminho. */
export function nomeDaPasta(caminho: string): string {
  const partes = caminho.replace(/^\\\\\?\\/, "").split(/[\\/]/).filter(Boolean);
  return partes[partes.length - 1] ?? caminho;
}

/** Filtra os itens da pasta pelo texto digitado, sem acento e sem diferença de maiúsculas. */
export function filtrarItens(itens: ItemExplorador[], texto: string): ItemExplorador[] {
  const t = normalizarBusca(texto.trim());
  return t ? itens.filter(i => normalizarBusca(i.nome).includes(t)) : itens;
}

const TIPOS_PREVIA = ["imagem", "texto", "grande", "nenhum"];
const MIMES_IMAGEM = ["image/png", "image/jpeg", "image/gif", "image/bmp", "image/webp", "image/x-icon"];

/** A pré-visualização que veio do Exe; imagem só com um tipo de imagem conhecido e base64 válido, para virar data URL. */
export function lerPrevia(v: unknown): PreviaExplorador | null {
  const p = v as PreviaExplorador | null;
  if (!p || typeof p !== "object" || !TIPOS_PREVIA.includes(p.tipo) || typeof p.dados !== "string" || typeof p.mime !== "string") return null;
  if (p.tipo === "imagem" && (!MIMES_IMAGEM.includes(p.mime) || !/^[A-Za-z0-9+/]*={0,2}$/.test(p.dados))) return null;
  return { tipo: p.tipo, mime: p.mime, dados: p.dados, cortado: p.cortado === true };
}

/** Uma ação do explorador que entrou no registro da ponte (parte 3); `desfazivel` quando o registro sabe desfazer. */
export interface AcaoExplorador { id: number; resumo: string; desfazivel: boolean }

/** A entrada do registro que o Exe devolve depois de copiar, mover, renomear ou mandar para a lixeira. */
export function lerAcao(v: unknown): AcaoExplorador | null {
  const e = v as { id?: unknown; resumo?: unknown; desfazer?: unknown } | null;
  if (!e || typeof e !== "object" || typeof e.id !== "number" || typeof e.resumo !== "string") return null;
  return { id: e.id, resumo: e.resumo, desfazivel: e.desfazer != null };
}

/** Extensões que o Exe abre com o extrator do Windows (E020); a mesma lista do `compactados.rs`. */
export const EXTENSOES_COMPACTADAS = ["zip", "7z", "rar", "tar", "gz", "tgz", "bz2", "tbz2", "xz", "txz", "cab"];

export function ehCompactado(nome: string): boolean {
  const ponto = nome.lastIndexOf(".");
  return ponto > 0 && EXTENSOES_COMPACTADAS.includes(nome.slice(ponto + 1).toLowerCase());
}

export interface ConteudoCompactado { nomes: string[]; cortado: boolean }

/** O conteúdo de um compactado que veio do Exe; nomes que não são texto ficam de fora. */
export function lerConteudo(v: unknown): ConteudoCompactado | null {
  const c = v as { nomes?: unknown; cortado?: unknown } | null;
  if (!c || typeof c !== "object" || !Array.isArray(c.nomes)) return null;
  return { nomes: c.nomes.filter((n): n is string => typeof n === "string"), cortado: c.cortado === true };
}

/** A pasta e o nome de um caminho que veio do Windows (com \\ ou /), para abrir o explorador com o arquivo selecionado. */
export function pastaDoArquivo(caminho: string): { pasta: string; nome: string } | null {
  const corte = Math.max(caminho.lastIndexOf("\\"), caminho.lastIndexOf("/"));
  if (corte <= 0 || corte === caminho.length - 1) return null;
  const pasta = caminho.slice(0, corte);
  return { pasta: /^[A-Za-z]:$/.test(pasta) ? `${pasta}\\` : pasta, nome: caminho.slice(corte + 1) };
}

/** Um pedido do menu de contexto (E020): o caminho canônico que o Exe conferiu e um número único. */
export interface PedidoExplorador { id: number; caminho: string }

export function lerPedido(v: unknown): PedidoExplorador | null {
  const p = v as Partial<PedidoExplorador> | null;
  return p && typeof p === "object" && typeof p.id === "number" && typeof p.caminho === "string" && p.caminho ? { id: p.id, caminho: p.caminho } : null;
}

/** O pedido já preso à aba que foi aberta para ele. */
export interface PedidoNaAba extends PedidoExplorador { aba: number }

/**
 * O arquivo a selecionar para um pedido do menu: só na aba aberta para ele, pelo caminho completo (não pelo nome,
 * que pode repetir em outra pasta) e uma vez só.
 */
export function itemDoPedido(itens: ItemExplorador[], pedido: PedidoNaAba | null | undefined, abaAtivaId: number, usados: ReadonlySet<number>): ItemExplorador | null {
  if (!pedido || pedido.aba !== abaAtivaId || usados.has(pedido.id)) return null;
  return itens.find(i => !i.pasta && i.caminho === pedido.caminho) ?? null;
}
