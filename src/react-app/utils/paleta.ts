/**
 * Regras puras da paleta de comandos (SPEC-40 E016): telas do NordTool, calculadora e conversões de unidade.
 * A paleta abre com Ctrl+K no Web e no Apk, e com Alt+Espaço no Exe (src-tauri/src/paleta.rs).
 */
import { buscarNoMenu, normalizarBusca, type GrupoNavegacao } from "./navegacao.ts";

export type ResultadoPaleta =
  | { tipo: "tela"; titulo: string; grupo: string; path: string }
  | { tipo: "programa"; titulo: string; caminho: string }
  | { tipo: "arquivo"; titulo: string; pasta: string; caminho: string }
  | { tipo: "conta"; titulo: string; valor: string }
  | { tipo: "conversao"; titulo: string; valor: string }
  | { tipo: "perfil"; titulo: string; id: string; motivo: string }
  | { tipo: "obra"; titulo: string; id: number; atual: boolean };

/** Uma obra da conta como a paleta procura (E050, parte 2). */
export interface ObraNaPaleta { id: number; nome: string; atual: boolean }
export const MAX_OBRAS_PALETA = 3;

/** Um perfil de trabalho (E048) como a paleta procura: o nome e os nomes das telas e dos programas dele (E050). */
export interface PerfilNaPaleta { id: string; nome: string; itens: string[] }
export const MAX_PERFIS_PALETA = 3;

export const MAX_TELAS = 8;
export const MAX_PROGRAMAS = 5;
export const MAX_ARQUIVOS = 6;
/** Letras mínimas para a busca de arquivos do Exe (E017): menos que isso acharia quase tudo. */
export const MIN_BUSCA_ARQUIVOS = 2;

/** Um programa do menu Iniciar, como o Exe devolve (src-tauri/src/paleta.rs). */
export interface ProgramaDoWindows { nome: string; caminho: string }

/** O que veio do Exe, se for uma lista de programas; vazio fora do Exe ou com a permissão desligada. */
export function lerProgramas(v: unknown): ProgramaDoWindows[] {
  return Array.isArray(v)
    ? v.filter((x): x is ProgramaDoWindows => !!x && typeof x === "object" && typeof (x as ProgramaDoWindows).nome === "string" && typeof (x as ProgramaDoWindows).caminho === "string")
    : [];
}

/** Um arquivo das pastas da pessoa, como o Exe devolve (src-tauri/src/arquivos.rs). */
export interface ArquivoDoWindows { nome: string; pasta: string; caminho: string }

/** O que veio da busca do Exe, se for uma lista de arquivos; vazio fora do Exe ou com a permissão desligada. */
export function lerArquivos(v: unknown): ArquivoDoWindows[] {
  return Array.isArray(v)
    ? v.filter((x): x is ArquivoDoWindows => !!x && typeof x === "object" && ["nome", "pasta", "caminho"].every(k => typeof (x as Record<string, unknown>)[k] === "string"))
    : [];
}

/** Só vale perguntar ao Exe quando há letras bastantes e o texto não é uma conta nem uma conversão. */
export function buscaArquivosNoExe(termo: string): boolean {
  const t = termo.trim();
  return t.replace(/\s+/g, "").length >= MIN_BUSCA_ARQUIVOS && calcular(t) === null && converter(t) === null;
}

const numero = (n: number) =>
  new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 }).format(Math.abs(n) < 1e-12 ? 0 : n);

/**
 * Calculadora sem eval: + - * / ^, parênteses, % como "por cento" e vírgula ou ponto como decimal.
 * Devolve null quando o texto não é uma conta (precisa ter ao menos um operador) ou quando a conta não fecha.
 */
