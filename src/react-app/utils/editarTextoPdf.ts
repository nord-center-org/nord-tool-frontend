import { decodePDFRawStream, PDFArray, PDFContentStream, PDFDict, PDFName, PDFRawStream, StandardFontEmbedder } from "pdf-lib";
import type { PDFDocument, PDFObject, PDFPage } from "pdf-lib";

export type TextoEditavelPdf = { id: string; texto: string; podeRedimensionar: boolean };
export type EdicaoTextoPdf = string | { texto: string; escala: number };
type NomeFontePadrao = Parameters<typeof StandardFontEmbedder.for>[0];

type Faixa = { inicio: number; fim: number };
type Token = Faixa & { tipo: "palavra" | "valor" | "nome" | "texto" | "array"; valor?: string; itens?: Token[] };
type Ocorrencia = TextoEditavelPdf & Faixa & {
  avanco?: (texto: string, tamanho: number) => number;
  tamanhoPt: number;
  redimensionamento?: { nome: string; inicio: number; operadorFim: number; tamanhoOriginal: string };
};
const LIMITE_FLUXO = 2 * 1024 * 1024;
const LIMITE_OBJETOS = 20_000;
const LIMITE_FLUXOS = 32;
const LIMITE_TEXTO = 2000;
const N = PDFName.of;
const latin1 = (b: number) => String.fromCharCode(b);
const fontes = new Set(["Courier", "Courier-Bold", "Courier-Oblique", "Courier-BoldOblique", "Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique", "Times-Roman", "Times-Bold", "Times-Italic", "Times-BoldItalic"]);
const especiais: Readonly<Record<number, string>> = {
  128: "€", 130: "‚", 131: "ƒ", 132: "„", 133: "…", 134: "†", 135: "‡", 136: "ˆ", 137: "‰", 138: "Š", 139: "‹", 140: "Œ", 142: "Ž",
  145: "‘", 146: "’", 147: "“", 148: "”", 149: "•", 150: "–", 151: "—", 152: "˜", 153: "™", 154: "š", 155: "›", 156: "œ", 158: "ž", 159: "Ÿ",
};
const codigoEspecial = new Map(Object.entries(especiais).map(([b, c]) => [c, Number(b)]));
const winAnsi = (b: number) => b >= 32 && b <= 126 || b >= 160 && b <= 255 ? latin1(b) : especiais[b];

function textoEmHex(texto: string) {
  if (texto.length > LIMITE_TEXTO) throw new Error("Use até 2.000 caracteres por trecho.");
  let hex = "<";
  for (const c of texto) {
    const b = c.charCodeAt(0);
    const codigo = c.length === 1 && ((b >= 32 && b <= 126) || (b >= 160 && b <= 255)) ? b : codigoEspecial.get(c);
    if (codigo === undefined) throw new Error("A fonte original não aceita um dos caracteres deste trecho.");
    hex += codigo.toString(16).padStart(2, "0");
  }
  return new TextEncoder().encode(hex + ">");
}

const ws = (b: number) => b === 0 || b === 9 || b === 10 || b === 12 || b === 13 || b === 32;
const delimitador = (b: number) => b === 40 || b === 41 || b === 60 || b === 62 || b === 91 || b === 93 || b === 123 || b === 125 || b === 47 || b === 37;
const digitoHex = (b: number) => b >= 48 && b <= 57 ? b - 48 : b >= 65 && b <= 70 ? b - 55 : b >= 97 && b <= 102 ? b - 87 : -1;
const octal = (b: number) => b >= 48 && b <= 55;

