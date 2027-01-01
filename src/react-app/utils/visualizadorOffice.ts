/**
 * Visualizador de Office (SPEC-40 E069): abre Word, Excel e PowerPoint no próprio aparelho, sem mandar para servidor
 * nenhum, com as bibliotecas de licença aberta que o NordTool já usa (mammoth, SheetJS e JSZip), como pede a P8.
 * Só mostra: nada é gravado. A tela fica em pages/FerramentaVisualizadorOffice.tsx.
 */
export type TipoOffice = "word" | "planilha" | "apresentacao";

export const ACEITA_OFFICE = ".docx,.xlsx,.xlsm,.xls,.ods,.csv,.pptx";
/** Acima disto o arquivo não abre, para não travar o aparelho. */
export const TAMANHO_MAXIMO = 50 * 1024 * 1024;
export const LINHAS_MAXIMAS = 1000;
export const COLUNAS_MAXIMAS = 60;

export interface Aba { nome: string; linhas: string[][]; cortada: boolean }
export interface Slide { numero: number; paragrafos: string[] }

/** O tipo pelo nome; formato antigo ou desconhecido devolve a frase do que fazer. */
export function tipoDoArquivo(nome: string): TipoOffice | { erro: string } {
  const ext = nome.toLowerCase().split(".").pop() ?? "";
  if (ext === "docx") return "word";
  if (["xlsx", "xlsm", "xls", "ods", "csv"].includes(ext)) return "planilha";
  if (ext === "pptx") return "apresentacao";
  if (ext === "doc" || ext === "ppt") return { erro: `O formato .${ext} é o antigo do Office. Salve como .${ext}x no Word ou no PowerPoint e abra de novo.` };
  return { erro: "Este visualizador abre Word (.docx), planilhas (.xlsx, .xls, .ods, .csv) e PowerPoint (.pptx)." };
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
function decodificar(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) => {
    if (e[0] !== "#") return ENTIDADES[e.toLowerCase()];
    const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
  });
}

/** O texto de um slide (XML do PresentationML): um item por parágrafo `<a:p>`, juntando os trechos `<a:t>`. */
export function textoDoSlide(xml: string): string[] {
  const paragrafos: string[] = [];
  for (const p of xml.match(/<a:p[\s>][\s\S]*?<\/a:p>/g) ?? []) {
    const partes = [...p.matchAll(/<a:t>([\s\S]*?)<\/a:t>|<a:br\/>/g)].map(m => (m[1] === undefined ? "\n" : decodificar(m[1])));
    const texto = partes.join("").trim();
    if (texto) paragrafos.push(texto);
  }
  return paragrafos;
}

/** Os slides na ordem do número do arquivo (slide1, slide2, … slide10). */
export function ordenarSlides(arquivos: Record<string, string>): Slide[] {
  return Object.entries(arquivos)
    .map(([caminho, xml]) => ({ numero: Number(/slide(\d+)\.xml$/i.exec(caminho)?.[1] ?? NaN), xml }))
    .filter(s => Number.isInteger(s.numero))
    .sort((a, b) => a.numero - b.numero)
    .map(s => ({ numero: s.numero, paragrafos: textoDoSlide(s.xml) }));
}

/** Corta a planilha para a tela aguentar e avisa quando cortou. */
export function cortarAba(nome: string, linhas: unknown[][]): Aba {
  const cortada = linhas.length > LINHAS_MAXIMAS || linhas.some(l => l.length > COLUNAS_MAXIMAS);
  return {
    nome,
    cortada,
    linhas: linhas.slice(0, LINHAS_MAXIMAS).map(l => Array.from(l.slice(0, COLUNAS_MAXIMAS), c => (c === null || c === undefined ? "" : String(c)))),
  };
}

const falhou = (tipo: string) => new Error(`Não deu para abrir ${tipo}. O arquivo pode estar quebrado ou protegido por senha.`);

export async function lerWord(dados: ArrayBuffer): Promise<string> {
  const mammoth = await import("mammoth");
  const r = await mammoth.convertToHtml({ arrayBuffer: dados }).catch(() => { throw falhou("o documento do Word"); });
  return r.value;
}

export async function lerPlanilha(dados: ArrayBuffer): Promise<Aba[]> {
  const XLSX = await import("xlsx");
  try {
    const livro = XLSX.read(new Uint8Array(dados), { type: "array" });
    return livro.SheetNames.map(nome => cortarAba(nome, XLSX.utils.sheet_to_json<unknown[]>(livro.Sheets[nome], { header: 1, raw: false, blankrows: false })));
  } catch { throw falhou("a planilha") }
}

export async function lerApresentacao(dados: ArrayBuffer): Promise<Slide[]> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(dados).catch(() => { throw falhou("a apresentação") });
  const nomes = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n));
  if (!nomes.length) throw falhou("a apresentação");
  const arquivos: Record<string, string> = {};
  for (const n of nomes) arquivos[n] = await zip.file(n)!.async("string");
  return ordenarSlides(arquivos);
}
