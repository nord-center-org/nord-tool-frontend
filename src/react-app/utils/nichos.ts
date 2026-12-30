import {
  AlertTriangle, AudioLines, BarChart3, Book, BookOpen, Box, Briefcase, CalendarDays, Camera, ClipboardCheck, Dumbbell,
  FileCheck, FileText, Gamepad2, GitMerge, GraduationCap, HardHat, Heart, Home as HomeIcon, ImagePlus, Key, Layers, LifeBuoy, Map, Megaphone,
  Film, Music, Network, NotebookPen, Package, PiggyBank, Ruler, Shapes, Signpost, Sparkles, TrendingUp, UserCircle, Wallet, Wrench, type LucideIcon,
} from "lucide-react";

/** Tela registrada uma única vez, com seus termos legados de pesquisa. */
export interface ItemNavegacao { path: string; label: string; icon: LucideIcon; busca?: string }
export interface IdentidadeNicho { id: string; nome: string; icon: LucideIcon; descricao: string }
export interface GrupoCatalogo { title: string; items: ItemNavegacao[]; visual?: CardDoGrupo; busca?: string }
export interface CardDoGrupo { icon: LucideIcon; cor: string }
export interface Nicho extends IdentidadeNicho { grupos: GrupoCatalogo[] }

/** Catálogo único dos cinco nichos. Obras mantém seus cinco grupos. */
export const NICHOS: Nicho[] = [
  { id: "pessoal", nome: "Pessoal", icon: UserCircle, descricao: "Organize sua vida pessoal e seus projetos.", grupos: [
    {
      title: "Pessoal",
      visual: { icon: UserCircle, cor: "from-orange-500 to-red-500" },
      items: [
        { path: "/mapeamentos/bloco-notas", label: "Bloco de notas", icon: NotebookPen, busca: "mapeamentos cadernos" },
        { path: "/gestao/caixinha", label: "Caixinha", icon: PiggyBank, busca: "gestão individual despesas" },
        { path: "/gestao/financeiro", label: "Gestão financeira", icon: Wallet, busca: "gestão individual" },
        { path: "/gestao/academico", label: "Desenvolvimento acadêmico", icon: Book, busca: "gestão individual estudos" },
        { path: "/gestao/casamento", label: "Casamento", icon: Heart, busca: "gestão individual" },
      ],
    }
  ] },
  { id: "fitness", nome: "Fitness", icon: Dumbbell, descricao: "Treinos, dieta e medidas.", grupos: [
    {
      title: "Fitness",
      visual: { icon: Dumbbell, cor: "from-emerald-500 to-teal-500" },
      items: [
        { path: "/gestao/treinos", label: "Treinos", icon: Dumbbell, busca: "gestão individual academia saúde dieta medidas" },
      ],
    }
  ] },
  { id: "musicos", nome: "Músicos", icon: Music, descricao: "Gerencie seu repertório e estúdio.", grupos: [
    {
      title: "Músicos",
      visual: { icon: Music, cor: "from-fuchsia-500 to-pink-500" },
      busca: "Estúdio e divulgação",
      items: [
        { path: "/gestao/repertorio", label: "Estúdio", icon: Music, busca: "gestão individual música repertório" },
      ],
    }
  ] },
  { id: "games", nome: "Games", icon: Gamepad2, descricao: "Acesse a biblioteca e os jogos.", grupos: [
    {
      title: "Games",
      visual: { icon: Gamepad2, cor: "from-violet-500 to-indigo-500" },
      items: [
        { path: "/gestao/games", label: "Games", icon: Gamepad2, busca: "gestão individual jogos" },
      ],
    }
  ] },
  { id: "obras", nome: "Obras", icon: HardHat, descricao: "Planejamento, execução, qualidade, entrega e equipe.", grupos: [
    {
      title: "Planejamento da obra",
      visual: { icon: CalendarDays, cor: "from-emerald-500 to-teal-500" },
      items: [
        { path: "/organizacional/cronograma", label: "Cronograma semanal", icon: CalendarDays, busca: "organizacional" },
        { path: "/organizacional/escadinha", label: "Escadinha", icon: TrendingUp, busca: "organizacional" },
        { path: "/organizacional/fluxograma", label: "Fluxo de atividades", icon: GitMerge, busca: "organizacional" },
        { path: "/organizacional/projetos", label: "Controle de projetos", icon: Briefcase, busca: "organizacional" },
        { path: "/organizacional/medicoes", label: "Medições", icon: Ruler, busca: "organizacional" },
      ],
    },
    {
      title: "Campo",
      visual: { icon: Map, cor: "from-indigo-500 to-purple-500" },
      items: [
        { path: "/organizacional/diario-obras", label: "Diário de obras", icon: BookOpen, busca: "organizacional" },
        { path: "/mapeamentos/conferencias", label: "Contagens e quantitativos", icon: ClipboardCheck, busca: "mapeamentos" },
        { path: "/mapeamentos/pendencias", label: "Mapeamento de pendências", icon: AlertTriangle, busca: "mapeamentos" },
        { path: "/mapeamentos/relatorio-fotografico", label: "Relatório fotográfico", icon: Camera, busca: "mapeamentos" },
        { path: "/mapeamentos/placas", label: "Placas", icon: Signpost, busca: "mapeamentos" },
      ],
    },
    {
      title: "Qualidade e materiais",
      visual: { icon: FileCheck, cor: "from-cyan-600 to-blue-600" },
      items: [
        { path: "/organizacional/fvs", label: "Controle de FVs", icon: FileCheck, busca: "organizacional inspeção" },
        { path: "/organizacional/rte", label: "RTE", icon: FileText, busca: "organizacional concreto" },
        { path: "/mapeamentos/cubicagem", label: "Cubicagem", icon: Box, busca: "mapeamentos concreto" },
        { path: "/mapeamentos/lote-ceramica", label: "Controle de Lote de Cerâmica", icon: Layers, busca: "mapeamentos" },
      ],
    },
    {
      title: "Entrega",
      visual: { icon: Package, cor: "from-blue-500 to-cyan-500" },
      items: [
        { path: "/entrega", label: "Agenda, apartamentos e dashboard", icon: BarChart3, busca: "vistoria unidades" },
      ],
    },
    {
      title: "Equipe",
      visual: { icon: HardHat, cor: "from-amber-500 to-orange-600" },
      items: [
        { path: "/central-equipe", label: "Central da Equipe", icon: HardHat },
        { path: "/organizacional/controle-chaves", label: "Controle de chaves", icon: Key, busca: "organizacional ferramentas empréstimos" },
        { path: "/treinamentos", label: "Controle de treinamentos", icon: GraduationCap, busca: "organizacional segurança" },
      ],
    }
  ] },
];