/** Lexer de operandos: strings, arrays, dicionários e comentários nunca viram operadores. */
function tokenizar(conteudo: Uint8Array): Token[] {
  let i = 0;
  let contagem = 0;
  function espacos() {
    while (i < conteudo.length) {
      if (ws(conteudo[i])) { i++; continue; }
      if (conteudo[i] !== 37) break;
      while (i < conteudo.length && conteudo[i] !== 10 && conteudo[i] !== 13) i++;
    }
  }
  function proximo(nivel = 0): Token {
    const inicio = i;
    if (++contagem > LIMITE_OBJETOS || nivel > 24 || i >= conteudo.length) throw new Error("Fluxo de conteúdo não suportado.");
    const b = conteudo[i++];
    if (b === 40) {
      let parenteses = 1;
      let valor = "";
      let valido = true;
      const acrescentar = (c: number) => {
        const glifo = winAnsi(c);
        if (!glifo || valor.length >= LIMITE_TEXTO) valido = false;
        else if (valido) valor += glifo;
      };
      while (i < conteudo.length && parenteses) {
        let c = conteudo[i++];
        if (c === 92) {
          c = conteudo[i++];
          if (c === 10 || c === 13) {
            if (c === 13 && conteudo[i] === 10) i++;
            continue;
          }
          if (octal(c)) {
            let v = c - 48;
            for (let n = 1; n < 3 && octal(conteudo[i]); n++) v = v * 8 + conteudo[i++] - 48;
            c = v & 255;
          } else c = ({ 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 } as Record<number, number>)[c] ?? c;
        } else if (c === 40) parenteses++;
        else if (c === 41 && --parenteses === 0) break;
        acrescentar(c);
      }
      if (parenteses) throw new Error("String PDF incompleta.");
      return { tipo: "texto", inicio, fim: i, valor: valido ? valor : undefined };
    }
    if (b === 60 && conteudo[i] !== 60) {
      let alto = -1;
      let valido = true;
      let valor = "";
      const acrescentar = (c: number) => {
        const glifo = winAnsi(c);
        if (!glifo || valor.length >= LIMITE_TEXTO) valido = false;
        else if (valido) valor += glifo;
      };
      while (i < conteudo.length && conteudo[i] !== 62) {
        const c = conteudo[i++];
        if (ws(c)) continue;
        const d = digitoHex(c);
        if (d < 0) throw new Error("String hexadecimal PDF inválida.");
        if (alto < 0) alto = d;
        else { acrescentar(alto * 16 + d); alto = -1; }
      }
      if (conteudo[i++] !== 62) throw new Error("String hexadecimal PDF incompleta.");
      if (alto >= 0) acrescentar(alto * 16);
      return { tipo: "texto", inicio, fim: i, valor: valido ? valor : undefined };
    }
    if (b === 91 || b === 60 && conteudo[i] === 60) {
      const dicionario = b === 60;
      const itens: Token[] = [];
      if (dicionario) i++;
      for (;;) {
        espacos();
        if (dicionario && conteudo[i] === 62 && conteudo[i + 1] === 62) { i += 2; break; }
        if (!dicionario && conteudo[i] === 93) { i++; break; }
        const item = proximo(nivel + 1);
        if (!dicionario) itens.push(item);
      }
      return dicionario ? { tipo: "valor", inicio, fim: i } : { tipo: "array", itens, inicio, fim: i };
    }
    if (delimitador(b) && b !== 47) throw new Error("Delimitador PDF inesperado.");
    let valor = b === 47 ? "" : latin1(b);
    while (i < conteudo.length && !ws(conteudo[i]) && !delimitador(conteudo[i])) {
      if (valor.length > 160) throw new Error("Operando PDF não suportado.");
      valor += latin1(conteudo[i++]);
    }
    if (b === 47) return { tipo: "nome", inicio, fim: i, valor };
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(valor) || valor === "false" || valor === "true" || valor === "null") {
      return { tipo: "valor", inicio, fim: i, valor };
    }
    return { tipo: "palavra", inicio, fim: i, valor };
  }
  const tokens: Token[] = [];
  for (;;) {
    espacos();
    if (i === conteudo.length) return tokens;
    const t = proximo();
    // Imagens inline contêm bytes arbitrários; não tente interpretar o restante do fluxo.
    if (t.tipo === "palavra" && (t.valor === "BI" || t.valor === "ID" || t.valor === "EI")) throw new Error("Imagem inline não suportada.");
    tokens.push(t);
  }
}

