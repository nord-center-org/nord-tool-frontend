/** FUNC-22: categorias e opções das Configurações, para o menu lateral e a busca no topo. */
export type CategoriaConfig = "conta" | "obra" | "aparencia" | "canteiro" | "notificacoes" | "integracoes" | "administracao" | "sobre";

export interface OpcaoConfig {
  id: string;
  titulo: string;
  categoria: CategoriaConfig;
  palavras: string;
  soAdmin?: boolean;
  /** Só existe dentro do app Android (o card do app não aparece no navegador). */
  soApp?: boolean;
  /** Só dentro do NordTool para Windows (exe). */
  soExe?: boolean;
}

export const CATEGORIAS_CONFIG: { id: CategoriaConfig; titulo: string; soAdmin?: boolean }[] = [
  { id: "conta", titulo: "Conta e perfil" },
  { id: "obra", titulo: "Obra e empreendimentos" },
  { id: "aparencia", titulo: "Aparência" },
  { id: "canteiro", titulo: "Animações do canteiro" },
  { id: "notificacoes", titulo: "Notificações" },
  { id: "integracoes", titulo: "Integrações", soAdmin: true },
  { id: "administracao", titulo: "Administração", soAdmin: true },
  { id: "sobre", titulo: "Sobre e aplicativo" },
];

export const OPCOES_CONFIG: OpcaoConfig[] = [
  { id: "conta", titulo: "Minha conta", categoria: "conta", palavras: "perfil dados nome avatar email e-mail senha sair logout foto" },
  { id: "sessao-ativa", titulo: "Manter esta sessão ativa", categoria: "conta", palavras: "login inatividade nunca cair desconectar navegador segurança", soAdmin: true },
  { id: "controle-chaves", titulo: "Controle de Chaves", categoria: "obra", palavras: "obra condominio chaves dashboard retiradas historico nord energy" },
  { id: "cadastros", titulo: "Cadastros", categoria: "obra", palavras: "empresas cargos permissoes ferramentas cadastro" },
  { id: "filtros", titulo: "Pré-carregamento de filtros", categoria: "obra", palavras: "filtros agenda entregas banco de dados condominio horario padrao" },
  { id: "horarios", titulo: "Grade de horários", categoria: "obra", palavras: "horarios agenda grade entregas" },
  { id: "unidades", titulo: "Mapeamento de unidades", categoria: "obra", palavras: "apartamentos unidades mapeamento lista" },
  { id: "aparencia", titulo: "Aparência", categoria: "aparencia", palavras: "tema escuro claro cores fonte modo noturno avatar avatares 2d 3d visualização" },
  { id: "canteiro", titulo: "Animações do canteiro", categoria: "canteiro", palavras: "cenas galeria prévia vídeo fases construção obras fundação estrutura acabamento entrega manhã tarde noite passagens datas evento natal páscoa tela cheia" },
  { id: "notificacoes", titulo: "Notificações", categoria: "notificacoes", palavras: "avisos alertas push som celular" },
  { id: "pix", titulo: "Pix de contribuição", categoria: "integracoes", palavras: "pix doacao doar contribuir contribuicao qr code chave banco pagamento", soAdmin: true },
  { id: "administracao", titulo: "Obras, equipe e acessos", categoria: "administracao", palavras: "administracao obras fases equipe cargos acessos permissoes usuarios", soAdmin: true },
  { id: "app-android", titulo: "App Android", categoria: "sobre", palavras: "aplicativo apk android celular baixar atualizar versao sobre", soApp: true },
  { id: "exe-windows", titulo: "NordTool para Windows", categoria: "sobre", palavras: "exe windows computador pc bandeja iniciar com o windows atalho teclado global permissoes registro desfazer historico motores", soExe: true },
  { id: "uso-sem-internet", titulo: "Uso sem internet", categoria: "sobre", palavras: "offline sem internet conexao abrir cache guardado limpar service worker" },
  { id: "creditos", titulo: "Créditos e licenças", categoria: "sobre", palavras: "creditos licencas bibliotecas codigo aberto open source dependencias terceiros sobre" },
];

export const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function opcoesVisiveis(ehAdmin: boolean, noApp = false, noExe = false): OpcaoConfig[] {
  return OPCOES_CONFIG.filter(o => (ehAdmin || !o.soAdmin) && (noApp || !o.soApp) && (noExe || !o.soExe));
}

/** Só as categorias com alguma opção para esta pessoa e este aparelho. */
export function categoriasVisiveis(ehAdmin: boolean, noApp = false, noExe = false) {
  const usadas = new Set(opcoesVisiveis(ehAdmin, noApp, noExe).map(o => o.categoria));
  return CATEGORIAS_CONFIG.filter(c => usadas.has(c.id));
}

/** Todas as palavras do termo têm de aparecer no título, nas palavras-chave ou no nome da categoria. Título primeiro. */
export function buscarOpcoes(termo: string, ehAdmin: boolean, noApp = false, noExe = false): OpcaoConfig[] {
  const partes = semAcento(termo).split(/\s+/).filter(Boolean);
  if (!partes.length) return [];
  const nomeCategoria = (c: CategoriaConfig) => CATEGORIAS_CONFIG.find(x => x.id === c)?.titulo ?? "";
  return opcoesVisiveis(ehAdmin, noApp, noExe)
    .map(o => {
      const titulo = semAcento(o.titulo);
      const tudo = `${titulo} ${semAcento(o.palavras)} ${semAcento(nomeCategoria(o.categoria))}`;
      if (!partes.every(p => tudo.includes(p))) return null;
      return { o, peso: partes.every(p => titulo.includes(p)) ? 0 : 1 };
    })
    .filter((x): x is { o: OpcaoConfig; peso: number } => !!x)
    .sort((a, b) => a.peso - b.peso)
    .map(x => x.o);
}
