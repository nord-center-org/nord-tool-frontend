import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import * as XLSX from "xlsx";
import {
  estilosDeData, indiceColuna, letraColuna, montarPreenchimento, pedirRecalculo, preencherAba, preencherModelo, serialExcel,
  separarEndereco, sugerirConfig, validarConfig, type ConfigModelo, type LancamentoModelo,
} from "./planilhaModelo.ts";

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;R$&quot;\\ #,##0.00"/></numFmts>
<fonts count="2"><font><sz val="11"/></font><font><b/><sz val="11"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>
</styleSheet>`;

const SHEET = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:D6"/><sheetData>
<row r="1" spans="1:4"><c r="A1" s="3" t="inlineStr"><is><t>Prestação de contas</t></is></c></row>
<row r="3" spans="1:4"><c r="A3" s="3" t="inlineStr"><is><t>Data</t></is></c><c r="B3" s="3" t="inlineStr"><is><t>Descrição</t></is></c><c r="C3" s="3" t="inlineStr"><is><t>Valor</t></is></c></row>
<row r="4" spans="1:4"><c r="A4" s="1"/><c r="C4" s="2"/></row>
<row r="6" spans="1:4"><c r="B6" s="3" t="inlineStr"><is><t>Total</t></is></c><c r="C6" s="2"><f>SUM(C4:C5)</f><v>0</v></c></row>
</sheetData><mergeCells count="1"><mergeCell ref="A1:D1"/></mergeCells></worksheet>`;

async function modelo(): Promise<Uint8Array> {
  const z = new JSZip();
  z.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
  z.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  z.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Capa" sheetId="2" r:id="rId2"/><sheet name="Contas &amp; recibos" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  z.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file("xl/worksheets/sheet1.xml", SHEET);
  z.file("xl/worksheets/sheet2.xml", `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData/></worksheet>`);
  z.file("xl/styles.xml", STYLES);
  return z.generateAsync({ type: "uint8array" });
}

const CONFIG: ConfigModelo = { aba: "Contas & recibos", linhaInicial: 4, linhaFinal: 5, colunas: { data: "A", descricao: "B", valor: "C" }, celulas: { nome: "B2" } };
const L = (data: string, descricao: string, valor: number): LancamentoModelo => ({ data, descricao, valor, responsavel: "Ana", pago: false, lancado: true, comprovantes: 1 });

test("endereços e colunas", () => {
  assert.equal(indiceColuna("A"), 1);
  assert.equal(indiceColuna("Z"), 26);
  assert.equal(indiceColuna("AA"), 27);
  assert.equal(letraColuna(28), "AB");
  assert.equal(letraColuna(16384), "XFD");
  assert.deepEqual(separarEndereco("b12"), { coluna: "B", linha: 12 });
  assert.equal(separarEndereco("A0"), null);
  assert.equal(separarEndereco("12"), null);
});

test("data vira o número de série do Excel", () => {
  assert.equal(serialExcel("01/01/1900"), 2);
  assert.equal(serialExcel("03/12/2026"), 46359);
  assert.equal(serialExcel("31/02/2026"), null);
});

test("valida a configuração", () => {
  assert.deepEqual(validarConfig(CONFIG), []);
  assert.ok(validarConfig({ ...CONFIG, colunas: {} }).some(e => e.includes("pelo menos")));
  assert.ok(validarConfig({ ...CONFIG, colunas: { data: "A", valor: "A" } }).some(e => e.includes("mais de um")));
  assert.ok(validarConfig({ ...CONFIG, linhaFinal: 2 }).some(e => e.includes("última")));
  assert.ok(validarConfig({ ...CONFIG, celulas: { periodo: "XX" } }).some(e => e.includes("Célula inválida")));
});

test("respeita a última linha reservada e conta o que ficou de fora", () => {
  const p = montarPreenchimento(CONFIG, [L("01/12/2026", "a", 1), L("02/12/2026", "b", 2), L("03/12/2026", "c", 3)]);
  assert.equal(p.deFora, 1);
  assert.deepEqual(p.celulas.get("B5"), { tipo: "texto", valor: "b" });
  assert.equal(p.celulas.has("A6"), false);
});

test("reconhece os estilos de data", () => {
  assert.deepEqual([...estilosDeData(STYLES)], [1]);
});

