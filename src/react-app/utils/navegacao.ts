import {
  Activity, AlertTriangle, AudioLines, BarChart3, Book, BookOpen, Box, Boxes, Briefcase, CalendarDays, Camera, CirclePlay, ClipboardCheck, Clock, ClipboardList, Code2, Database, Dumbbell,
  FileCheck, FileSpreadsheet, FileStack, FileText, Gamepad2, GitMerge, GraduationCap, HardHat, Heart, Home as HomeIcon, ImagePlus, Key, Layers, LayoutGrid, ListChecks, LifeBuoy, Map, Megaphone,
  BatteryCharging, BrushCleaning, Command, Keyboard, Repeat, Cpu, Disc3, Film, FolderKanban, FolderOpen, Gauge, HardDrive, HeartPulse, LayoutDashboard, Monitor, MonitorSmartphone, Mouse, MousePointerClick, Dock, PackageMinus, Power, Music, Network, NotebookPen, Package, PenTool, PiggyBank, Pin, PlugZap, Ruler, Shapes, SlidersHorizontal, Timer, Signpost, Sparkles, TrendingUp, Usb, UserCircle, Video, Wallet, Wifi, Wrench, type LucideIcon,
} from "lucide-react";

/** Uma tela do NordTool, como aparece no menu lateral e nos cards do início. */
/** `busca`: termos a mais para a busca do menu (como os nomes antigos dos grupos), sem aparecer na tela. */
export interface ItemNavegacao { path: string; label: string; icon: LucideIcon; busca?: string }
export interface GrupoNavegacao { title: string; items: ItemNavegacao[] }
/** Visual do card do grupo no início. */
export interface CardDoGrupo { icon: LucideIcon; cor: string }

/**
 * Fonte única da navegação: o menu lateral e os cards do início leem daqui. Uma tela nova entra só nesta lista.
 */
