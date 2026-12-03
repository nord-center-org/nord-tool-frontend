/**
 * Caixinha v2 (FUNC-19): devolve a planilha modelo da empresa preenchida. O arquivo .xlsx é editado direto no XML
 * (JSZip), célula por célula: estilos, mesclas, larguras, outras abas e fórmulas do modelo ficam como estavam, e o Excel
 * recalcula tudo ao abrir. Regras puras, testáveis em node.
 */
import JSZip from "jszip";

export type CampoModelo = "data" | "descricao" | "valor" | "responsavel" | "pago" | "lancado" | "comprovantes";

export const CAMPOS_MODELO: { id: CampoModelo; rotulo: string }[] = [
  { id: "data", rotulo: "Data" },
  { id: "descricao", rotulo: "Descrição (insumo)" },
  { id: "valor", rotulo: "Valor" },
  { id: "responsavel", rotulo: "Responsável" },
  { id: "pago", rotulo: "Pago (Sim/Não)" },
  { id: "lancado", rotulo: "Lançado (Sim/Não)" },
  { id: "comprovantes", rotulo: "Comprovantes (quantidade)" },
];

/** Células avulsas do cabeçalho do modelo (ex.: B2 = período). */
export type CelulaAvulsa = "periodo" | "nome" | "emissao";
export const CELULAS_AVULSAS: { id: CelulaAvulsa; rotulo: string }[] = [
  { id: "periodo", rotulo: "Período" },
  { id: "nome", rotulo: "Nome de quem presta contas" },
  { id: "emissao", rotulo: "Data da exportação" },
];

export interface ConfigModelo {
  aba: string;
  /** Primeira linha dos lançamentos (1 = primeira linha da planilha). */
  linhaInicial: number;
  /** Última linha que o modelo reserva para lançamentos (vazio = sem limite). */
  linhaFinal: number | null;
  /** Letra da coluna de cada campo (campos sem coluna ficam de fora). */
  colunas: Partial<Record<CampoModelo, string>>;
  celulas: Partial<Record<CelulaAvulsa, string>>;
}

export interface LancamentoModelo {
  /** dd/MM/yyyy */
  data: string;
  descricao: string;
  valor: number;
  responsavel: string;
  pago: boolean;
  lancado: boolean;
  comprovantes: number;
}

export type ValorCelula = { tipo: "numero"; valor: number } | { tipo: "texto"; valor: string } | { tipo: "data"; valor: string };

// ------------------------------------------------------------------ endereços

export const MAX_LINHAS_EXCEL = 1_048_576;

export function letraValida(letra: string): boolean {
  return /^[A-Z]{1,3}$/.test(letra) && indiceColuna(letra) <= 16384;
}

/** A → 1, Z → 26, AA → 27. */
export function indiceColuna(letra: string): number {
  return letra.toUpperCase().split("").reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0);
}

export function letraColuna(indice: number): string {
  let s = "";
  for (let n = indice; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export function separarEndereco(ref: string): { coluna: string; linha: number } | null {
  const m = /^([A-Z]{1,3})([1-9][0-9]*)$/.exec(ref.trim().toUpperCase());
  if (!m || !letraValida(m[1])) return null;
  const linha = Number(m[2]);
  return linha <= MAX_LINHAS_EXCEL ? { coluna: m[1], linha } : null;
}

/** Problemas da configuração (vazio = pode exportar). */
export function validarConfig(c: ConfigModelo): string[] {
  const erros: string[] = [];
  if (!c.aba) erros.push("Escolha a aba do modelo.");
  if (!Number.isInteger(c.linhaInicial) || c.linhaInicial < 1) erros.push("A primeira linha dos lançamentos deve ser 1 ou mais.");
  if (c.linhaFinal != null && (!Number.isInteger(c.linhaFinal) || c.linhaFinal < c.linhaInicial)) erros.push("A última linha não pode vir antes da primeira.");
  const usadas = Object.entries(c.colunas).filter(([, l]) => l);
  if (usadas.length === 0) erros.push("Marque a coluna de pelo menos um dado.");
  for (const [campo, l] of usadas) if (!letraValida(l!)) erros.push(`Coluna inválida para ${rotuloCampo(campo as CampoModelo)}: ${l}`);
  const letras = usadas.map(([, l]) => l);
  const repetidas = letras.filter((l, i) => letras.indexOf(l) !== i);
  if (repetidas.length) erros.push(`A coluna ${repetidas[0]} está em mais de um dado.`);
  for (const [k, ref] of Object.entries(c.celulas)) if (ref && !separarEndereco(ref)) erros.push(`Célula inválida para ${k}: ${ref}`);
  return erros;
}

const rotuloCampo = (c: CampoModelo) => CAMPOS_MODELO.find(x => x.id === c)?.rotulo ?? c;

// ------------------------------------------------------------------ o que vai em cada célula

/** dd/MM/yyyy → número de série do Excel (dias desde 30/12/1899). */
export function serialExcel(dataBr: string): number | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataBr);
  if (!m) return null;
  const t = Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const d = new Date(t);
  if (d.getUTCDate() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1) return null;
  return Math.round((t - Date.UTC(1899, 11, 30)) / 86_400_000);
}

