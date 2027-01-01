/**
 * Perfis de trabalho, parte 1 (SPEC-40 E048): Modo Engenharia, Dev e Edição, cada um com telas do NordTool e, no Exe,
 * programas do menu Iniciar. Ficam só no aparelho, separados por conta. As telas sem permissão não aparecem.
 */
export interface ProgramaPerfil { nome: string; caminho: string }
export interface Perfil { id: string; nome: string; telas: string[]; programas: ProgramaPerfil[]; sugestoes: string[] }

export const MAX_PERFIS = 12;
export const MAX_ITENS = 20;
export const chavePerfis = (conta: number) => `nordtool:perfis:${conta}`;

export const PERFIS_PADRAO: Perfil[] = [
  { id: "engenharia", nome: "Modo Engenharia", programas: [], sugestoes: ["AutoCAD", "ZWCAD", "SketchUp", "Revit", "Excel"],
    telas: ["/organizacional/cronograma", "/organizacional/diario-obras", "/mapeamentos/pendencias", "/ferramentas/visualizador-dxf", "/ferramentas/visualizador-ifc", "/ferramentas/caixa-pdf"] },
  { id: "dev", nome: "Modo Dev", programas: [], sugestoes: ["Visual Studio Code", "Terminal", "GitHub Desktop", "DBeaver"],
    telas: ["/ferramentas/editor-codigo", "/ferramentas/csv-sql", "/ferramentas/processos"] },
  { id: "edicao", nome: "Modo Edição", programas: [], sugestoes: ["OBS Studio", "Photoshop", "Premiere", "DaVinci Resolve", "Audacity"],
    telas: ["/ferramentas/editor-imagem", "/ferramentas/editor-video", "/ferramentas/editor-audio", "/ferramentas/captura-anotada", "/ferramentas/gravacao-tela"] },
];

const texto = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const unicos = <T,>(l: T[], chave: (x: T) => string) => l.filter((x, i) => l.findIndex(y => chave(y) === chave(x)) === i);

/** Confere o que estava guardado; sem nada válido, volta aos perfis prontos. */
export function lerPerfis(armazenamento: Pick<Storage, "getItem">, conta: number): Perfil[] {
  try {
    const v = JSON.parse(armazenamento.getItem(chavePerfis(conta)) ?? "null");
    if (!Array.isArray(v)) return PERFIS_PADRAO;
    const lidos = v.slice(0, MAX_PERFIS).flatMap((p: Record<string, unknown>) => {
      const id = texto(p?.id, 40), nome = texto(p?.nome, 60);
      if (!id || !nome) return [];
      const telas = Array.isArray(p.telas) ? unicos(p.telas.filter((t): t is string => typeof t === "string" && t.startsWith("/") && !t.startsWith("//")), t => t).slice(0, MAX_ITENS) : [];
      const programas = Array.isArray(p.programas) ? unicos(p.programas.flatMap((x: Record<string, unknown>) => {
        const n = texto(x?.nome, 120), c = texto(x?.caminho, 600);
        return n && c ? [{ nome: n, caminho: c }] : [];
      }), x => x.caminho).slice(0, MAX_ITENS) : [];
      const sugestoes = Array.isArray(p.sugestoes) ? p.sugestoes.filter((s): s is string => typeof s === "string").map(s => s.slice(0, 60)).slice(0, MAX_ITENS) : [];
      return [{ id, nome, telas, programas, sugestoes }];
    });
    return lidos.length ? unicos(lidos, p => p.id) : PERFIS_PADRAO;
  } catch { return PERFIS_PADRAO; }
}

export function guardarPerfis(armazenamento: Pick<Storage, "setItem">, conta: number, perfis: Perfil[]): boolean {
  try { armazenamento.setItem(chavePerfis(conta), JSON.stringify(perfis.slice(0, MAX_PERFIS))); return true; } catch { return false; }
}

/** Só as telas que a conta pode abrir e que existem no menu. */
export function telasDoPerfil(perfil: Perfil, permitidas: Set<string>): string[] {
  return perfil.telas.filter(t => permitidas.has(t));
}

const simples = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Programas do menu Iniciar que batem com as sugestões do perfil e ainda não estão nele. */
export function sugerirProgramas<T extends ProgramaPerfil>(perfil: Perfil, doWindows: T[]): T[] {
  const ja = new Set(perfil.programas.map(p => p.caminho));
  return doWindows.filter(p => !ja.has(p.caminho) && perfil.sugestoes.some(s => simples(p.nome).includes(simples(s)))).slice(0, MAX_ITENS);
}

export function novoPerfil(nome: string, existentes: Perfil[]): Perfil | null {
  const n = nome.trim().slice(0, 60);
  if (!n || existentes.length >= MAX_PERFIS) return null;
  let id = simples(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "perfil";
  for (let k = 2; existentes.some(p => p.id === id); k++) id = `${id.replace(/-\d+$/, "")}-${k}`;
  return { id, nome: n, telas: [], programas: [], sugestoes: [] };
}

/** Liga ou desliga um item numa lista, respeitando o limite. */
export function alternar<T>(lista: T[], item: T, igual: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
  return lista.some(x => igual(x, item)) ? lista.filter(x => !igual(x, item)) : lista.length >= MAX_ITENS ? lista : [...lista, item];
}

/** O perfil que abre junto com uma obra (E050, parte 2): o de id engenharia, ou o primeiro com "engenharia" no nome. */
export function perfilDaObra(perfis: Perfil[]): Perfil | null {
  return perfis.find(p => p.id === "engenharia") ?? perfis.find(p => /engenharia/i.test(p.nome)) ?? null;
}
