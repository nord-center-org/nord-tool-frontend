/**
 * FUNC-23 — presets de acesso: modelos prontos de cargo, atalhos de acesso por pessoa, matriz e "Ver como".
 * Regras puras (sem React), testáveis em node.
 *
 * Os níveis do mapa mental viram os níveis que o backend confere hoje:
 * Sem acesso = NENHUM · Ver = LEITURA · Registrar e Editar = ESCRITA · Gerenciar = ADMIN.
 */
import { ehSubacesso, MODULOS_LIGA_DESLIGA, nivelDe, type Nivel } from "./acessos.ts";
import { GRUPOS_NAVEGACAO, gruposPermitidos, type GrupoNavegacao } from "./navegacao.ts";
import { podeAbrirRota } from "./sessao.ts";

/** Grupos da matriz, na ordem do menu. Módulos fora daqui (Lugia, Gestão individual...) ficam em "Outros". */
export const GRUPOS_ACESSO: { nome: string; modulos: string[] }[] = [
  { nome: "Entrega", modulos: ["VISTORIA", "TERMO_REPROVA"] },
  { nome: "Mapeamentos", modulos: ["MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM"] },
  { nome: "Organizacional", modulos: ["ESCADINHA", "CRONOGRAMA", "CONTROLE_CHAVES", "TREINAMENTOS", "FVS", "PROJETOS", "MEDICOES", "TELAS_EM_CONSTRUCAO"] },
  { nome: "Bloco de notas e Ferramentas", modulos: ["BLOCO_NOTAS"] },
  { nome: "Configurações", modulos: ["CADASTROS", "ADMINISTRACAO"] },
];

/** Os módulos que entram nos modelos de cargo (os de obra). Lugia, Marketing e Gestão individual ficam de fora. */
export const MODULOS_DE_OBRA = GRUPOS_ACESSO.flatMap(g => g.modulos);

/** Módulos agrupados para a matriz: os grupos de obra e "Outros" com o resto, sem subacessos. */
export function gruposDaMatriz(modulos: string[]): { nome: string; modulos: string[] }[] {
  const existentes = new Set(modulos);
  const grupos = GRUPOS_ACESSO.map(g => ({ nome: g.nome, modulos: g.modulos.filter(m => existentes.has(m)) })).filter(g => g.modulos.length);
  const usados = new Set(MODULOS_DE_OBRA);
  const outros = modulos.filter(m => !usados.has(m) && !ehSubacesso(m));
  return outros.length ? [...grupos, { nome: "Outros", modulos: outros }] : grupos;
}

const ORG = ["ESCADINHA", "CRONOGRAMA", "CONTROLE_CHAVES", "TREINAMENTOS", "FVS", "PROJETOS", "MEDICOES"];
type Mapa = Record<string, Nivel>;
const todos = (modulos: string[], nivel: Nivel): Mapa => Object.fromEntries(modulos.map(m => [m, nivel]));

export interface ModeloCargo { id: string; nome: string; resumo: string; acessos: Mapa }