export interface Preenchimento {
  celulas: Map<string, ValorCelula>;
  /** Lançamentos que não couberam entre a primeira e a última linha. */
  deFora: number;
}

export function montarPreenchimento(
  c: ConfigModelo,
  lancamentos: LancamentoModelo[],
  avulsas: Partial<Record<CelulaAvulsa, string>> = {},
): Preenchimento {
  const celulas = new Map<string, ValorCelula>();
  const cabem = c.linhaFinal == null ? Math.min(lancamentos.length, MAX_LINHAS_EXCEL - c.linhaInicial + 1) : Math.max(0, c.linhaFinal - c.linhaInicial + 1);
  lancamentos.slice(0, cabem).forEach((l, i) => {
    const linha = c.linhaInicial + i;
    const por: Record<CampoModelo, ValorCelula> = {
      data: { tipo: "data", valor: l.data },
      descricao: { tipo: "texto", valor: l.descricao },
      valor: { tipo: "numero", valor: l.valor },
      responsavel: { tipo: "texto", valor: l.responsavel },
      pago: { tipo: "texto", valor: l.pago ? "Sim" : "Não" },
      lancado: { tipo: "texto", valor: l.lancado ? "Sim" : "Não" },
      comprovantes: { tipo: "numero", valor: l.comprovantes },
    };
    for (const campo of CAMPOS_MODELO) {
      const letra = c.colunas[campo.id];
      if (letra) celulas.set(`${letra}${linha}`, por[campo.id]);
    }
  });
  for (const a of CELULAS_AVULSAS) {
    const ref = c.celulas[a.id]?.toUpperCase();
    const v = avulsas[a.id];
    if (ref && v != null && separarEndereco(ref)) celulas.set(ref, a.id === "emissao" ? { tipo: "data", valor: v } : { tipo: "texto", valor: v });
  }
  return { celulas, deFora: Math.max(0, lancamentos.length - cabem) };
}

// ------------------------------------------------------------------ XML

/** Caracteres de controle não cabem em XML 1.0 (menos tab, quebra de linha e retorno). */
const semControle = (t: string) => Array.from(t).filter(c => { const n = c.charCodeAt(0); return n >= 32 || n === 9 || n === 10 || n === 13; }).join("");