function fonteSuportada(pagina: PDFPage, nome: string) {
  const tabela = pagina.node.Resources()?.lookup(N("Font"));
  if (!(tabela instanceof PDFDict)) return;
  const f = tabela.lookup(N(nome));
  if (!(f instanceof PDFDict) || f.has(N("ToUnicode")) || f.has(N("FontDescriptor")) || f.has(N("Widths"))) return;
  const base = f.lookup(N("BaseFont"));
  return base instanceof PDFName && fontes.has(base.decodeText())
    && f.lookup(N("Subtype")) === N("Type1") && f.lookup(N("Encoding")) === N("WinAnsiEncoding") ? base.decodeText() as NomeFontePadrao : undefined;
}

function medirTrecho(fonte: NomeFontePadrao, espacoCaractere: number, espacoPalavra: number) {
  let metricas: ReturnType<typeof StandardFontEmbedder.for> | undefined;
  return (texto: string, tamanho: number) => {
    // A fonte original não aplica kerning automático a Tj/TJ.
    metricas ??= StandardFontEmbedder.for(fonte);
    const largura = [...texto].reduce((soma, glifo) => soma + metricas!.widthOfTextAtSize(glifo, 1000), 0);
    return largura + (texto.length * espacoCaractere + [...texto].filter(ch => ch === " ").length * espacoPalavra) * 1000 / tamanho;
  };
}

function lerOcorrencias(pagina: PDFPage, bytes: Uint8Array, iFluxo: number): Ocorrencia[] {
  let bt = false;
  let fonte: NomeFontePadrao | undefined;
  let nomeFonte = "", tamanhoOriginal = "";
  let tamanhoPt = 0, espacoCaractere = 0, espacoPalavra = 0;
  let modo = 0;
  let seq = 0;
  let args: Token[] = [];
  const marcacoes: boolean[] = [];
  const pilha: [NomeFontePadrao | undefined, number, number, number, number, string, string][] = [];
  const resultado: Ocorrencia[] = [];
  for (const t of tokenizar(bytes)) {
    if (t.tipo !== "palavra") { args.push(t); continue; }
    switch (t.valor) {
      case "BT": bt = true; fonte = undefined; break;
      case "ET": bt = false; fonte = undefined; break;
      case "q": pilha.push([fonte, modo, tamanhoPt, espacoCaractere, espacoPalavra, nomeFonte, tamanhoOriginal]); break;
      case "Q": [fonte, modo, tamanhoPt, espacoCaractere, espacoPalavra, nomeFonte, tamanhoOriginal] = pilha.pop() ?? [undefined, -1, 0, 0, 0, "", ""]; break;
      case "gs": fonte = undefined; break;
      case "BMC": marcacoes.push(false); break;
      case "BDC": marcacoes.push(true); break;
      case "EMC": marcacoes.pop(); break;
      case "Tr": modo = Number(args.at(-1)?.valor); break;
      case "Tc": espacoCaractere = Number(args.at(-1)?.valor); break;
      case "Tw": espacoPalavra = Number(args.at(-1)?.valor); break;
      case "Tf": {
        const [nome, tamanho] = args;
        tamanhoPt = Number(tamanho?.valor);
        nomeFonte = nome?.valor ?? "";
        tamanhoOriginal = tamanho?.valor ?? "";
        fonte = bt && args.length === 2 && nome.tipo === "nome" && nome.valor && tamanhoPt > 0 ? fonteSuportada(pagina, nome.valor) : undefined;
        break;
      }
      case "TJ": {
        const id = String(iFluxo) + ":" + String(seq++);
        const lista = args.length === 1 && args[0].tipo === "array" ? args[0].itens : undefined;
        if (!bt || !fonte || modo !== 0 || marcacoes.includes(true) || !lista?.length
          || !Number.isFinite(espacoCaractere + espacoPalavra + tamanhoPt)
          || lista.some(o => o.tipo !== "texto" && (o.tipo !== "valor" || !Number.isFinite(Number(o.valor))))) break;
        const avanco = medirTrecho(fonte, espacoCaractere, espacoPalavra);
        for (const [j, item] of lista.entries()) if (item.tipo === "texto" && item.valor?.trim()) {
          const podeRedimensionar = lista.length === 1 && tamanhoPt >= 0.01 && tamanhoPt <= 2000;
          resultado.push({ id: id + ":" + j, texto: item.valor, inicio: item.inicio, fim: item.fim,
            avanco, tamanhoPt, podeRedimensionar,
            redimensionamento: podeRedimensionar ? { nome: nomeFonte, inicio: args[0].inicio, operadorFim: t.fim, tamanhoOriginal } : undefined,
          });
        }
        break;
      }
      case "Tj": {
        const [str] = args;
        const id = String(iFluxo) + ":" + String(seq++);
        if (bt && fonte && modo === 0 && !marcacoes.includes(true) && args.length === 1 && str.tipo === "texto" && str.valor?.trim()) {
          const podeRedimensionar = Number.isFinite(espacoCaractere + espacoPalavra + tamanhoPt) && tamanhoPt >= 0.01 && tamanhoPt <= 2000;
          resultado.push({
            id, texto: str.valor, inicio: str.inicio, fim: str.fim, tamanhoPt, podeRedimensionar,
            avanco: podeRedimensionar ? medirTrecho(fonte, espacoCaractere, espacoPalavra) : undefined,
            redimensionamento: podeRedimensionar ? { nome: nomeFonte, inicio: str.inicio, operadorFim: t.fim, tamanhoOriginal } : undefined,
          });
        }
        break;
      }
    }
    args = [];
  }
  return resultado;
}