export const GRUPOS_NAVEGACAO: GrupoNavegacao[] = [
  // Menu v2: primeiro o que qualquer pessoa usa (ferramentas e vida pessoal), depois a obra, por etapa do trabalho.
  // Os grupos da obra só aparecem para quem tem acesso a alguma tela deles. `busca` guarda os nomes antigos dos grupos.
  {
    title: "Visão Geral",
    items: [
      { path: "/", label: "Início", icon: HomeIcon },
      { path: "/lugia", label: "Lugia (IA)", icon: Sparkles },
    ],
  },
  {
    title: "Ferramentas",
    items: [
      { path: "/ferramentas/mapas-mentais", label: "Mapas mentais", icon: Network },
      { path: "/ferramentas/editor-pdf", label: "Editor de PDF", icon: FileText },
      { path: "/ferramentas/caixa-pdf", label: "Caixa de PDF", icon: FileStack, busca: "pdf juntar unir mesclar combinar separar dividir extrair páginas imagem para pdf foto em pdf jpg png pdf para imagem converter" },
      { path: "/ferramentas/colar-limpo", label: "Colar limpo", icon: ClipboardCheck, busca: "colar sem formatação texto limpo tirar espaços quebra de linha pdf copiar maiúsculas minúsculas aspas atalho de texto expandir modelo resposta pronta" },
      { path: "/ferramentas/clipboard", label: "Histórico do clipboard", icon: ClipboardList, busca: "clipboard área de transferência histórico copiado copiar colar guardar fixar etiqueta busca" },
      { path: "/ferramentas/editor-codigo", label: "Editor de código", icon: Code2, busca: "editor de código texto txt json sql script bat ps1 lisp ini config notepad bloco de notas programação utf-8 ansi" },
      { path: "/ferramentas/csv-sql", label: "CSV e SQL", icon: Database, busca: "csv sql banco de dados mysql postgresql postgres importar insert create table diagrama tabelas chave estrangeira usuário permissão grant" },
      { path: "/ferramentas/visualizador-office", label: "Visualizador de Office", icon: FileSpreadsheet, busca: "abrir word excel powerpoint docx xlsx xls ods csv pptx documento planilha apresentação slides ler" },
      { path: "/ferramentas/visualizador-dxf", label: "Visualizador DXF", icon: PenTool, busca: "dxf planta cad autocad zwcad desenho camadas medir distância área obra projeto comparar revisão diferença versão croqui rascunho esboço nota comentário foto anotar pdf" },
      { path: "/ferramentas/visualizador-ifc", label: "Visualizador IFC", icon: Boxes, busca: "ifc bim modelo revit archicad propriedades elementos paredes pavimentos quantitativo obra projeto" },
      { path: "/ferramentas/editor-imagem", label: "Editor de imagem", icon: ImagePlus },
      { path: "/ferramentas/captura-anotada", label: "Captura anotada", icon: Monitor, busca: "captura de tela print screenshot printscreen recortar região janela anotar seta destaque marcar número copiar imagem win shift s" },
      { path: "/ferramentas/gravacao-tela", label: "Gravação de tela", icon: Video, busca: "gravar tela gravação de tela vídeo mp4 gif webm janela aba tutorial mostrar erro screen recorder" },
      { path: "/ferramentas/editor-video", label: "Editor de vídeo", icon: Film },
      { path: "/ferramentas/editor-audio", label: "Editor de áudio", icon: AudioLines },
      { path: "/ferramentas/player-estudo", label: "Player de estudo", icon: GraduationCap, busca: "player vídeo áudio aula curso estudar velocidade repetir trecho loop marcador capturar quadro print" },
      { path: "/ferramentas/player-midia", label: "Player de mídia", icon: CirclePlay, busca: "player vídeo áudio música filme série mp4 mp3 webm flac legenda srt vtt lista playlist pasta continuar velocidade" },
      { path: "/ferramentas/design", label: "Design livre", icon: Shapes },
      { path: "/ferramentas/explorador", label: "Explorador de arquivos", icon: FolderOpen, busca: "pastas windows exe abas painel duplo" },
      { path: "/ferramentas/analisador-disco", label: "Analisador de disco", icon: HardDrive, busca: "espaço tamanho pastas maiores arquivos windows exe" },
      { path: "/ferramentas/hardware", label: "Painel de hardware", icon: Cpu, busca: "processador cpu memória ram placa-mãe bios gpu vídeo peças computador inventário programas instalados discos exportar windows exe" },
      { path: "/ferramentas/perifericos", label: "Periféricos", icon: Usb, busca: "periféricos mouse teclado headset fone microfone caixa de som usb bluetooth driver não funciona windows exe" },
      { path: "/ferramentas/processos", label: "Processos", icon: Activity, busca: "processos programas abertos gerenciador de tarefas memória ram processador cpu travando lento o que está rodando" },
      { path: "/ferramentas/monitores", label: "Monitores", icon: MonitorSmartphone, busca: "monitor tela resolução frequência hz escala dpi segundo monitor borrado imagem" },
      { path: "/ferramentas/integracoes", label: "Integrações", icon: PlugZap, busca: "integrações defender antivírus cofre senha acesso guardado link gemini chatgpt assistente contas conectadas token revogar" },
      { path: "/ferramentas/so-nordtool", label: "Só NordTool", icon: ListChecks, busca: "só nordtool programas do pc substituído aposentar desinstalar externo atalho o que falta revisão inventário" },
      { path: "/ferramentas/perfis", label: "Perfis de trabalho", icon: LayoutGrid, busca: "perfis modo engenharia dev edição abrir conjunto programas telas trabalho launcher" },
      { path: "/ferramentas/projetos", label: "Projetos e modelos", icon: FolderKanban, busca: "projetos modelos desenhos dwg dxf autocad zwcad revit rvt sketchup skp archicad rhino ifc bim plotagem prancha revisão template windows exe" },
      { path: "/ferramentas/widgets", label: "Widgets", icon: Clock, busca: "widgets relógio hora fuso horário mundial outro país processador memória disco uso monitor área de trabalho" },
      { path: "/ferramentas/saude-pc", label: "Saúde do PC", icon: HeartPulse, busca: "saúde computador lento disco cheio smart ssd hd backup temperatura inicialização atualizações windows update defender antivírus exe" },
      { path: "/ferramentas/velocidade-disco", label: "Velocidade do disco", icon: Timer, busca: "velocidade disco ssd hd nvme sata teste benchmark leitura gravação mb/s lento pendrive crystaldiskmark windows exe" },
      { path: "/ferramentas/limpeza", label: "Limpeza de temporários", icon: BrushCleaning, busca: "limpeza limpar temporários temp cache lixo espaço disco cheio despejo travamento relatório de erro directx ccleaner windows exe" },
      { path: "/ferramentas/desinstalador", label: "Desinstalador", icon: PackageMinus, busca: "desinstalar remover programa aplicativo apagar tirar revo uninstaller programas instalados em lote windows exe" },
      { path: "/ferramentas/inicializacao", label: "Inicialização", icon: Power, busca: "inicialização inicializar abrir com o windows startup programas que abrem sozinhos pc lento ligar desligar autoruns gerenciador de tarefas exe" },
      { path: "/ferramentas/ajustes-windows", label: "Ajustes do Windows", icon: SlidersHorizontal, busca: "ajustes windows configurar extensões arquivos ocultos anúncios propaganda sugestões iniciar bing busca privacidade id de publicidade debloat tirar excessos modo seguro desfazer exe" },
      { path: "/ferramentas/zonas-janela", label: "Zonas de janela", icon: LayoutDashboard, busca: "zonas janela arrumar lado a lado metade tela dividir colunas quartos fancyzones winsplit organizar janelas monitor área de trabalho abrir conjunto de programas layout salvo exe" },
      { path: "/ferramentas/energia", label: "Energia", icon: BatteryCharging, busca: "energia plano de energia desempenho economia bateria não dormir suspender tela apagar cafeína caffeine insomnia manter acordado notebook brilho monitor ddc twinkle tray exe" },
      { path: "/ferramentas/atalhos-acoes", label: "Atalhos e ações", icon: Command, busca: "atalhos globais teclas de atalho hotkey autohotkey abrir programa pasta site digitar texto pronto modelo frase automação agendar horário agenda rotina exe" },
      { path: "/ferramentas/macros", label: "Macros", icon: Repeat, busca: "macro macros gravar repetir gravador tinytask macro recorder cliques atalhos automação mouse teclado exe" },
      { path: "/ferramentas/remapear-teclado", label: "Remapear o teclado", icon: Keyboard, busca: "remapear teclado trocar tecla caps lock ctrl desligar tecla insert sharpkeys powertoys keyboard manager scancode exe" },
      { path: "/ferramentas/botoes-mouse", label: "Botões do mouse", icon: Mouse, busca: "botões do mouse botao lateral meio por programa atalho x-mouse button control logitech options camadas exe" },
      { path: "/ferramentas/dock", label: "Dock", icon: Dock, busca: "dock barra de programas fixados área de trabalho atalhos lançador rocketdock nexus exe" },
      { path: "/ferramentas/auto-click", label: "Auto click", icon: MousePointerClick, busca: "auto click autoclick clicar tocar sozinho toque automático repetir deslizar gesto macro automação celular android apk autoclicker clicador mouse windows atalho ctrl alt k exe" },
      { path: "/ferramentas/wifi", label: "Analisador de Wi-Fi", icon: Wifi, busca: "wifi wi-fi rede sem fio sinal canal interferência roteador internet lenta windows exe" },
      { path: "/ferramentas/fixar-topo", label: "Fixar no topo", icon: Pin, busca: "fixar janela no topo sempre visível por cima atalho win ctrl t exe" },
      { path: "/ferramentas/teste-rede", label: "Teste de rede", icon: Gauge, busca: "teste de rede ping velocidade speedtest download upload mbps internet lenta caiu sem internet dns roteador diagnóstico windows exe" },
      { path: "/ferramentas/catalogo-iso", label: "Catálogo de ISOs", icon: Disc3, busca: "iso imagem de disco sha256 sha-256 hash soma checksum conferir verificar download corrompido img windows linux pendrive exe" },
    ],
  },
  {
    title: "Pessoal",
    items: [
      { path: "/mapeamentos/bloco-notas", label: "Bloco de notas", icon: NotebookPen, busca: "mapeamentos cadernos" },
      { path: "/gestao/caixinha", label: "Caixinha", icon: PiggyBank, busca: "gestão individual despesas" },
      { path: "/gestao/financeiro", label: "Gestão financeira", icon: Wallet, busca: "gestão individual" },
      { path: "/gestao/treinos", label: "Treinos", icon: Dumbbell, busca: "gestão individual academia saúde dieta medidas fitness" },
      { path: "/gestao/academico", label: "Desenvolvimento acadêmico", icon: Book, busca: "gestão individual estudos" },
      { path: "/gestao/casamento", label: "Casamento", icon: Heart, busca: "gestão individual" },
      { path: "/gestao/games", label: "Games", icon: Gamepad2, busca: "gestão individual jogos" },
    ],
  },
  {
    title: "Estúdio e divulgação",
    items: [
      { path: "/gestao/repertorio", label: "Estúdio", icon: Music, busca: "gestão individual música repertório" },
      { path: "/gestao/marketing", label: "Marketing", icon: Megaphone, busca: "gestão individual" },
    ],
  },
  {
    title: "Planejamento da obra",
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
    items: [
      { path: "/organizacional/fvs", label: "Controle de FVs", icon: FileCheck, busca: "organizacional inspeção" },
      { path: "/organizacional/rte", label: "RTE", icon: FileText, busca: "organizacional concreto" },
      { path: "/mapeamentos/cubicagem", label: "Cubicagem", icon: Box, busca: "mapeamentos concreto" },
      { path: "/mapeamentos/lote-ceramica", label: "Controle de Lote de Cerâmica", icon: Layers, busca: "mapeamentos" },
    ],
  },
  {
    title: "Entrega",
    items: [
      { path: "/entrega", label: "Agenda, apartamentos e dashboard", icon: BarChart3, busca: "vistoria unidades" },
    ],
  },
  {
    title: "Equipe",
    items: [
      { path: "/central-equipe", label: "Central da Equipe", icon: HardHat },
      { path: "/organizacional/controle-chaves", label: "Controle de chaves", icon: Key, busca: "organizacional ferramentas empréstimos" },
      { path: "/treinamentos", label: "Controle de treinamentos", icon: GraduationCap, busca: "organizacional segurança" },
    ],
  },
  {
    title: "Ajuda",
    items: [
      { path: "/sac", label: "SAC", icon: LifeBuoy, busca: "suporte chamado atendimento" },
    ],
  },
];

/** Grupos que viram card no início (Visão Geral e Ajuda ficam só no menu). */
export const CARDS_DO_INICIO: Record<string, CardDoGrupo> = {
  "Ferramentas": { icon: Wrench, cor: "from-sky-500 to-indigo-500" },
  "Pessoal": { icon: UserCircle, cor: "from-orange-500 to-red-500" },
  "Estúdio e divulgação": { icon: Music, cor: "from-fuchsia-500 to-pink-500" },
  "Planejamento da obra": { icon: CalendarDays, cor: "from-emerald-500 to-teal-500" },
  "Campo": { icon: Map, cor: "from-indigo-500 to-purple-500" },
  "Qualidade e materiais": { icon: FileCheck, cor: "from-cyan-600 to-blue-600" },
  "Entrega": { icon: Package, cor: "from-blue-500 to-cyan-500" },
  "Equipe": { icon: HardHat, cor: "from-amber-500 to-orange-600" },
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
        const alvo = `${normalizarBusca(i.label)} ${normalizarBusca(g.title)} ${normalizarBusca(i.busca ?? "")}`;
        return palavras.every(p => alvo.includes(p));
      }),
    }))
    .filter(g => g.items.length > 0);
}