test("preenche mantendo estilo, ordem das células e fórmulas", () => {
  const celulas = new Map([
    ["A4", { tipo: "data", valor: "03/12/2026" } as const],
    ["B4", { tipo: "texto", valor: "Cimento & areia <saco>" } as const],
    ["C4", { tipo: "numero", valor: 35.5 } as const],
    ["A5", { tipo: "data", valor: "04/12/2026" } as const],
    ["C6", { tipo: "numero", valor: 999 } as const],
  ]);
  const r = preencherAba(SHEET, celulas, new Set([1]), 4);
  assert.deepEqual(r.protegidas, ["C6"]);
  assert.match(r.xml, /<row r="4"><c r="A4" s="1"><v>46359<\/v><\/c><c r="B4" t="inlineStr"><is><t xml:space="preserve">Cimento &amp; areia &lt;saco&gt;<\/t><\/is><\/c><c r="C4" s="2"><v>35.5<\/v><\/c><\/row>/);
  // linha 5 não existia: entra entre a 4 e a 6, com o estilo da coluna na linha 4
  assert.match(r.xml, /<\/row><row r="5"><c r="A5" s="1"><v>46360<\/v><\/c><\/row><row r="6"/);
  assert.match(r.xml, /<f>SUM\(C4:C5\)<\/f>/);
  assert.match(r.xml, /<mergeCell ref="A1:D1"\/>/);
});

test("data em célula sem formato de data vai como texto", () => {
  const r = preencherAba(SHEET, new Map([["D4", { tipo: "data", valor: "03/12/2026" } as const]]), new Set([1]), 4);
  assert.match(r.xml, /<c r="D4" t="inlineStr"><is><t xml:space="preserve">03\/12\/2026<\/t>/);
});

test("aba vazia (sheetData fechado) e dimensão ampliada", () => {
  const r = preencherAba('<worksheet><dimension ref="A1"/><sheetData/></worksheet>', new Map([["C3", { tipo: "numero", valor: 1 } as const]]), new Set());
  assert.equal(r.xml, '<worksheet><dimension ref="A1:C3"/><sheetData><row r="3"><c r="C3"><v>1</v></c></row></sheetData></worksheet>');
});

test("pede recálculo ao abrir", () => {
  assert.equal(pedirRecalculo("<workbook><sheets/></workbook>"), '<workbook><sheets/><calcPr fullCalcOnLoad="1"/></workbook>');
  assert.equal(pedirRecalculo('<workbook><calcPr calcId="191029" fullCalcOnLoad="0"/></workbook>'), '<workbook><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>');
});

test("o arquivo preenchido abre como planilha, com os valores no lugar e a fórmula intacta", async () => {
  const r = await preencherModelo(await modelo(), CONFIG, [L("03/12/2026", "Cimento", 35.5), L("04/12/2026", "Areia", 20), L("05/12/2026", "Sobra", 1)], { nome: "Ana Souza" });
  assert.equal(r.deFora, 1);
  assert.deepEqual(r.protegidas, []);
  const livro = XLSX.read(r.bytes, { type: "array", cellFormula: true });
  assert.deepEqual(livro.SheetNames, ["Capa", "Contas & recibos"]);
  const aba = livro.Sheets["Contas & recibos"];
  assert.equal(aba.B2.v, "Ana Souza");
  assert.equal(aba.B4.v, "Cimento");
  assert.equal(aba.C4.v, 35.5);
  assert.equal(aba.A4.v, 46359);
  assert.equal(aba.C5.v, 20);
  assert.equal(aba.C6.f, "SUM(C4:C5)");
  assert.equal(aba.A1.v, "Prestação de contas");
  const z = await JSZip.loadAsync(r.bytes);
  assert.match(await z.file("xl/workbook.xml")!.async("string"), /fullCalcOnLoad="1"/);
});

test("aba que sumiu do modelo dá erro claro", async () => {
  await assert.rejects(preencherModelo(await modelo(), { ...CONFIG, aba: "Outra" }, []), /não existe mais/);
});

test("sugere a linha e as colunas pelo cabeçalho", () => {
  const s = sugerirConfig([["Prestação de contas"], [], ["Nº", "Data", "Descrição do gasto", "Valor (R$)", "Comprovante"], [1]]);
  assert.deepEqual(s, { linhaInicial: 4, colunas: { data: "B", descricao: "C", valor: "D", comprovantes: "E" } });
  assert.equal(sugerirConfig([["Olá"], ["mundo"]]), null);
});
