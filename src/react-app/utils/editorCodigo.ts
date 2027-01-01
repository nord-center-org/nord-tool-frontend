/**
 * Editor de código leve (SPEC-40 E099, parte 1): ler e gravar o arquivo na codificação e no fim de linha em que ele
 * veio, achar e trocar, e recuar linhas. Puro e testado; a tela fica em pages/FerramentaEditorCodigo.tsx.
 */
export type Codificacao = "utf-8" | "utf-8-bom" | "utf-16le" | "windows-1252";
export type FimDeLinha = "CRLF" | "LF";
export const LIMITE_BYTES = 5 * 1024 * 1024;

/** Os 32 caracteres que o Windows-1252 põe de 0x80 a 0x9F (o resto até 0xFF é igual ao Latin-1). */
const CP1252 = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ";

/** Descobre a codificação: marca no começo (BOM), senão UTF-8 válido, senão o Windows-1252 dos arquivos antigos. */
export function detectar(bytes: Uint8Array): Codificacao {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return "utf-8-bom";
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return "utf-16le";
  try { new TextDecoder("utf-8", { fatal: true }).decode(bytes); return "utf-8"; } catch { return "windows-1252"; }
}

export function decodificar(bytes: Uint8Array, c: Codificacao): string {
  if (c === "utf-8-bom") return new TextDecoder("utf-8").decode(bytes.subarray(3));
  if (c === "utf-16le") return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  if (c === "windows-1252") return Array.from(bytes, b => (b >= 0x80 && b <= 0x9f ? CP1252[b - 0x80] : String.fromCharCode(b))).join("");
  return new TextDecoder("utf-8").decode(bytes);
}

/** Grava de volta na mesma codificação; no Windows-1252, o que não cabe vira "?" e volta contado em `perdidos`. */
export function codificar(texto: string, c: Codificacao): { bytes: Uint8Array; perdidos: number } {
  if (c === "utf-8") return { bytes: new TextEncoder().encode(texto), perdidos: 0 };
  if (c === "utf-8-bom") { const b = new TextEncoder().encode(texto); const s = new Uint8Array(b.length + 3); s.set([0xef, 0xbb, 0xbf]); s.set(b, 3); return { bytes: s, perdidos: 0 }; }
  if (c === "utf-16le") {
    const s = new Uint8Array(2 + texto.length * 2); s.set([0xff, 0xfe]);
    for (let i = 0; i < texto.length; i++) { const u = texto.charCodeAt(i); s[2 + i * 2] = u & 255; s[3 + i * 2] = u >> 8; }
    return { bytes: s, perdidos: 0 };
  }
  let perdidos = 0;
  const saida = Array.from(texto, ch => {
    const u = ch.codePointAt(0) ?? 63, k = CP1252.indexOf(ch);
    if (k >= 0 && !(u >= 0x80 && u <= 0x9f)) return 0x80 + k;
    if (u < 0x80 || (u >= 0xa0 && u <= 0xff)) return u;
    perdidos++; return 63;
  });
  return { bytes: Uint8Array.from(saida), perdidos };
}

export function fimDeLinha(texto: string): FimDeLinha {
  const crlf = (texto.match(/\r\n/g) ?? []).length, lf = (texto.match(/\n/g) ?? []).length - crlf;
  return crlf > lf ? "CRLF" : "LF";
}
/** O editor trabalha com "\n"; na hora de gravar volta para o fim de linha escolhido. */
export const paraEditar = (t: string) => t.replace(/\r\n?/g, "\n");
export const paraGravar = (t: string, f: FimDeLinha) => (f === "CRLF" ? t.replace(/\n/g, "\r\n") : t);

/** Posições de `termo` no texto (sem diferenciar maiúscula, se pedir). */
export function achar(texto: string, termo: string, diferenciar = false): number[] {
  if (!termo) return [];
  const t = diferenciar ? texto : texto.toLocaleLowerCase("pt-BR"), q = diferenciar ? termo : termo.toLocaleLowerCase("pt-BR");
  const pos: number[] = [];
  for (let i = t.indexOf(q); i >= 0 && pos.length < 10_000; i = t.indexOf(q, i + Math.max(1, q.length))) pos.push(i);
  return pos;
}

export function trocarTodos(texto: string, termo: string, novo: string, diferenciar = false): { texto: string; trocas: number } {
  const pos = achar(texto, termo, diferenciar);
  let saida = "", ultimo = 0;
  for (const p of pos) { saida += texto.slice(ultimo, p) + novo; ultimo = p + termo.length; }
  return { texto: saida + texto.slice(ultimo), trocas: pos.length };
}

/** Recua (ou volta o recuo de) todas as linhas tocadas pela seleção; devolve o texto e a seleção nova. */
export function recuar(texto: string, ini: number, fim: number, voltar: boolean, recuo = "  "): { texto: string; ini: number; fim: number } {
  const comeco = texto.lastIndexOf("\n", ini - 1) + 1;
  const bloco = texto.slice(comeco, fim), linhas = bloco.split("\n");
  let primeira = 0;
  const novas = linhas.map((l, i) => {
    if (!voltar) { if (i === 0) primeira = recuo.length; return recuo + l; }
    const tirar = l.startsWith(recuo) ? recuo.length : l.startsWith("\t") ? 1 : l.match(/^ +/)?.[0].length ?? 0;
    if (i === 0) primeira = -Math.min(tirar, ini - comeco);
    return l.slice(Math.min(tirar, recuo.length));
  });
  const novoBloco = novas.join("\n");
  return { texto: texto.slice(0, comeco) + novoBloco + texto.slice(fim), ini: Math.max(comeco, ini + primeira), fim: fim + (novoBloco.length - bloco.length) };
}

/** Linha e coluna (a partir de 1) de uma posição. */
export function linhaColuna(texto: string, pos: number): { linha: number; coluna: number } {
  const antes = texto.slice(0, pos);
  return { linha: (antes.match(/\n/g) ?? []).length + 1, coluna: pos - antes.lastIndexOf("\n") };
}

/** Nome da linguagem pela extensão, só para mostrar. */
export function linguagem(nome: string): string {
  const ext = /\.([a-z0-9]+)$/i.exec(nome)?.[1].toLowerCase() ?? "";
  const mapa: Record<string, string> = {
    ts: "TypeScript", tsx: "TypeScript", js: "JavaScript", jsx: "JavaScript", json: "JSON", md: "Markdown", sql: "SQL", py: "Python",
    java: "Java", rs: "Rust", cs: "C#", html: "HTML", css: "CSS", xml: "XML", yml: "YAML", yaml: "YAML", ps1: "PowerShell", bat: "Lote do Windows",
    ini: "INI", toml: "TOML", csv: "CSV", txt: "Texto", sh: "Shell", php: "PHP", vb: "Visual Basic", lsp: "AutoLISP", scr: "Script do AutoCAD",
  };
  return mapa[ext] ?? (ext ? ext.toUpperCase() : "Texto");
}