const escapar = (t: string) =>
  semControle(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const DATAS_PADRAO = new Set([14, 15, 16, 17, 22, 27, 30, 36, 45, 46, 47, 50, 57]);

/** Índices de estilo (atributo s) cujo formato é de data. */
export function estilosDeData(stylesXml: string): Set<number> {
  const custom = new Map<number, string>();
  for (const m of stylesXml.matchAll(/<numFmt\b[^>]*\bnumFmtId="(\d+)"[^>]*\bformatCode="([^"]*)"/g)) custom.set(Number(m[1]), m[2]);
  const xfs = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(stylesXml)?.[1] ?? "";
  const datas = new Set<number>();
  [...xfs.matchAll(/<xf\b([^>]*?)(\/>|>)/g)].forEach((m, i) => {
    const id = Number(/\bnumFmtId="(\d+)"/.exec(m[1])?.[1] ?? 0);
    const codigo = (custom.get(id) ?? "").replace(/"[^"]*"|\[[^\]]*\]|\\./g, "").toLowerCase();
    if (DATAS_PADRAO.has(id) || (/[dy]/.test(codigo) && !/^[#0.,%\s]*$/.test(codigo))) datas.add(i);
  });
  return datas;
}

interface CelulaXml { ref: string; coluna: number; xml: string; estilo: string | null; formula: boolean }

const reCelula = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
const atributo = (atrs: string, nome: string) => new RegExp(`\\b${nome}="([^"]*)"`).exec(atrs)?.[1] ?? null;

function lerCelulas(conteudoLinha: string): CelulaXml[] {
  return [...conteudoLinha.matchAll(reCelula)].map(m => {
    const ref = atributo(m[1], "r") ?? "";
    return { ref, coluna: indiceColuna(ref.replace(/\d+/g, "")), xml: m[0], estilo: atributo(m[1], "s"), formula: /<f\b/.test(m[2] ?? "") };
  });
}

function xmlCelula(ref: string, estilo: string | null, v: ValorCelula, datas: Set<number>): string {
  const s = estilo != null ? ` s="${estilo}"` : "";
  if (v.tipo === "numero") return `<c r="${ref}"${s}><v>${Number.isFinite(v.valor) ? v.valor : 0}</v></c>`;
  if (v.tipo === "data") {
    const serial = serialExcel(v.valor);
    if (serial != null && estilo != null && datas.has(Number(estilo))) return `<c r="${ref}"${s}><v>${serial}</v></c>`;
  }
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${escapar(String(v.valor))}</t></is></c>`;
}

export interface ResultadoAba { xml: string; protegidas: string[] }

/**
 * Escreve os valores na aba. Células com fórmula no modelo não são sobrescritas (voltam em `protegidas`). Célula nova
 * herda o estilo da mesma coluna na primeira linha dos lançamentos, para sair com a formatação do modelo.
 */
export function preencherAba(sheetXml: string, celulas: Map<string, ValorCelula>, datas: Set<number>, linhaModelo?: number): ResultadoAba {
  const protegidas: string[] = [];
  const porLinha = new Map<number, Map<number, { ref: string; v: ValorCelula }>>();
  for (const [ref, v] of celulas) {
    const e = separarEndereco(ref);
    if (!e) continue;
    if (!porLinha.has(e.linha)) porLinha.set(e.linha, new Map());
    porLinha.get(e.linha)!.set(indiceColuna(e.coluna), { ref: `${e.coluna}${e.linha}`, v });
  }
  const abre = /<sheetData\b[^>]*\/>|<sheetData\b[^>]*>/.exec(sheetXml);
  if (!abre) throw new Error("A aba do modelo não tem dados (sheetData).");
  const inicio = abre.index + abre[0].length;
  const fechado = abre[0].endsWith("/>");
  const fim = fechado ? inicio : sheetXml.indexOf("</sheetData>", inicio);
  const corpo = fechado ? "" : sheetXml.slice(inicio, fim);

  const linhas = [...corpo.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)].map(m => ({
    n: Number(atributo(m[1], "r")), atrs: m[1], conteudo: m[2] ?? "", xml: m[0],
  }));
  const estilosModelo = new Map<number, string | null>();
  const base = linhas.find(l => l.n === linhaModelo);
  if (base) for (const c of lerCelulas(base.conteudo)) estilosModelo.set(c.coluna, c.estilo);
  const estiloLinhaModelo = base ? atributo(base.atrs, "s") : null;

  const reescrever = (n: number, atrs: string, conteudo: string) => {
    const novas = porLinha.get(n)!;
    const existentes = lerCelulas(conteudo);
    const saida: CelulaXml[] = [];
    for (const c of existentes) {
      const nova = novas.get(c.coluna);
      if (!nova) { saida.push(c); continue; }
      if (c.formula) { protegidas.push(c.ref); saida.push(c); continue; }
      saida.push({ ...c, xml: xmlCelula(nova.ref, c.estilo, nova.v, datas) });
    }
    for (const [col, nova] of novas) {
      if (existentes.some(c => c.coluna === col)) continue;
      saida.push({ ref: nova.ref, coluna: col, estilo: null, formula: false, xml: xmlCelula(nova.ref, estilosModelo.get(col) ?? null, nova.v, datas) });
    }
    saida.sort((a, b) => a.coluna - b.coluna);
    const semSpans = atrs.replace(/\s+spans="[^"]*"/, "");
    return `<row${semSpans}>${saida.map(c => c.xml).join("")}</row>`;
  };

  const feitas = new Set<number>();
  const partes: string[] = [];
  let pendentes = [...porLinha.keys()].sort((a, b) => a - b);
  const novasAntes = (limite: number) => {
    while (pendentes.length && pendentes[0] < limite) {
      const n = pendentes.shift()!;
      if (feitas.has(n)) continue;
      feitas.add(n);
      const atrs = ` r="${n}"${estiloLinhaModelo != null ? ` s="${estiloLinhaModelo}" customFormat="1"` : ""}`;
      partes.push(reescrever(n, atrs, ""));
    }
  };
  for (const l of linhas) {
    novasAntes(l.n);
    if (porLinha.has(l.n)) {
      feitas.add(l.n);
      pendentes = pendentes.filter(n => n !== l.n);
      partes.push(reescrever(l.n, l.atrs, l.conteudo));
    } else partes.push(l.xml);
  }
  novasAntes(Infinity);

  const novoCorpo = partes.join("");
  const xml = fechado
    ? sheetXml.slice(0, abre.index) + `<sheetData>${novoCorpo}</sheetData>` + sheetXml.slice(inicio)
    : sheetXml.slice(0, inicio) + novoCorpo + sheetXml.slice(fim);
  return { xml: ajustarDimensao(xml, celulas), protegidas };
}

/** Amplia o <dimension ref="A1:H20"/> para cobrir as células novas. */
function ajustarDimensao(xml: string, celulas: Map<string, ValorCelula>): string {
  const m = /<dimension\b[^>]*\bref="([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?"[^>]*\/>/.exec(xml);
  if (!m) return xml;
  let c1 = indiceColuna(m[1]), l1 = Number(m[2]), c2 = indiceColuna(m[3] ?? m[1]), l2 = Number(m[4] ?? m[2]);
  for (const ref of celulas.keys()) {
    const e = separarEndereco(ref);
    if (!e) continue;
    const c = indiceColuna(e.coluna);
    c1 = Math.min(c1, c); c2 = Math.max(c2, c); l1 = Math.min(l1, e.linha); l2 = Math.max(l2, e.linha);
  }
  return xml.replace(m[0], `<dimension ref="${letraColuna(c1)}${l1}:${letraColuna(c2)}${l2}"/>`);
}

/** Pede ao Excel (e ao LibreOffice) para recalcular as fórmulas ao abrir. */
export function pedirRecalculo(workbookXml: string): string {
  if (/<calcPr\b/.test(workbookXml)) {
    return workbookXml.replace(/<calcPr\b([^>]*?)(\/?)>/, (_t, atrs: string, barra: string) =>
      `<calcPr${atrs.replace(/\s+fullCalcOnLoad="[^"]*"/, "")} fullCalcOnLoad="1"${barra}>`);
  }
  return workbookXml.replace("</workbook>", '<calcPr fullCalcOnLoad="1"/></workbook>');
}

// ------------------------------------------------------------------ arquivo

const caminhoXl = (alvo: string) => (alvo.startsWith("/") ? alvo.slice(1) : `xl/${alvo.replace(/^\.\//, "")}`);

/** Abas do modelo, na ordem do arquivo, com o caminho do XML de cada uma. */
export async function abasDoModelo(zip: JSZip): Promise<{ nome: string; caminho: string }[]> {
  const wb = await zip.file("xl/workbook.xml")?.async("string");
  const rels = await zip.file("xl/_rels/workbook.xml.rels")?.async("string");
  if (!wb || !rels) throw new Error("O arquivo não parece um Excel (.xlsx).");
  const alvos = new Map<string, string>();
  for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
    const id = atributo(m[0], "Id"), alvo = atributo(m[0], "Target");
    if (id && alvo) alvos.set(id, alvo);
  }
  return [...wb.matchAll(/<sheet\b[^>]*\/?>/g)].map(m => {
    const nome = (atributo(m[0], "name") ?? "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
    const id = atributo(m[0], "r:id") ?? "";
    return { nome, caminho: caminhoXl(alvos.get(id) ?? "") };
  }).filter(a => a.caminho !== "xl/");
}

export interface ResultadoModelo { bytes: Uint8Array; deFora: number; protegidas: string[] }

export async function preencherModelo(
  arquivo: ArrayBuffer | Uint8Array,
  c: ConfigModelo,
  lancamentos: LancamentoModelo[],
  avulsas: Partial<Record<CelulaAvulsa, string>> = {},
): Promise<ResultadoModelo> {
  const zip = await JSZip.loadAsync(arquivo);
  const aba = (await abasDoModelo(zip)).find(a => a.nome === c.aba);
  if (!aba) throw new Error(`A aba "${c.aba}" não existe mais no modelo.`);
  const sheet = await zip.file(aba.caminho)?.async("string");
  if (!sheet) throw new Error(`Não encontrei a aba "${c.aba}" dentro do arquivo.`);
  const styles = (await zip.file("xl/styles.xml")?.async("string")) ?? "";
  const { celulas, deFora } = montarPreenchimento(c, lancamentos, avulsas);
  const r = preencherAba(sheet, celulas, estilosDeData(styles), c.linhaInicial);
  zip.file(aba.caminho, r.xml);
  const wb = await zip.file("xl/workbook.xml")!.async("string");
  zip.file("xl/workbook.xml", pedirRecalculo(wb));
  const bytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  return { bytes, deFora, protegidas: r.protegidas };
}

// ------------------------------------------------------------------ sugestão

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const PISTAS: [CampoModelo, RegExp][] = [
  ["data", /^(data|dt|dia)\b/],
  ["descricao", /^(descricao|insumo|item|historico|despesa|produto|servico)/],
  ["valor", /^(valor|vl|total|preco|r\$)/],
  ["responsavel", /^(responsavel|quem|comprador|funcionario|colaborador)/],
  ["pago", /^(pago|reembolsado|situacao|status)/],
  ["lancado", /^(lancado|registrado)/],
  ["comprovantes", /^(comprovante|recibo|nota|nf|anexo)/],
];

/**
 * Procura nas primeiras linhas a de cabeçalho (a que mais reconhece: Data, Descrição, Valor…) e sugere a coluna de cada
 * dado; os lançamentos começam na linha seguinte. `matriz[0]` é a linha 1 da planilha.
 */
export function sugerirConfig(matriz: unknown[][]): Pick<ConfigModelo, "linhaInicial" | "colunas"> | null {
  let melhor: { linha: number; colunas: Partial<Record<CampoModelo, string>>; n: number } | null = null;
  matriz.slice(0, 40).forEach((linha, i) => {
    const colunas: Partial<Record<CampoModelo, string>> = {};
    (linha ?? []).forEach((v, j) => {
      const t = semAcento(String(v ?? ""));
      if (!t) return;
      const achou = PISTAS.find(([campo, re]) => !colunas[campo] && re.test(t));
      if (achou) colunas[achou[0]] = letraColuna(j + 1);
    });
    const n = Object.keys(colunas).length;
    if (n >= 2 && (!melhor || n > melhor.n)) melhor = { linha: i + 1, colunas, n };
  });
  const m = melhor as { linha: number; colunas: Partial<Record<CampoModelo, string>>; n: number } | null;
  return m ? { linhaInicial: m.linha + 1, colunas: m.colunas } : null;
}
