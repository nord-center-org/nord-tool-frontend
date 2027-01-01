/**
 * Leitor de IFC em texto (SPEC-40 E080, parte 1): o IFC é um arquivo STEP (ISO 10303-21), com uma linha
 * `#id=TIPO(argumentos);` por item. Daqui saem a árvore do modelo (projeto, terreno, edifício, pavimentos e o que
 * cada um contém) e as propriedades e quantidades de cada elemento. Sem 3D nesta parte. Só lê.
 */
export type Valor = null | string | number | boolean | { ref: number } | { enum: string } | { tipo: string; valor: Valor } | Valor[];
export interface Item { id: number; tipo: string; args: Valor[] }
export interface Propriedade { nome: string; valor: string }
export interface GrupoDePropriedades { nome: string; propriedades: Propriedade[] }
export interface No { id: number; tipo: string; tipoLegivel: string; nome: string; filhos: number[] }
export interface Modelo { esquema: string; raiz: number | null; nos: Map<number, No>; soltos: number[]; propriedades: Map<number, GrupoDePropriedades[]> }

const NOMES: Record<string, string> = {
  IFCPROJECT: "Projeto", IFCSITE: "Terreno", IFCBUILDING: "Edifício", IFCBUILDINGSTOREY: "Pavimento", IFCSPACE: "Ambiente",
  IFCWALL: "Parede", IFCWALLSTANDARDCASE: "Parede", IFCSLAB: "Laje", IFCDOOR: "Porta", IFCWINDOW: "Janela", IFCCOLUMN: "Pilar",
  IFCBEAM: "Viga", IFCSTAIR: "Escada", IFCSTAIRFLIGHT: "Lance de escada", IFCRAMP: "Rampa", IFCROOF: "Cobertura",
  IFCRAILING: "Guarda-corpo", IFCCOVERING: "Revestimento", IFCCURTAINWALL: "Fachada-cortina", IFCMEMBER: "Perfil", IFCPLATE: "Placa",
  IFCFOOTING: "Fundação", IFCPILE: "Estaca", IFCFURNISHINGELEMENT: "Mobiliário", IFCBUILDINGELEMENTPROXY: "Elemento genérico",
  IFCFLOWSEGMENT: "Tubo ou duto", IFCFLOWTERMINAL: "Peça de instalação", IFCOPENINGELEMENT: "Abertura",
};
export const tipoLegivel = (t: string) => NOMES[t] ?? t.replace(/^IFC/, "").toLowerCase().replace(/^./, c => c.toUpperCase());

