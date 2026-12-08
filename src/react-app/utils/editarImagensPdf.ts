import {
  PDFArray, PDFContentStream, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, decodePDFRawStream,
} from "pdf-lib";

const N = PDFName.of;
const LIMITE_CONTEUDO = 8 * 1024 * 1024;
const LIMITE_IMAGEM = 12 * 1024 * 1024;
type Matriz = [number, number, number, number, number, number];

export type ImagemOriginalPdf = {
  id: string;
  nome: string;
  largura: number;
  altura: number;
  /** Caixa em pontos, no espaço original da página, sem rotação da tela. */
  caixa: { x: number; y: number; largura: number; altura: number };
};
export type SubstituicaoImagemPdf = { bytes: Uint8Array; tipo: "png" | "jpg" } | { remover: true };

const identidade = (): Matriz => [1, 0, 0, 1, 0, 0];
function concatenar(a: Matriz, b: Matriz): Matriz {
  return [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

const branco = (c: string) => [0, 9, 10, 12, 13, 32].includes(c.charCodeAt(0));
const limite = (c: string) => branco(c) || "()[]<>{}/%".includes(c);

/** Lexer de conteúdo: strings, comentários, arrays e dicionários não contêm operadores de página. */
function* tokens(s: string): Generator<string> {
  let i = 0;
  while (i < s.length) {
    const inicio = i, c = s[i++];
    if (branco(c)) continue;
    if (c === "%") {
      while (i < s.length && s[i] !== "\n" && s[i] !== "\r") i++;
      continue;
    }
    if (c === "(") {
      let n = 1;
      while (i < s.length && n) {
        const q = s[i++];
        if (q === "\\") i++;
        else if (q === "(") n++;
        else if (q === ")") n--;
      }
      if (n) throw new Error("String PDF incompleta");
      yield "(string)";
      continue;
    }
    if (c === "<" && s[i] !== "<") {
      const j = s.indexOf(">", i);
      if (j < 0) throw new Error("String PDF incompleta");
      i = j + 1;
      yield "<hex>";
      continue;
    }
    if ((c === "<" || c === ">") && s[i] === c) {
      i++;
      yield c + c;
      continue;
    }
    if (c === "/" || !limite(c)) while (i < s.length && !limite(s[i])) i++;
    yield s.slice(inicio, i);
  }
}

function objetosDesenhados(streams: string[]) {
  let ctm = identidade(), nivel = 0;
  let args: string[] = [];
  const pilha: Matriz[] = [];
  const usos = new Map<string, Matriz[]>();
  for (const s of streams) {
    for (const t of tokens(s)) {
      if (t === "[" || t === "<<") { nivel++; continue; }
      if (t === "]" || t === ">>") {
        if (--nivel < 0) throw new Error("Conteúdo PDF inválido");
        continue;
      }
      if (nivel) continue;
      if (t === "BI") throw new Error("Página contém imagem inline");
      if (t.startsWith("/") || t === "(string)" || t === "<hex>" || /^[-+.]?[0-9.]/.test(t)) {
        if (args.length < 8) args.push(t);
        continue;
      }
      if (t === "q") {
        if (pilha.length >= 256) throw new Error("Transformações demais");
        pilha.push(ctm);
      }
      if (t === "Q") ctm = pilha.pop() ?? identidade();
      if (t === "cm" && args.length === 6) {
        const numeros = args.map(Number);
        if (!numeros.every(Number.isFinite)) throw new Error("Transformação PDF inválida");
        ctm = concatenar(ctm, numeros as Matriz);
      }
      if (t === "Do" && args.length === 1 && args[0].startsWith("/")) {
        const chave = N(args[0].slice(1)).toString();
        const anteriores = usos.get(chave) ?? [];
        anteriores.push(ctm);
        usos.set(chave, anteriores);
      }
      args = [];
    }
  }
  if (nivel) throw new Error("Conteúdo PDF incompleto");
  return usos;
}

function obterPagina(pdf: PDFDocument, indice: number) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= pdf.getPageCount()) return;
  const pg = pdf.getPage(indice);
  const recursos = pg.node.Resources();
  const objetos = recursos?.lookupMaybe(PDFName.XObject, PDFDict);
  if (!recursos || !objetos) return;
  return { pg, recursos, objetos };
}

