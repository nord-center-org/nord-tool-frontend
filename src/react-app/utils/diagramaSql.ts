/** Diagrama de tabelas a partir de um SQL colado (SPEC-40 E095, parte 1): lê os CREATE TABLE, sem rodar nada. */
export interface ColunaDiagrama { nome: string; tipo: string; pk: boolean; fk: string | null }
export interface TabelaDiagrama { nome: string; colunas: ColunaDiagrama[] }
export interface Ligacao { de: string; coluna: string; para: string; colunaPara: string }

const limparNome = (s: string) => s.trim().replace(/^[`"[]|[`"\]]$/g, "").split(".").pop()!.replace(/^[`"[]|[`"\]]$/g, "");
const lista = (s: string) => s.split(",").map(limparNome).filter(Boolean);

/** Corta no nível de fora dos parênteses, para não quebrar DECIMAL(10,2) nem chaves compostas. */
function partesDeFora(corpo: string): string[] {
  const saida: string[] = [];
  let nivel = 0, atual = "", aspas: string | null = null;
  for (const c of corpo) {
    if (aspas) { if (c === aspas) aspas = null; atual += c; continue; }
    if (c === "'" || c === '"' || c === "`") aspas = c;
    if (c === "(") nivel++;
    if (c === ")") nivel--;
    if (c === "," && nivel === 0) { saida.push(atual.trim()); atual = ""; } else atual += c;
  }
  if (atual.trim()) saida.push(atual.trim());
  return saida;
}

function corpoDe(sql: string, inicio: number): string | null {
  let nivel = 0;
  for (let i = inicio; i < sql.length; i++) {
    if (sql[i] === "(") nivel++;
    else if (sql[i] === ")" && --nivel === 0) return sql.slice(inicio + 1, i);
  }
  return null;
}

export function lerDdl(sql: string): { tabelas: TabelaDiagrama[]; ligacoes: Ligacao[] } {
  const semComentario = sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const tabelas: TabelaDiagrama[] = [];
  const ligacoes: Ligacao[] = [];
  const re = /create\s+table\s+(?:if\s+not\s+exists\s+)?([`"[\]\w.]+)\s*\(/gi;
  for (let m = re.exec(semComentario); m; m = re.exec(semComentario)) {
    const corpo = corpoDe(semComentario, m.index + m[0].length - 1);
    if (corpo === null) continue;
    const nome = limparNome(m[1]);
    const colunas: ColunaDiagrama[] = [];
    const pks = new Set<string>();
    for (const parte of partesDeFora(corpo)) {
      const pk = /^(?:constraint\s+\S+\s+)?primary\s+key\s*\(([^)]+)\)/i.exec(parte);
      const fk = /^(?:constraint\s+\S+\s+)?foreign\s+key\s*\(([^)]+)\)\s*references\s+([`"[\]\w.]+)\s*\(([^)]+)\)/i.exec(parte);
      if (pk) { lista(pk[1]).forEach(c => pks.add(c)); continue; }
      if (fk) { const [a, b] = [lista(fk[1]), lista(fk[3])]; a.forEach((c, i) => ligacoes.push({ de: nome, coluna: c, para: limparNome(fk[2]), colunaPara: b[i] ?? b[0] })); continue; }
      if (/^(unique|key|index|constraint|check|fulltext|spatial)\b/i.test(parte)) continue;
      const col = /^([`"[\]\w]+)\s+([\w]+(?:\s*\([^)]*\))?(?:\s+unsigned)?)/i.exec(parte);
      if (!col) continue;
      const ref = /references\s+([`"[\]\w.]+)\s*\(([^)]+)\)/i.exec(parte);
      const c = { nome: limparNome(col[1]), tipo: col[2].replace(/\s+/g, " ").toUpperCase(), pk: /primary\s+key/i.test(parte), fk: ref ? limparNome(ref[1]) : null };
      if (ref) ligacoes.push({ de: nome, coluna: c.nome, para: c.fk!, colunaPara: limparNome(ref[2]) });
      colunas.push(c);
    }
    for (const c of colunas) { if (pks.has(c.nome)) c.pk = true; const l = ligacoes.find(x => x.de === nome && x.coluna === c.nome); if (l) c.fk = l.para; }
    tabelas.push({ nome, colunas });
  }
  return { tabelas, ligacoes };
}

/** Posições em grade: cada tabela numa coluna, com a altura conforme o número de colunas. */
export function posicoes(tabelas: TabelaDiagrama[], porLinha = 3, largura = 240, linha = 22, folga = 40): { x: number; y: number; w: number; h: number }[] {
  const alturas = tabelas.map(t => linha * (t.colunas.length + 1) + 8);
  const saida: { x: number; y: number; w: number; h: number }[] = [];
  let topo = 0;
  for (let i = 0; i < tabelas.length; i += porLinha) {
    const faixa = alturas.slice(i, i + porLinha);
    faixa.forEach((h, j) => saida.push({ x: j * (largura + folga), y: topo, w: largura, h }));
    topo += Math.max(...faixa) + folga;
  }
  return saida;
}