function analisarPagina(pdf: PDFDocument, indice: number) {
  const pagina = pdf.getPages()[indice];
  if (!pagina) return;
  const original = pagina.node.get(N("Contents"));
  const contents = pdf.context.lookup(original);
  const itens: PDFObject[] = contents instanceof PDFArray ? contents.asArray() : original ? [original] : [];
  if (itens.length > LIMITE_FLUXOS) return;
  let total = 0;
  const fluxos = itens.map((obj, i) => {
    try {
      const fluxo = pdf.context.lookup(obj);
      let bytes: Uint8Array;
      if (fluxo instanceof PDFContentStream) {
        if (fluxo.getUnencodedContentsSize() > LIMITE_FLUXO) return;
        bytes = fluxo.getUnencodedContents();
      } else if (fluxo instanceof PDFRawStream) {
        const filtro = fluxo.dict.lookup(N("Filter"));
        if ((filtro && filtro !== N("FlateDecode")) || fluxo.dict.has(N("DecodeParms")) || fluxo.getContentsSize() > LIMITE_FLUXO) return;
        bytes = filtro ? Uint8Array.from(decodePDFRawStream(fluxo).getBytes(LIMITE_FLUXO + 1)) : fluxo.getContents();
      } else return;
      total += bytes.length;
      if (bytes.length > LIMITE_FLUXO || total > 4 * LIMITE_FLUXO) return;
      return { bytes, ocorrencias: lerOcorrencias(pagina, bytes, i) };
    } catch { return; }
  });
  return { pagina, itens, fluxos, eraArray: contents instanceof PDFArray };
}

export function listarTextosPdf(pdf: PDFDocument, indice: number): TextoEditavelPdf[] {
  const dados = analisarPagina(pdf, indice);
  return dados?.fluxos.flatMap(f => f?.ocorrencias.map(({ id, texto, podeRedimensionar }) => ({ id, texto, podeRedimensionar })) ?? []) ?? [];
}

