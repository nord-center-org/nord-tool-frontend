/**
 * Projetos e modelos, parte 1 (SPEC-40 E049): confere o que o Exe devolve (src-tauri/src/projetos.rs), diz de qual
 * programa é cada arquivo, acha a revisão no nome e junta os arquivos pela pasta do projeto. Só lê.
 */
export interface ArquivoProjeto { nome: string; pasta: string; caminho: string; extensao: string; tamanho: number; modificado: number }
export interface ListaProjetos { arquivos: ArquivoProjeto[]; cortada: boolean }
export type Tipo = "desenho" | "bim" | "3d" | "modelo" | "pdf";
export interface Pasta { pasta: string; nome: string; arquivos: (ArquivoProjeto & { ultimaRevisao: boolean })[]; modificado: number }

const PROGRAMA: Record<string, string> = {
  dwg: "AutoCAD ou ZWCAD", dxf: "AutoCAD ou ZWCAD", dwf: "AutoCAD (publicação)", dwt: "Modelo do AutoCAD",
  rvt: "Revit", rfa: "Família do Revit", rte: "Modelo do Revit", rft: "Modelo de família do Revit",
  skp: "SketchUp", ifc: "Modelo IFC (BIM)", pln: "ArchiCAD", tpl: "Modelo do ArchiCAD", "3dm": "Rhino", nwd: "Navisworks", pdf: "PDF",
};
const TIPO: Record<string, Tipo> = {
  dwg: "desenho", dxf: "desenho", dwf: "desenho", dwt: "modelo", rvt: "bim", rfa: "bim", rte: "modelo", rft: "modelo",
  skp: "3d", ifc: "bim", pln: "bim", tpl: "modelo", "3dm": "3d", nwd: "bim", pdf: "pdf",
};
export const TIPOS: { id: Tipo; nome: string }[] = [
  { id: "desenho", nome: "Desenhos" }, { id: "bim", nome: "BIM" }, { id: "3d", nome: "3D" }, { id: "modelo", nome: "Modelos" }, { id: "pdf", nome: "PDF" },
];

export const programaDe = (ext: string) => PROGRAMA[ext.toLowerCase()] ?? "Outro";
export const tipoDe = (ext: string): Tipo | null => TIPO[ext.toLowerCase()] ?? null;

const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const t = (v: unknown, max = 600) => (typeof v === "string" ? v.slice(0, max) : "");

export function lerProjetos(v: unknown): ListaProjetos | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  if (!Array.isArray(x.arquivos)) return null;
  const arquivos = x.arquivos.flatMap(i => {
    const a = (i && typeof i === "object" ? i : {}) as Record<string, unknown>;
    const nome = t(a.nome, 260), caminho = t(a.caminho), ext = t(a.extensao, 8).toLowerCase();
    if (!nome || !caminho || !tipoDe(ext)) return [];
    return [{ nome, pasta: t(a.pasta), caminho, extensao: ext, tamanho: n(a.tamanho), modificado: n(a.modificado) }];
  });
  return { arquivos, cortada: x.cortada === true };
}

/** A revisão escrita no nome ("R03", "Rev 2", "revisão 4"), e o nome sem ela, para comparar versões do mesmo desenho. */
export function revisao(nome: string): { base: string; numero: number | null } {
  const semExt = nome.replace(/\.[^.]+$/, "");
  const m = semExt.match(/^(.*?)[\s_.-]*(?:rev(?:is[aã]o)?\.?|r)\s*0*(\d{1,3})\s*$/i);
  if (!m || !m[1].trim()) return { base: semExt.trim().toLowerCase(), numero: null };
  return { base: m[1].trim().toLowerCase(), numero: Number(m[2]) };
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const nomeDaPasta = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;

/** Junta por pasta, a mais mexida primeiro; dentro dela, a última revisão de cada desenho ganha a marca. */
export function agruparPorPasta(lista: ArquivoProjeto[], busca = "", tipo: Tipo | "" = ""): Pasta[] {
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  const filtrados = lista.filter(a => (!tipo || tipoDe(a.extensao) === tipo) && termos.every(w => semAcento(`${a.nome} ${a.pasta}`).includes(w)));
  const porPasta = new Map<string, ArquivoProjeto[]>();
  for (const a of filtrados) porPasta.set(a.pasta, [...(porPasta.get(a.pasta) ?? []), a]);
  return [...porPasta.entries()].map(([pasta, arqs]) => {
    const maior = new Map<string, number>();
    for (const a of arqs) {
      const r = revisao(a.nome);
      if (r.numero !== null) maior.set(`${r.base}.${a.extensao}`, Math.max(maior.get(`${r.base}.${a.extensao}`) ?? -1, r.numero));
    }
    const arquivos = arqs.map(a => {
      const r = revisao(a.nome);
      return { ...a, ultimaRevisao: r.numero !== null && maior.get(`${r.base}.${a.extensao}`) === r.numero && arqs.some(b => b !== a && revisao(b.nome).base === r.base && b.extensao === a.extensao) };
    }).sort((a, b) => b.modificado - a.modificado || a.nome.localeCompare(b.nome, "pt-BR"));
    return { pasta, nome: nomeDaPasta(pasta), arquivos, modificado: Math.max(...arqs.map(a => a.modificado)) };
  }).sort((a, b) => b.modificado - a.modificado);
}

export function quando(ms: number): string {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}