/** Navegação transversal: não pertence a nenhum nicho. Marketing conserva seu acesso próprio. */
export const GRUPOS_TRANSVERSAIS: GrupoCatalogo[] = [
  {
    title: "Visão Geral",
    items: [
      { path: "/", label: "Início", icon: HomeIcon },
      { path: "/lugia", label: "Lugia (IA)", icon: Sparkles },
    ],
  },
  {
    title: "Ferramentas",
    visual: { icon: Wrench, cor: "from-sky-500 to-indigo-500" },
    items: [
      { path: "/ferramentas/mapas-mentais", label: "Mapas mentais", icon: Network },
      { path: "/ferramentas/editor-pdf", label: "Editor de PDF", icon: FileText },
      { path: "/ferramentas/editor-imagem", label: "Editor de imagem", icon: ImagePlus },
      { path: "/ferramentas/editor-video", label: "Editor de vídeo", icon: Film },
      { path: "/ferramentas/editor-audio", label: "Editor de áudio", icon: AudioLines },
      { path: "/ferramentas/design", label: "Design livre", icon: Shapes },
    ],
  },
  {
    title: "Marketing",
    visual: { icon: Megaphone, cor: "from-amber-500 to-orange-600" },
    busca: "Estúdio e divulgação",
    items: [
      { path: "/gestao/marketing", label: "Marketing", icon: Megaphone, busca: "gestão individual" },
    ],
  },
  {
    title: "Ajuda",
    items: [
      { path: "/sac", label: "SAC", icon: LifeBuoy, busca: "suporte chamado atendimento" },
    ],
  }
];