export function calcular(texto: string): number | null {
  const entrada = texto.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/");
  if (!entrada || !/^[\d.,+\-*/^%()]+$/.test(entrada) || !/[+\-*/^%]/.test(entrada.replace(/^-/, ""))) return null;
  let i = 0;
  const ver = () => entrada[i];

  function primario(): number {
    if (ver() === "(") {
      i++;
      const v = soma();
      if (ver() !== ")") throw new Error("parêntese aberto");
      i++;
      return v;
    }
    if (ver() === "-") { i++; return -primario(); }
    if (ver() === "+") { i++; return primario(); }
    const m = /^\d+(?:[.,]\d+)?/.exec(entrada.slice(i));
    if (!m) throw new Error("número esperado");
    i += m[0].length;
    let v = Number(m[0].replace(",", "."));
    if (ver() === "%") { i++; v /= 100; }
    return v;
  }
  function potencia(): number {
    const base = primario();
    if (ver() === "^") { i++; return base ** potencia(); }
    return base;
  }
  function produto(): number {
    let v = potencia();
    while (ver() === "*" || ver() === "/") {
      const op = entrada[i++];
      const d = potencia();
      if (op === "/" && d === 0) throw new Error("divisão por zero");
      v = op === "*" ? v * d : v / d;
    }
    return v;
  }
  function soma(): number {
    let v = produto();
    while (ver() === "+" || ver() === "-") {
      const op = entrada[i++];
      const d = produto();
      v = op === "+" ? v + d : v - d;
    }
    return v;
  }

  try {
    const v = soma();
    return i === entrada.length && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

type Unidade = { dimensao: string; fator: number; nome: string };

/** Fator para a unidade base de cada dimensão (m, m², m³, kg). Temperatura é à parte. */
const UNIDADES: Record<string, Unidade> = {
  mm: { dimensao: "comprimento", fator: 0.001, nome: "mm" },
  cm: { dimensao: "comprimento", fator: 0.01, nome: "cm" },
  m: { dimensao: "comprimento", fator: 1, nome: "m" },
  km: { dimensao: "comprimento", fator: 1000, nome: "km" },
  pol: { dimensao: "comprimento", fator: 0.0254, nome: "pol" },
  in: { dimensao: "comprimento", fator: 0.0254, nome: "pol" },
  pe: { dimensao: "comprimento", fator: 0.3048, nome: "pés" },
  pes: { dimensao: "comprimento", fator: 0.3048, nome: "pés" },
  ft: { dimensao: "comprimento", fator: 0.3048, nome: "pés" },
  cm2: { dimensao: "área", fator: 1e-4, nome: "cm²" },
  m2: { dimensao: "área", fator: 1, nome: "m²" },
  ha: { dimensao: "área", fator: 1e4, nome: "ha" },
  km2: { dimensao: "área", fator: 1e6, nome: "km²" },
  ml: { dimensao: "volume", fator: 1e-6, nome: "mL" },
  l: { dimensao: "volume", fator: 1e-3, nome: "L" },
  m3: { dimensao: "volume", fator: 1, nome: "m³" },
  g: { dimensao: "massa", fator: 1e-3, nome: "g" },
  kg: { dimensao: "massa", fator: 1, nome: "kg" },
  t: { dimensao: "massa", fator: 1000, nome: "t" },
};

const TEMPERATURA: Record<string, string> = { c: "°C", f: "°F", k: "K" };

function chaveDaUnidade(u: string): string {
  return normalizarBusca(u).replace("²", "2").replace("³", "3").replace(/^°/, "").replace(/\.$/, "");
}

function paraCelsius(v: number, u: string): number {
  return u === "c" ? v : u === "f" ? (v - 32) * 5 / 9 : v - 273.15;
}

function deCelsius(v: number, u: string): number {
  return u === "c" ? v : u === "f" ? v * 9 / 5 + 32 : v + 273.15;
}

/** "2,5 m em cm", "10 ha para m2", "30 c em f": o valor convertido, ou null quando o texto não é uma conversão. */
export function converter(texto: string): { valor: number; de: string; para: string } | null {
  const m = /^\s*(-?\d+(?:[.,]\d+)?)\s*([a-zA-Z°][a-zA-Z0-9°²³.]*)\s+(?:em|para|pra|to|->|=)\s+([a-zA-Z°][a-zA-Z0-9°²³.]*)\s*$/i.exec(texto);
  if (!m) return null;
  const valor = Number(m[1].replace(",", "."));
  const de = chaveDaUnidade(m[2]);
  const para = chaveDaUnidade(m[3]);
  if (TEMPERATURA[de] && TEMPERATURA[para]) {
    return { valor: deCelsius(paraCelsius(valor, de), para), de: TEMPERATURA[de], para: TEMPERATURA[para] };
  }
  const a = UNIDADES[de];
  const b = UNIDADES[para];
  if (!a || !b || a.dimensao !== b.dimensao) return null;
  return { valor: (valor * a.fator) / b.fator, de: a.nome, para: b.nome };
}

/**
 * Os resultados da paleta para o que a pessoa digitou: conta e conversão primeiro, depois as telas que ela pode abrir
 * e, no Exe, os programas do menu Iniciar e os arquivos achados pelo nome (E017), só com algo digitado, para a lista
 * não encher a paleta vazia. A ordem dos arquivos é a do Exe, que já põe primeiro o nome que começa com o termo.
 */
export function resultadosDaPaleta(
  termo: string, grupos: GrupoNavegacao[], programas: ProgramaDoWindows[] = [], arquivos: ArquivoDoWindows[] = [],
  prioridade: (r: ResultadoPaleta) => number = () => 0, perfis: PerfilNaPaleta[] = [], obras: ObraNaPaleta[] = [],
): ResultadoPaleta[] {
  const saida: ResultadoPaleta[] = [];
  const conta = calcular(termo);
  if (conta !== null) saida.push({ tipo: "conta", titulo: `${termo.trim()} =`, valor: numero(conta) });
  const conv = converter(termo);
  if (conv) saida.push({ tipo: "conversao", titulo: `${termo.trim()} =`, valor: `${numero(conv.valor)} ${conv.para}` });
  // A prioridade (uso e favoritos, E018) ordena cada tipo antes do limite, para o mais usado não ficar de fora.
  const primeiros = <T extends ResultadoPaleta>(itens: T[], max: number): T[] =>
    itens.map((r, i) => ({ r, i, p: prioridade(r) })).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, max).map(x => x.r);
  if (!termo.trim() || (conta === null && !conv)) {
    const telas: ResultadoPaleta[] = [];
    for (const g of buscarNoMenu(grupos, termo)) {
      for (const i of g.items) telas.push({ tipo: "tela", titulo: i.label, grupo: g.title, path: i.path });
    }
    saida.push(...primeiros(telas, MAX_TELAS));
    const palavras = normalizarBusca(termo).split(/\s+/).filter(Boolean);
    if (palavras.length > 0) {
      const bate = (t: string) => palavras.every(w => normalizarBusca(t).includes(w));
      saida.push(...perfis.flatMap((p): ResultadoPaleta[] => {
        if (bate(p.nome)) return [{ tipo: "perfil", titulo: p.nome, id: p.id, motivo: "" }];
        const item = p.itens.find(bate);
        return item ? [{ tipo: "perfil", titulo: p.nome, id: p.id, motivo: `tem ${item}` }] : [];
      }).slice(0, MAX_PERFIS_PALETA));
      saida.push(...obras.filter(o => bate(o.nome) || bate(`obra ${o.nome}`)).slice(0, MAX_OBRAS_PALETA)
        .map((o): ResultadoPaleta => ({ tipo: "obra", titulo: o.nome, id: o.id, atual: o.atual })));
      const achados: ResultadoPaleta[] = programas.filter(p => palavras.every(w => normalizarBusca(p.nome).includes(w)))
        .map(p => ({ tipo: "programa", titulo: p.nome, caminho: p.caminho }));
      saida.push(...primeiros(achados, MAX_PROGRAMAS));
      const docs: ResultadoPaleta[] = arquivos.map(a => ({ tipo: "arquivo", titulo: a.nome, pasta: a.pasta, caminho: a.caminho }));
      saida.push(...primeiros(docs, MAX_ARQUIVOS));
    }
  }
  return saida;
}

/** Ctrl+K ou Cmd+K abre a paleta no Web e no Apk com teclado. */
export function eAtalhoDaPaleta(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">): boolean {
  return (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k";
}