/** Texto do STEP: '' é apóstrofo, \X2\…\X0\ é UTF-16 em hexadecimal e \X\hh é um byte latino. */
export function decodificarTexto(s: string): string {
  return s.replace(/''/g, "'")
    .replace(/\\X2\\([0-9A-F]+)\\X0\\/gi, (_, h: string) => String.fromCharCode(...(h.match(/.{4}/g) ?? []).map(x => parseInt(x, 16))))
    .replace(/\\X\\([0-9A-F]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\S\\(.)/g, (_, c: string) => String.fromCharCode(c.charCodeAt(0) + 128));
}

/** Lê uma lista de argumentos a partir de `(`; devolve os valores e a posição depois do `)`. */
function lerLista(s: string, i: number): [Valor[], number] {
  const v: Valor[] = [];
  i++;
  while (i < s.length) {
    const c = s[i];
    if (c === ")") return [v, i + 1];
    if (c === "," || c === " " || c === "\n" || c === "\r" || c === "\t") { i++; continue; }
    if (c === "(") { const [l, j] = lerLista(s, i); v.push(l); i = j; continue; }
    if (c === "'") {
      let j = i + 1, t = "";
      while (j < s.length) { if (s[j] === "'" && s[j + 1] === "'") { t += "''"; j += 2; } else if (s[j] === "'") break; else t += s[j++]; }
      v.push(decodificarTexto(t)); i = j + 1; continue;
    }
    if (c === "$" || c === "*") { v.push(null); i++; continue; }
    if (c === "#") { const m = /^#(\d+)/.exec(s.slice(i, i + 20))!; v.push({ ref: Number(m[1]) }); i += m[0].length; continue; }
    if (c === ".") { const f = s.indexOf(".", i + 1); const e = s.slice(i + 1, f); v.push(e === "T" ? true : e === "F" ? false : { enum: e }); i = f + 1; continue; }
    const m = /^([A-Z][A-Z0-9_]*)\s*\(/i.exec(s.slice(i, i + 80));
    if (m) { const [l, j] = lerLista(s, i + m[0].length - 1); v.push({ tipo: m[1].toUpperCase(), valor: l[0] ?? null }); i = j; continue; }
    const n = /^[-+0-9.Ee]+/.exec(s.slice(i, i + 40));
    if (!n) throw new Error("valor estranho");
    v.push(Number(n[0])); i += n[0].length;
  }
  throw new Error("lista sem fim");
}

/** Os itens da seção DATA; o `;` dentro de texto não termina o item. */
export function lerItens(texto: string): { esquema: string; itens: Map<number, Item> } {
  if (!/^\s*ISO-10303-21;/.test(texto)) throw new Error("O arquivo não parece um IFC em texto (ISO-10303-21). IFC compactado (.ifczip) ainda não abre aqui.");
  const esquema = /FILE_SCHEMA\s*\(\s*\(\s*'([^']*)'/i.exec(texto)?.[1] ?? "";
  const ini = texto.search(/\bDATA;/);
  if (ini < 0) throw new Error("O IFC não tem a parte DATA.");
  const itens = new Map<number, Item>();
  let i = ini + 5, inicio = i, emTexto = false;
  for (; i < texto.length; i++) {
    const c = texto[i];
    if (c === "'") emTexto = !emTexto;
    else if (c === ";" && !emTexto) {
      const linha = texto.slice(inicio, i).trim();
      inicio = i + 1;
      if (linha === "ENDSEC") break;
      const m = /^#(\d+)\s*=\s*([A-Z0-9_]+)\s*\(/i.exec(linha);
      if (!m) continue;
      try { itens.set(Number(m[1]), { id: Number(m[1]), tipo: m[2].toUpperCase(), args: lerLista(linha, m[0].length - 1)[0] }); } catch { /* item estranho fica de fora */ }
    }
  }
  return { esquema, itens };
}

const refs = (v: Valor): number[] => (Array.isArray(v) ? v.flatMap(refs) : v && typeof v === "object" && "ref" in v ? [v.ref] : []);
const texto = (v: Valor): string => {
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "Sim" : "Não";
  if (typeof v === "number") return v.toLocaleString("pt-BR", { maximumFractionDigits: 4 });
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(texto).join(", ");
  if ("enum" in v) return v.enum;
  if ("tipo" in v) return texto(v.valor);
  return "";
};

/** Pset: cada IfcPropertySingleValue. Qto: cada IfcQuantity* (o valor é o 4º argumento). */
function grupo(it: Item, itens: Map<number, Item>): GrupoDePropriedades | null {
  const nome = texto(it.args[2]) || tipoLegivel(it.tipo);
  if (it.tipo === "IFCPROPERTYSET") return { nome, propriedades: refs(it.args[4]).flatMap(r => { const p = itens.get(r); return p ? [{ nome: texto(p.args[0]), valor: texto(p.args[2]) }] : []; }) };
  if (it.tipo === "IFCELEMENTQUANTITY") return { nome, propriedades: refs(it.args[5]).flatMap(r => { const q = itens.get(r); return q ? [{ nome: texto(q.args[0]), valor: texto(q.args[3]) }] : []; }) };
  return null;
}

export function lerIfc(conteudo: string): Modelo {
  const { esquema, itens } = lerItens(conteudo);
  const nos = new Map<number, No>();
  const no = (id: number) => {
    let n = nos.get(id);
    if (!n) { const it = itens.get(id); if (!it) return null; n = { id, tipo: it.tipo, tipoLegivel: tipoLegivel(it.tipo), nome: texto(it.args[2]), filhos: [] }; nos.set(id, n); }
    return n;
  };
  const comPai = new Set<number>();
  const propriedades = new Map<number, GrupoDePropriedades[]>();
  for (const it of itens.values()) {
    if (it.tipo === "IFCRELAGGREGATES" || it.tipo === "IFCRELCONTAINEDINSPATIALSTRUCTURE") {
      const [p, f] = it.tipo === "IFCRELAGGREGATES" ? [refs(it.args[4])[0], refs(it.args[5])] : [refs(it.args[5])[0], refs(it.args[4])];
      const np = no(p);
      if (!np) continue;
      for (const r of f) if (no(r)) { np.filhos.push(r); comPai.add(r); }
    } else if (it.tipo === "IFCRELDEFINESBYPROPERTIES") {
      const d = itens.get(refs(it.args[5])[0]);
      const g = d && grupo(d, itens);
      if (g) for (const r of refs(it.args[4])) propriedades.set(r, [...(propriedades.get(r) ?? []), g]);
    }
  }
  const raiz = [...itens.values()].find(i => i.tipo === "IFCPROJECT")?.id ?? null;
  // Elementos conhecidos que nenhuma relação pôs num lugar também aparecem, na lista "sem pavimento".
  for (const it of itens.values()) if (NOMES[it.tipo] && it.tipo !== "IFCOPENINGELEMENT") no(it.id);
  const soltos = [...nos.keys()].filter(id => id !== raiz && !comPai.has(id));
  return { esquema, raiz, nos, soltos, propriedades };
}

/** Quantos elementos de cada tipo, do mais comum ao menos comum (sem contar a estrutura espacial). */
export function contarTipos(m: Modelo): [string, number][] {
  const espacial = new Set(["Projeto", "Terreno", "Edifício", "Pavimento"]);
  const c = new Map<string, number>();
  for (const n of m.nos.values()) if (!espacial.has(n.tipoLegivel)) c.set(n.tipoLegivel, (c.get(n.tipoLegivel) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
