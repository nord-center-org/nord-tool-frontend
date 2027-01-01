/** CSV e SQL com prévia (SPEC-40 E095, parte 1): monta o SQL no aparelho, sem conectar em banco nenhum. */
export type Dialeto = "mysql" | "postgres";
export type TipoColuna = "inteiro" | "decimal" | "data" | "data_hora" | "booleano" | "texto";
export interface ColunaSql { nome: string; tipo: TipoColuna }
export const LIMITE_LINHAS = 200_000;

/** CSV com aspas, CRLF e BOM; o separador (; , ou tabulação) é o que mais aparece na primeira linha. */
export function lerCsv(texto: string): { separador: string; linhas: string[][] } {
  const t = texto.replace(/^\uFEFF/, "");
  const primeira = t.slice(0, t.search(/\r?\n|$/));
  const separador = [";", ",", "\t"].map(s => [s, primeira.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const linhas: string[][] = [];
  let linha: string[] = [], campo = "", aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c;
    } else if (c === '"' && campo === "") aspas = true;
    else if (c === separador) { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some(x => x !== "")) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  linha.push(campo);
  if (linha.some(x => x !== "")) linhas.push(linha);
  return { separador, linhas };
}

const RE = {
  inteiro: /^-?\d{1,18}$/,
  decimalBr: /^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+,\d+$/,
  decimalPonto: /^-?\d+\.\d+$/,
  dataBr: /^(\d{2})\/(\d{2})\/(\d{4})$/,
  dataIso: /^(\d{4})-(\d{2})-(\d{2})$/,
  dataHora: /^(?:(\d{2})\/(\d{2})\/(\d{4})|(\d{4})-(\d{2})-(\d{2}))[ T](\d{2}):(\d{2})(?::(\d{2}))?$/,
  booleano: /^(sim|não|nao|true|false|verdadeiro|falso)$/i,
};
const dataValida = (a: number, m: number, d: number) => { const x = new Date(Date.UTC(a, m - 1, d)); return x.getUTCFullYear() === a && x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };

/** Converte para o valor do SQL, ou undefined quando não cabe no tipo. Vazio é null. */
export function converter(valor: string, tipo: TipoColuna): string | null | undefined {
  const v = valor.trim();
  if (v === "") return null;
  if (tipo === "texto") return valor;
  if (tipo === "inteiro") return RE.inteiro.test(v) ? String(BigInt(v)) : undefined;
  if (tipo === "decimal") {
    if (RE.inteiro.test(v) || RE.decimalPonto.test(v)) return v;
    return RE.decimalBr.test(v) ? v.replace(/\./g, "").replace(",", ".") : undefined;
  }
  if (tipo === "booleano") return RE.booleano.test(v) ? String(/^(sim|true|verdadeiro)$/i.test(v)) : undefined;
  if (tipo === "data") {
    const br = RE.dataBr.exec(v), iso = RE.dataIso.exec(v);
    const [a, m, d] = br ? [+br[3], +br[2], +br[1]] : iso ? [+iso[1], +iso[2], +iso[3]] : [0, 0, 0];
    return a && dataValida(a, m, d) ? `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : undefined;
  }
  const h = RE.dataHora.exec(v);
  if (!h) return undefined;
  const [a, m, d] = h[3] ? [+h[3], +h[2], +h[1]] : [+h[4], +h[5], +h[6]];
  if (!dataValida(a, m, d) || +h[7] > 23 || +h[8] > 59 || +(h[9] ?? 0) > 59) return undefined;
  return `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")} ${h[7]}:${h[8]}:${h[9] ?? "00"}`;
}

const ORDEM: TipoColuna[] = ["inteiro", "decimal", "data", "data_hora", "booleano"];
/** O tipo mais estreito em que todos os valores preenchidos cabem; sem valores, texto. */
export function deduzirTipo(valores: string[]): TipoColuna {
  const cheios = valores.filter(v => v.trim() !== "");
  if (!cheios.length) return "texto";
  return ORDEM.find(t => cheios.every(v => converter(v, t) !== undefined)) ?? "texto";
}

/** Nome seguro: sem acento, minúsculo, com _ e sem repetir. */
export function nomesSql(nomes: string[]): string[] {
  const usados = new Set<string>();
  return nomes.map((n, i) => {
    let base = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || `coluna_${i + 1}`;
    if (/^\d/.test(base)) base = `c_${base}`;
    let nome = base, k = 2;
    while (usados.has(nome)) nome = `${base}_${k++}`;
    usados.add(nome);
    return nome;
  });
}

export const citarNome = (n: string, d: Dialeto) => (d === "mysql" ? `\`${n.replace(/`/g, "``")}\`` : `"${n.replace(/"/g, '""')}"`);
export const textoSql = (s: string, d: Dialeto) => `'${(d === "mysql" ? s.replace(/\\/g, "\\\\") : s).replace(/'/g, "''").replace(/\0/g, "")}'`;

