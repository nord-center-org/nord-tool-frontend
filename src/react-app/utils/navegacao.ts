import {
  AlertTriangle, AudioLines, BarChart3, Book, BookOpen, Box, Briefcase, CalendarDays, Camera, ClipboardCheck, Dumbbell,
  FileCheck, FileText, Gamepad2, GitMerge, GraduationCap, HardHat, Heart, Home as HomeIcon, ImagePlus, Key, Layers, LifeBuoy, Map, Megaphone,
  Film, Music, Network, NotebookPen, Package, PiggyBank, Ruler, Shapes, Signpost, Sparkles, TrendingUp, UserCircle, Wallet, Wrench, type LucideIcon,
} from "lucide-react";

/** Uma tela do NordTool, como aparece no menu lateral e nos cards do início. */
export interface ItemNavegacao { path: string; label: string; icon: LucideIcon }
export interface GrupoNavegacao { title: string; items: ItemNavegacao[] }
/** Visual do card do grupo no início. */
export interface CardDoGrupo { icon: LucideIcon; cor: string }

/**
 * Fonte única da navegação: o menu lateral e os cards do início leem daqui. Uma tela nova entra só nesta lista.
 */
export const GRUPOS_NAVEGACAO: GrupoNavegacao[] = [
  {
    title: "Visão Geral",
    items: [
      { path: "/", label: "Início", icon: HomeIcon },
      { path: "/lugia", label: "Lugia (IA)", icon: Sparkles },
      { path: "/sac", label: "SAC", icon: LifeBuoy },
      { path: "/central-equipe", label: "Central da Equipe", icon: HardHat },
    ],
  },
  {
    title: "Entrega",
    items: [
      { path: "/entrega", label: "Agenda, apartamentos e dashboard", icon: BarChart3 },
    ],
  },
  {
    title: "Mapeamentos",
    items: [
      { path: "/mapeamentos/conferencias", label: "Contagens e quantitativos", icon: ClipboardCheck },
      { path: "/mapeamentos/pendencias", label: "Mapeamento de pendências", icon: AlertTriangle },
      { path: "/mapeamentos/relatorio-fotografico", label: "Relatório fotográfico", icon: Camera },
      { path: "/mapeamentos/placas", label: "Placas", icon: Signpost },
      { path: "/mapeamentos/bloco-notas", label: "Bloco de notas", icon: NotebookPen },
      { path: "/mapeamentos/cubicagem", label: "Cubicagem", icon: Box },
      { path: "/mapeamentos/lote-ceramica", label: "Controle de Lote de Cerâmica", icon: Layers },
    ],
  },
  {
    title: "Organizacional",
    items: [
      { path: "/organizacional/rte", label: "RTE", icon: FileText },
      { path: "/organizacional/diario-obras", label: "Diário de obras", icon: BookOpen },
      { path: "/organizacional/escadinha", label: "Escadinha", icon: TrendingUp },
      { path: "/organizacional/fluxograma", label: "Fluxo de atividades", icon: GitMerge },
      { path: "/organizacional/controle-chaves", label: "Controle de chaves", icon: Key },
      { path: "/treinamentos", label: "Controle de treinamentos", icon: GraduationCap },
      { path: "/organizacional/fvs", label: "Controle de FVs", icon: FileCheck },
      { path: "/organizacional/projetos", label: "Controle de projetos", icon: Briefcase },
      { path: "/organizacional/cronograma", label: "Cronograma semanal", icon: CalendarDays },
      { path: "/organizacional/medicoes", label: "Medições", icon: Ruler },
    ],
  },
  {
    title: "Gestão Individual",
    items: [
      { path: "/gestao/financeiro", label: "Gestão financeira", icon: Wallet },
      { path: "/gestao/treinos", label: "Treinos", icon: Dumbbell },
      { path: "/gestao/repertorio", label: "Estúdio", icon: Music },
      { path: "/gestao/academico", label: "Desenvolvimento acadêmico", icon: Book },
      { path: "/gestao/casamento", label: "Casamento", icon: Heart },
      { path: "/gestao/caixinha", label: "Caixinha", icon: PiggyBank },
      { path: "/gestao/games", label: "Games", icon: Gamepad2 },
      { path: "/gestao/marketing", label: "Marketing", icon: Megaphone },
    ],
  },
  {
    title: "Ferramentas",
    items: [
      { path: "/ferramentas/mapas-mentais", label: "Mapas mentais", icon: Network },
      { path: "/ferramentas/editor-pdf", label: "Editor de PDF", icon: FileText },
      { path: "/ferramentas/editor-imagem", label: "Editor de imagem", icon: ImagePlus },
      { path: "/ferramentas/editor-video", label: "Editor de vídeo", icon: Film },
      { path: "/ferramentas/editor-audio", label: "Editor de áudio", icon: AudioLines },
      { path: "/ferramentas/design", label: "Design livre", icon: Shapes },
    ],
  },
];

/** Grupos que viram card no início (a Visão Geral fica só no menu). */
export const CARDS_DO_INICIO: Record<string, CardDoGrupo> = {
  "Entrega": { icon: Package, cor: "from-blue-500 to-cyan-500" },
  "Mapeamentos": { icon: Map, cor: "from-indigo-500 to-purple-500" },
  "Organizacional": { icon: Briefcase, cor: "from-emerald-500 to-teal-500" },
  "Gestão Individual": { icon: UserCircle, cor: "from-orange-500 to-red-500" },
  "Ferramentas": { icon: Wrench, cor: "from-sky-500 to-indigo-500" },
};

/** Só os grupos e telas que a pessoa pode abrir; grupo vazio some. */
export function gruposPermitidos(grupos: GrupoNavegacao[], pode: (path: string) => boolean): GrupoNavegacao[] {
  return grupos
    .map(g => ({ ...g, items: g.items.filter(i => pode(i.path)) }))
    .filter(g => g.items.length > 0);
}

/** Texto do card: os nomes das telas do grupo, no máximo quatro, com "e mais N" no fim. */
export function descricaoDoGrupo(grupo: GrupoNavegacao, maximo = 4): string {
  const nomes = grupo.items.map(i => i.label);
  if (nomes.length === 0) return "Nenhuma tela liberada";
  if (nomes.length <= maximo) return nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
  const resto = nomes.length - maximo;
  return `${nomes.slice(0, maximo).join(", ")} e mais ${resto}`;
}

/** Sem acento e em minúsculas, para buscar "medicoes" e achar "Medições". */
export function normalizarBusca(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Busca do menu: telas cujo nome (ou o nome do grupo) contém todas as palavras digitadas. */
export function buscarNoMenu(grupos: GrupoNavegacao[], termo: string): GrupoNavegacao[] {
  const palavras = normalizarBusca(termo).split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return grupos;
  return grupos
    .map(g => ({
      ...g,
      items: g.items.filter(i => {
        const alvo = `${normalizarBusca(i.label)} ${normalizarBusca(g.title)}`;
        return palavras.every(p => alvo.includes(p));
      }),
    }))
    .filter(g => g.items.length > 0);
}