export function listarImagensPdf(pdf: PDFDocument, indice: number): ImagemOriginalPdf[] {
  try {
    const alvo = obterPagina(pdf, indice);
    if (!alvo) return [];
    const { pg, objetos } = alvo;
    const conteudo = pg.node.Contents();
    if (!conteudo) return [];
    const docs = conteudo instanceof PDFArray ? conteudo.asArray().map(v => pdf.context.lookup(v)) : [conteudo];
    const decoder = new TextDecoder("latin1");
    let restante = LIMITE_CONTEUDO;
    const strings = docs.map(s => {
      const bytes = s instanceof PDFContentStream ? s.getUnencodedContents()
        : s instanceof PDFRawStream ? decodePDFRawStream(s).getBytes(restante + 1)
          : undefined;
      if (!bytes || bytes.length > restante) throw new Error("Conteúdo PDF não suportado");
      restante -= bytes.length;
      return decoder.decode(bytes);
    });
    const usos = objetosDesenhados(strings);
    // Formulários sem recursos próprios podem usar os recursos da página; não os altere indiretamente.
    for (const [chave, ref] of objetos.entries()) {
      if (!usos.has(chave.toString())) continue;
      const obj = pdf.context.lookup(ref);
      if (!(obj instanceof PDFRawStream)) continue;
      if (obj.dict.get(N("Subtype")) === N("Form") && !obj.dict.lookupMaybe(PDFName.Resources, PDFDict)) return [];
    }
    const encontrados: ImagemOriginalPdf[] = [];
    for (const [chave, ref] of objetos.entries()) {
      const id = chave.toString();
      const pos = usos.get(id);
      if (pos?.length !== 1) continue;
      const obj = pdf.context.lookup(ref);
      if (!(obj instanceof PDFRawStream) || obj.dict.get(N("Subtype")) !== N("Image")
        || obj.dict.has(N("ImageMask"))) continue;
      const largura = obj.dict.lookupMaybe(N("Width"), PDFNumber)?.asNumber() ?? 0;
      const altura = obj.dict.lookupMaybe(N("Height"), PDFNumber)?.asNumber() ?? 0;
      const [a, b, c, d, e, f] = pos[0];
      const x = Math.min(0, a, c, a + c) + e, y = Math.min(0, b, d, b + d) + f;
      const w = Math.max(0, a, c, a + c) + e - x, h = Math.max(0, b, d, b + d) + f - y;
      if (![largura, altura, w, h].every(n => Number.isFinite(n) && n > 0)) continue;
      encontrados.push({ id, nome: chave.decodeText(), largura, altura, caixa: { x, y, largura: w, altura: h } });
    }
    return encontrados;
  } catch {
    return []; // Formato complexo: não adivinhar como ele foi desenhado.
  }
}

/** Substitui o XObject realmente desenhado, isolando recursos possivelmente compartilhados entre páginas. */
export async function aplicarImagensPdf(
  pdf: PDFDocument, indice: number, edits: Readonly<Record<string, SubstituicaoImagemPdf>>,
): Promise<void> {
  const entradas = Object.entries(edits);
  if (!entradas.length) return;
  const alvo = obterPagina(pdf, indice);
  const disponiveis = new Set(listarImagensPdf(pdf, indice).map(o => o.id));
  if (!alvo || entradas.some(([id]) => !disponiveis.has(id))) throw new Error("Esta imagem não pode ser substituída.");
  const novosObjetos = alvo.objetos.clone();
  for (const [id, troca] of entradas) {
    if ("remover" in troca) {
      // Um Form vazio preserva a sequência de operadores da página, sem desenhar a imagem antiga.
      const vazio = pdf.context.flateStream(new Uint8Array(), {
        Type: "XObject", Subtype: "Form", FormType: 1, BBox: [0, 0, 1, 1], Resources: {},
      });
      novosObjetos.set(N(id.slice(1)), pdf.context.register(vazio));
      continue;
    }
    if (!troca.bytes.length || troca.bytes.length > LIMITE_IMAGEM) throw new Error("Escolha uma imagem PNG ou JPEG de até 12 MB.");
    if (troca.tipo === "png") {
      // Confira o IHDR antes de o decoder alocar o mapa de pixels.
      const b = troca.bytes;
      if (b.length < 24 || ![137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => b[i] === n)
        || ![73, 72, 68, 82].every((n, i) => b[12 + i] === n)) throw new Error("Escolha um PNG válido.");
      const cabecalho = new DataView(b.buffer, b.byteOffset, b.byteLength);
      const w = cabecalho.getUint32(16), h = cabecalho.getUint32(20);
      if (w < 1 || h < 1 || w * h > 25_000_000) throw new Error("A imagem é grande demais para substituir.");
    }
    const img = await (troca.tipo === "png" ? pdf.embedPng(troca.bytes) : pdf.embedJpg(troca.bytes));
    if (img.width * img.height > 25_000_000) throw new Error("A imagem é grande demais para substituir.");
    await img.embed();
    novosObjetos.set(N(id.slice(1)), img.ref);
  }
  const novosRecursos = alvo.recursos.clone();
  novosRecursos.set(PDFName.XObject, novosObjetos);
  alvo.pg.node.set(PDFName.Resources, novosRecursos);
}