/** Presets por cargo do mapa mental (prontos e editáveis: viram um cargo normal ao serem aplicados). */
export const MODELOS_CARGO: ModeloCargo[] = [
  {
    id: "admin-conta", nome: "Administrador da conta", resumo: "Gerencia tudo, inclusive acessos",
    acessos: { ...todos(MODULOS_DE_OBRA, "ADMIN"), BLOCO_NOTAS: "ESCRITA", TELAS_EM_CONSTRUCAO: "LEITURA" },
  },
  {
    id: "engenheiro", nome: "Engenheiro(a)", resumo: "Gerencia a obra; vê as configurações",
    acessos: { ...todos(MODULOS_DE_OBRA, "ADMIN"), BLOCO_NOTAS: "ESCRITA", TELAS_EM_CONSTRUCAO: "LEITURA", CADASTROS: "LEITURA", ADMINISTRACAO: "NENHUM" },
  },
  {
    id: "coordenador", nome: "Coordenador(a) de obra", resumo: "Edita entrega e mapeamentos; gerencia o organizacional",
    acessos: {
      ...todos(["VISTORIA", "TERMO_REPROVA", "MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", "BLOCO_NOTAS"], "ESCRITA"),
      ...todos(ORG, "ADMIN"), TELAS_EM_CONSTRUCAO: "LEITURA", CADASTROS: "LEITURA",
    },
  },
  {
    id: "estagiario", nome: "Estagiário(a) de engenharia", resumo: "Registra em campo; vê o organizacional",
    acessos: {
      ...todos(["VISTORIA", "TERMO_REPROVA", "MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", "BLOCO_NOTAS", "ESCADINHA"], "ESCRITA"),
      ...todos(["CRONOGRAMA", "CONTROLE_CHAVES", "TREINAMENTOS", "FVS", "PROJETOS", "MEDICOES"], "LEITURA"), TELAS_EM_CONSTRUCAO: "LEITURA",
      // Como no cadastro de cargo de estagiário: não exclui demandas do cronograma.
      CRONOGRAMA_EXCLUIR: "NENHUM",
    },
  },
  {
    id: "mestre", nome: "Mestre de obras / Encarregado", resumo: "Registra nos mapeamentos e na Escadinha; vê o resto",
    acessos: {
      ...todos(["VISTORIA", "TERMO_REPROVA", ...ORG, "BLOCO_NOTAS"], "LEITURA"),
      ...todos(["MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", "ESCADINHA"], "ESCRITA"), TELAS_EM_CONSTRUCAO: "LEITURA",
    },
  },
  {
    id: "qualidade", nome: "Qualidade", resumo: "Gerencia o Controle de FVs; vê o resto",
    acessos: { ...todos(["VISTORIA", "TERMO_REPROVA", "MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", ...ORG], "LEITURA"), FVS: "ADMIN", BLOCO_NOTAS: "ESCRITA" },
  },
  {
    id: "seguranca", nome: "Segurança do trabalho", resumo: "Gerencia os treinamentos; vê mapeamentos e organizacional",
    acessos: { ...todos(["MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", ...ORG], "LEITURA"), TREINAMENTOS: "ADMIN", BLOCO_NOTAS: "ESCRITA" },
  },
  {
    id: "almoxarife", nome: "Almoxarife", resumo: "Registra no Lote de Cerâmica e nas Contagens",
    acessos: { MAPEAMENTOS: "ESCRITA", ...todos(ORG, "LEITURA"), BLOCO_NOTAS: "LEITURA" },
  },
  {
    id: "assistente", nome: "Assistente administrativo", resumo: "Edita agenda, cronograma e projetos",
    acessos: {
      VISTORIA: "ESCRITA", ...todos(["MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "PLACAS", "CUBICAGEM", ...ORG], "LEITURA"),
      CRONOGRAMA: "ESCRITA", PROJETOS: "ESCRITA", BLOCO_NOTAS: "ESCRITA",
    },
  },
  {
    id: "visitante", nome: "Visitante / Cliente", resumo: "Vê a entrega e o relatório fotográfico",
    acessos: { VISTORIA: "LEITURA", RELATORIO_FOTOGRAFICO: "LEITURA" },
  },
];

/** Acessos de um cargo a partir do modelo: todos os módulos, os que o modelo não cita ficam "Sem acesso". */
export function acessosDoModelo(modelo: ModeloCargo, modulos: string[]): Mapa {
  return Object.fromEntries(modulos.map(m => [m, ehSubacesso(m) ? (modelo.acessos[m] === "NENHUM" ? "NENHUM" : "ESCRITA") : nivelDe(modelo.acessos, m)]));
}

/** Nome livre para a cópia de um cargo ("Qualidade (cópia)", "Qualidade (cópia 2)"...). */
export function nomeDaCopia(nome: string, existentes: string[]): string {
  const usados = new Set(existentes.map(n => n.trim().toLocaleLowerCase("pt-BR")));
  for (let i = 1; ; i++) {
    const candidato = `${nome} (cópia${i > 1 ? ` ${i}` : ""})`;
    if (!usados.has(candidato.toLocaleLowerCase("pt-BR"))) return candidato;
  }
}

export type IdAtalho = "somente-leitura" | "campo" | "escritorio" | "gestao";

export interface Atalho { id: IdAtalho; nome: string; resumo: string }

export const ATALHOS: Atalho[] = [
  { id: "somente-leitura", nome: "Somente leitura", resumo: "Ver em tudo que já enxerga (auditoria, diretoria)" },
  { id: "campo", nome: "Campo", resumo: "Registrar nas telas de celular; Ver no resto" },
  { id: "escritorio", nome: "Escritório", resumo: "Editar em planejamento e documentos; Ver em campo" },
  { id: "gestao", nome: "Gestão completa", resumo: "Gerenciar em todos os módulos de obra" },
];

const CAMPO = new Set(["MAPEAMENTOS", "RELATORIO_FOTOGRAFICO", "ESCADINHA", "TELAS_EM_CONSTRUCAO"]);
const ESCRITORIO = new Set(["CRONOGRAMA", "PROJETOS", "TREINAMENTOS", "FVS", "MEDICOES", "BLOCO_NOTAS", "PLACAS", "CUBICAGEM", "CONTROLE_CHAVES"]);
const CONFIG = new Set(["CADASTROS", "ADMINISTRACAO"]);

/**
 * Aplica um atalho sobre os acessos atuais da pessoa (só nos módulos de obra; Lugia, Gestão individual etc. não mudam).
 * "Somente leitura" e "Campo" só rebaixam o que a pessoa já enxerga; "Escritório" e "Gestão completa" liberam.
 * Configurações (Cadastros e Administração) nunca sobem por atalho.
 */
export function aplicarAtalho(atual: Mapa, atalho: IdAtalho): Mapa {
  const novo = { ...atual };
  for (const m of MODULOS_DE_OBRA) {
    if (!(m in novo)) continue;
    const tem = novo[m] !== "NENHUM";
    const ligaDesliga = MODULOS_LIGA_DESLIGA.has(m);
    if (atalho === "somente-leitura") { if (tem) novo[m] = "LEITURA"; continue; }
    if (atalho === "campo") { if (tem) novo[m] = CAMPO.has(m) && !ligaDesliga ? "ESCRITA" : "LEITURA"; continue; }
    if (CONFIG.has(m)) { if (tem) novo[m] = "LEITURA"; continue; }
    if (atalho === "escritorio") novo[m] = ligaDesliga ? "LEITURA" : ESCRITORIO.has(m) ? "ESCRITA" : "LEITURA";
    else novo[m] = ligaDesliga ? "LEITURA" : "ADMIN";
  }
  return novo;
}

/** Ver como: as telas do menu que a pessoa veria com estes acessos (a mesma regra do menu de verdade). */
export function telasVisiveis(acessos: Record<string, string>, grupos: GrupoNavegacao[] = GRUPOS_NAVEGACAO): GrupoNavegacao[] {
  const permissoes = Object.entries(acessos).filter(([, v]) => v && v !== "NENHUM").map(([cdModulo, cdAcao]) => ({ cdModulo, cdAcao }));
  return gruposPermitidos(grupos, caminho => podeAbrirRota(permissoes, caminho));
}

export interface LinhaAuditoria {
  id: number; tipo: "PESSOA" | "CARGO"; nmAlvo: string; cdModulo: string; cdDe: string | null; cdPara: string | null;
  nmAutor: string | null; dhAlteracao: string;
}

/** Texto de uma linha do histórico ("Ver → Editar", "Ativo → Inativo", "herda → bloqueado"). */
export function descreverMudanca(l: LinhaAuditoria, rotulo: (nivel: string, modulo: string) => string): string {
  const fmt = (v: string | null) => {
    if (l.cdModulo === "SITUACAO") return v === "ATIVO" ? "Ativo" : "Inativo";
    if (l.cdModulo === "PERFIL") return v ?? "—";
    if (v == null) return ehSubacesso(l.cdModulo) ? "herda" : "padrão do perfil";
    return ehSubacesso(l.cdModulo) && v === "NENHUM" ? "bloqueado" : rotulo(v, l.cdModulo);
  };
  return `${fmt(l.cdDe)} → ${fmt(l.cdPara)}`;
}