/** Altera o operando original (não sobrepõe texto). Só substitui streams da página selecionada. */
export function aplicarTextosPdf(pdf: PDFDocument, indice: number, edicoes: Readonly<Record<string, EdicaoTextoPdf>>) {
  const pares = Object.entries(edicoes);
  if (!pares.length) return;
  const dados = analisarPagina(pdf, indice);
  if (!dados) throw new Error("Esta página não tem trechos de texto compatíveis.");
  const mapa = new Map(pares.map(([id, valor]): [string, { texto: string; escala: number }] =>
    [id, typeof valor === "string" ? { texto: valor, escala: 1 } : valor]));
  if ([...mapa.values()].some(({ escala }) => !Number.isFinite(escala) || escala < 0.25 || escala > 4)) {
    throw new Error("Escolha um tamanho entre 25% e 400% do original.");
  }
  const disponiveis = new Set(dados.fluxos.flatMap(f => f?.ocorrencias.map(o => o.id) ?? []));
  if (pares.some(([id]) => !disponiveis.has(id))) throw new Error("Um dos trechos não é editável neste PDF.");
  const modificados = dados.fluxos.map(f => {
    if (!f) return;
    const mudancas = f.ocorrencias
      .filter(o => { const m = mapa.get(o.id); return m && (m.texto !== o.texto || m.escala !== 1); })
      .map(o => {
        const { texto: novo, escala } = mapa.get(o.id)!;
        const hex = textoEmHex(novo);
        if (escala !== 1 && !o.redimensionamento) {
          throw new Error("Este trecho não permite alterar o tamanho da fonte original.");
        }
        if (!o.avanco || escala === 1 && o.redimensionamento?.inicio === o.inicio) return { ...o, substituto: hex };
        const numero = (v: number) => v.toFixed(4).replace(/\.?0+$/, "");
        const tamanho = escala !== 1 ? Number(numero(o.tamanhoPt * escala)) : o.tamanhoPt;
        let delta: number;
        try { delta = o.avanco(novo, tamanho) - o.avanco(o.texto, o.tamanhoPt) * o.tamanhoPt / tamanho; }
        catch { throw new Error("A fonte original não aceita um dos caracteres deste trecho."); }
        if (!Number.isFinite(delta) || Math.abs(delta) > 2_000_000) throw new Error("A extensão do trecho é incompatível com a fonte original.");
        const ajuste = numero(delta);
        const encoder = new TextEncoder();
        const glifos = new TextDecoder().decode(hex);
        if (escala !== 1 && o.redimensionamento) {
          // Troca a fonte só neste operador e devolve o cursor à posição anterior aos próximos glifos.
          const nome = "/" + o.redimensionamento.nome;
          const corpo = !Number(ajuste) ? glifos + " Tj" : "[" + glifos + " " + ajuste + "] TJ";
          const comando = nome + " " + numero(tamanho) + " Tf " + corpo + " " + nome + " " + o.redimensionamento.tamanhoOriginal + " Tf";
          return { ...o, inicio: o.redimensionamento.inicio, fim: o.redimensionamento.operadorFim, substituto: encoder.encode(comando) };
        }
        // Compensa a mudança do cursor sem modificar kerning nem glifos vizinhos.
        const substituto = !Number(ajuste) ? hex : encoder.encode(glifos + " " + ajuste + " ");
        return { ...o, substituto };
      });
    if (!mudancas.length) return;
    const buffer = new Uint8Array(f.bytes.length + mudancas.reduce((d, o) => d + o.substituto.length - (o.fim - o.inicio), 0));
    let pos = 0;
    let saida = 0;
    for (const o of mudancas) {
      const anterior = f.bytes.subarray(pos, o.inicio);
      buffer.set(anterior, saida);
      saida += anterior.length;
      buffer.set(o.substituto, saida);
      saida += o.substituto.length;
      pos = o.fim;
    }
    buffer.set(f.bytes.subarray(pos), saida);
    return buffer;
  });
  if (!modificados.some(Boolean)) return;
  const novos = dados.itens.map((old, i) => modificados[i] ? pdf.context.register(pdf.context.flateStream(modificados[i]!)) : old);
  dados.pagina.node.set(N("Contents"), dados.eraArray ? pdf.context.obj(novos) : novos[0]);
}
