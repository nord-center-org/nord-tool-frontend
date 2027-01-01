/**
 * Catálogo local de ISOs (SPEC-40 E102): o SHA-256 de cada imagem, a soma esperada que o site de origem
 * publica e o resultado da conferência, guardados só neste aparelho. Só lê os arquivos; nada é enviado nem alterado.
 * A tela fica em pages/FerramentaCatalogoIso.tsx.
 */
import { Sha256 } from "./sha256.ts";

export const CHAVE = "nordtool:catalogo-iso";
export const LIMITE_ITENS = 300;
/** Tamanho de cada pedaço lido: grande o bastante para andar rápido, pequeno para a tela não travar. */
export const PEDACO = 8 * 1024 * 1024;

export type Conferencia = "confere" | "diferente" | "sem-soma";
export interface ItemIso { nome: string; bytes: number; sha256: string; esperado: string | null; conferidoEm: string; nota: string }

/** Só os 64 dígitos hexadecimais, em minúsculas; null se não for um SHA-256. */
export function normalizarSoma(texto: string): string | null {
  const s = texto.replace(/[\s:]/g, "").toLowerCase();
  return /^[0-9a-f]{64}$/.test(s) ? s : null;
}

/** Diz qual soma o texto parece ser, para explicar quando não é SHA-256. */
export function tipoDaSoma(texto: string): "sha256" | "sha1" | "md5" | "sha512" | null {
  const s = texto.replace(/[\s:]/g, "");
  if (!/^[0-9a-fA-F]+$/.test(s)) return null;
  return ({ 64: "sha256", 40: "sha1", 32: "md5", 128: "sha512" } as const)[s.length as 64 | 40 | 32 | 128] ?? null;
}

/** Lê um arquivo de somas (SHA256SUMS, .sha256, CHECKSUM): "soma  nome", "soma *nome" ou "SHA256 (nome) = soma". */
export function lerSomas(texto: string): Map<string, string> {
  const somas = new Map<string, string>();
  for (const linha of texto.split(/\r?\n/)) {
    const bsd = /^SHA256\s*\((.+)\)\s*=\s*([0-9a-fA-F]{64})\s*$/.exec(linha.trim());
    const gnu = /^([0-9a-fA-F]{64})\s+\*?(.+?)\s*$/.exec(linha.trim());
    const [nome, soma] = bsd ? [bsd[1], bsd[2]] : gnu ? [gnu[2], gnu[1]] : [null, null];
    if (nome && soma) somas.set(nomeBase(nome).toLowerCase(), soma.toLowerCase());
  }
  return somas;
}

/** "./pasta/ubuntu.iso" → "ubuntu.iso". */
export function nomeBase(caminho: string): string {
  return caminho.replace(/^\.\//, "").split(/[\\/]/).pop() ?? caminho;
}

/** A soma que vale para um arquivo: a do arquivo de somas pelo nome, ou a única do arquivo quando ele tem uma só. */
export function somaPara(nome: string, somas: Map<string, string>): string | null {
  const exata = somas.get(nome.toLowerCase());
  if (exata) return exata;
  return somas.size === 1 ? [...somas.values()][0] : null;
}

export function conferir(item: Pick<ItemIso, "sha256" | "esperado">): Conferencia {
  if (!item.esperado) return "sem-soma";
  return item.esperado === item.sha256 ? "confere" : "diferente";
}

/** Calcula o SHA-256 lendo o arquivo em pedaços. `aoAvancar` recebe de 0 a 1; `sinal` cancela. */
export async function calcularSha256(arquivo: Blob, aoAvancar?: (fracao: number) => void, sinal?: AbortSignal): Promise<string> {
  const hash = new Sha256();
  for (let inicio = 0; inicio < arquivo.size; inicio += PEDACO) {
    if (sinal?.aborted) throw new DOMException("Cancelado", "AbortError");
    hash.update(new Uint8Array(await arquivo.slice(inicio, inicio + PEDACO).arrayBuffer()));
    aoAvancar?.(Math.min(1, (inicio + PEDACO) / arquivo.size));
  }
  aoAvancar?.(1);
  return hash.digest();
}

/** Entra no catálogo no lugar do mesmo nome e tamanho, no topo; o mais antigo sai quando passa do limite. */
export function guardarItem(lista: ItemIso[], item: ItemIso): ItemIso[] {
  const resto = lista.filter(i => !(i.nome === item.nome && i.bytes === item.bytes));
  return [item, ...resto].slice(0, LIMITE_ITENS);
}

/** Grupos de itens com o mesmo SHA-256 e nomes diferentes: a mesma imagem guardada mais de uma vez. */
export function repetidas(lista: ItemIso[]): ItemIso[][] {
  const grupos = new Map<string, ItemIso[]>();
  for (const i of lista) grupos.set(i.sha256, [...(grupos.get(i.sha256) ?? []), i]);
  return [...grupos.values()].filter(g => g.length > 1);
}

function valido(i: unknown): i is ItemIso {
  const x = i as ItemIso;
  return !!x && typeof x.nome === "string" && Number.isFinite(x.bytes) && normalizarSoma(x.sha256 ?? "") === x.sha256
    && (x.esperado === null || normalizarSoma(x.esperado ?? "") === x.esperado) && typeof x.conferidoEm === "string" && typeof x.nota === "string";
}

export function lerCatalogo(armazenamento: Pick<Storage, "getItem">): ItemIso[] {
  try {
    const dados: unknown = JSON.parse(armazenamento.getItem(CHAVE) ?? "[]");
    return Array.isArray(dados) ? dados.filter(valido).slice(0, LIMITE_ITENS) : [];
  } catch { return []; }
}

export function guardarCatalogo(armazenamento: Pick<Storage, "setItem">, lista: ItemIso[]): void {
  try { armazenamento.setItem(CHAVE, JSON.stringify(lista.slice(0, LIMITE_ITENS))); } catch { /* sem espaço: segue só na tela */ }
}

/** 4700000000 → "4,38 GB". */
export function tamanho(bytes: number): string {
  const un = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes, i = 0;
  while (v >= 1024 && i < un.length - 1) { v /= 1024; i++; }
  return `${i ? v.toFixed(2).replace(".", ",") : v} ${un[i]}`;
}

const celula = (v: string) => { const t = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

/** O catálogo em CSV com ";" (abre direto no Excel em português), com as fórmulas neutralizadas. */
export function catalogoEmCsv(lista: ItemIso[]): string {
  const rotulo: Record<Conferencia, string> = { confere: "confere", diferente: "DIFERENTE", "sem-soma": "sem soma esperada" };
  const linhas = lista.map(i => [i.nome, String(i.bytes), i.sha256, i.esperado ?? "", rotulo[conferir(i)], i.conferidoEm, i.nota].map(celula).join(";"));
  return ["\uFEFFnome;bytes;sha256;esperado;resultado;conferido_em;nota", ...linhas].join("\r\n");
}