export function tipoSql(tipo: TipoColuna, d: Dialeto, valores: string[]): string {
  if (tipo === "inteiro") return valores.some(v => v.trim() && Math.abs(Number(v)) > 2_147_483_647) ? "BIGINT" : "INTEGER";
  if (tipo === "decimal") {
    const partes = valores.map(v => converter(v, "decimal")).filter((v): v is string => !!v).map(v => v.replace("-", "").split("."));
    const escala = Math.min(10, Math.max(0, ...partes.map(p => p[1]?.length ?? 0)));
    const inteira = Math.max(1, ...partes.map(p => p[0].length));
    return `DECIMAL(${Math.min(38, inteira + escala)},${escala})`;
  }
  if (tipo === "data") return "DATE";
  if (tipo === "data_hora") return d === "mysql" ? "DATETIME" : "TIMESTAMP";
  if (tipo === "booleano") return "BOOLEAN";
  const maior = Math.max(1, ...valores.map(v => v.length));
  return maior > 1000 ? "TEXT" : `VARCHAR(${Math.min(1000, Math.ceil((maior * 1.25) / 10) * 10)})`;
}

/** CREATE TABLE (opcional) e INSERT em lotes. Valores que não cabem no tipo viram texto na prévia e contam como problema. */
export function montarSql(tabela: string, colunas: ColunaSql[], linhas: string[][], d: Dialeto, criar = true, lote = 500): { sql: string; problemas: number } {
  const t = citarNome(tabela, d);
  const partes: string[] = [];
  if (criar) {
    const defs = colunas.map((c, i) => `  ${citarNome(c.nome, d)} ${tipoSql(c.tipo, d, linhas.map(l => l[i] ?? ""))}`);
    partes.push(`CREATE TABLE ${t} (\n${defs.join(",\n")}\n);`);
  }
  let problemas = 0;
  const valor = (bruto: string, tipo: TipoColuna) => {
    const v = converter(bruto, tipo);
    if (v === null) return "NULL";
    if (v === undefined) { problemas++; return textoSql(bruto, d); }
    return tipo === "inteiro" || tipo === "decimal" || tipo === "booleano" ? v.toUpperCase() : textoSql(v, d);
  };
  const cab = `INSERT INTO ${t} (${colunas.map(c => citarNome(c.nome, d)).join(", ")}) VALUES`;
  for (let i = 0; i < linhas.length; i += lote) {
    const vals = linhas.slice(i, i + lote).map(l => `  (${colunas.map((c, j) => valor(l[j] ?? "", c.tipo)).join(", ")})`);
    partes.push(`${cab}\n${vals.join(",\n")};`);
  }
  return { sql: partes.join("\n\n") + "\n", problemas };
}

export type Permissao = "leitura" | "escrita" | "tudo";
const GRANTS: Record<Permissao, string> = { leitura: "SELECT", escrita: "SELECT, INSERT, UPDATE, DELETE", tudo: "ALL PRIVILEGES" };
/** SQL de criar usuário com permissões. A senha sai como marcador para trocar antes de rodar, nunca escrita aqui. */
export function sqlUsuario(nome: string, banco: string, permissao: Permissao, d: Dialeto, host = "%"): string {
  const senha = "'TROQUE_PELA_SENHA'";
  if (d === "mysql") {
    const u = `${textoSql(nome, d)}@${textoSql(host, d)}`;
    return `CREATE USER ${u} IDENTIFIED BY ${senha};\nGRANT ${GRANTS[permissao]} ON ${citarNome(banco, d)}.* TO ${u};\n`;
  }
  const u = citarNome(nome, d);
  const tabelas = permissao === "tudo" ? "ALL PRIVILEGES" : GRANTS[permissao];
  return `CREATE ROLE ${u} LOGIN PASSWORD ${senha};\nGRANT CONNECT ON DATABASE ${citarNome(banco, d)} TO ${u};\nGRANT USAGE ON SCHEMA public TO ${u};\n`
    + `GRANT ${tabelas} ON ALL TABLES IN SCHEMA public TO ${u};\nALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ${tabelas} ON TABLES TO ${u};\n`;
}
