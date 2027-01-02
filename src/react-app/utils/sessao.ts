/**
 * Regras puras da sessão no navegador: níveis de permissão, módulo de cada rota, momento da renovação e
 * destino seguro após o login. A autorização de verdade é do backend; aqui só decidimos o que mostrar.
 */

export type Acao = "NENHUM" | "LEITURA" | "ESCRITA" | "ADMIN";

export type Modulo =
  | "VISTORIA"
  | "TERMO_REPROVA"
  | "CRONOGRAMA"
  | "CRONOGRAMA_EXCLUIR"
  | "CRONOGRAMA_COMPARTILHAR"
  | "CRONOGRAMA_ROTINA"
  | "CRONOGRAMA_RELATORIO_IA"
  | "CONTROLE_CHAVES"
  | "CAIXINHA"
  | "FINANCEIRO"
  | "CASAMENTO"
  | "MEDICOES"
  | "RELATORIO_FOTOGRAFICO"
  | "MAPEAMENTOS"
  | "ESCADINHA"
  | "LUGIA"
  | "SAC"
  | "PLACAS"
  | "BLOCO_NOTAS"
  | "CUBICAGEM"
  | "TREINOS"
  | "ACADEMICO"
  | "REPERTORIO"
  | "TREINAMENTOS"
  | "PROJETOS"
  | "FVS"
  | "MAPAS_MENTAIS"
  | "FLUXO_ATIVIDADES"
  | "CENTRAL_EQUIPE"
  | "DIARIO_OBRA"
  | "TELAS_EM_CONSTRUCAO"
  | "SESSAO_CONTINUA"
  | "GAMES"
  | "GAMES_EMULACAO"
  | "MARKETING"
  | "CADASTROS"
  | "ADMINISTRACAO";

export interface Permissao {
  cdModulo: string;
  cdAcao: string;
}

export interface UsuarioSessao {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  permissoes: Permissao[];
}

/** Corpo de /auth/login, /auth/refresh e /auth/alterar-senha. */
export interface Sessao {
  token: string;
  /** Expiração do token (ISO-8601). */
  expiraEm: string;
  /** Duração do token em minutos; também é o tempo de inatividade tolerado. */
  inatividadeMinutos: number;
  /** Fim absoluto da sessão (ISO-8601): depois disso só com novo login. */
  sessaoExpiraEm: string;
  /** Confirmado pelo backend para esta aba de uma conta administrativa. */
  semInatividade?: boolean;
  usuario: UsuarioSessao;
}

const NIVEL: Record<Acao, number> = { NENHUM: 0, LEITURA: 1, ESCRITA: 2, ADMIN: 3 };

function nivel(acao: string | undefined): number {
  return acao && acao in NIVEL ? NIVEL[acao as Acao] : 0;
}

/** O backend já devolve as permissões efetivas por módulo (sem curinga). */
export function podeAcessar(permissoes: Permissao[] | undefined, modulo: Modulo, acao: Acao = "LEITURA"): boolean {
  const lista = permissoes ?? [];
  const linha = lista.find(p => p.cdModulo === modulo);
  // Emulação só segue a permissão efetiva; a ausência também pode representar bloqueio explícito.
  if (modulo === "GAMES_EMULACAO") {
    return nivel(lista.find(p => p.cdModulo === "GAMES")?.cdAcao) >= NIVEL.LEITURA && nivel(linha?.cdAcao) >= NIVEL[acao];
  }
  // Token de antes dos subacessos (nenhum subacesso do módulo na lista): herda o módulo pai.
  const pai = PAI_DO_SUBACESSO[modulo];
  if (!linha && pai && !lista.some(p => PAI_DO_SUBACESSO[p.cdModulo as Modulo] === pai)) {
    return nivel(lista.find(p => p.cdModulo === pai)?.cdAcao) >= NIVEL[acao];
  }
  return nivel(linha?.cdAcao) >= NIVEL[acao];
}

/** Subacessos e o módulo de que fazem parte. */
const PAI_DO_SUBACESSO: Partial<Record<Modulo, Modulo>> = {
  CRONOGRAMA_EXCLUIR: "CRONOGRAMA",
  CRONOGRAMA_COMPARTILHAR: "CRONOGRAMA",
  CRONOGRAMA_ROTINA: "CRONOGRAMA",
  CRONOGRAMA_RELATORIO_IA: "CRONOGRAMA",
};

/** Módulo exigido por cada área do menu; rotas sem módulo só exigem login. */
const MODULO_POR_ROTA: Array<[string, Modulo]> = [
  ["/entrega", "VISTORIA"],
  ["/entregas", "VISTORIA"],
  ["/apartamentos", "VISTORIA"],
  ["/dashboard", "VISTORIA"],
  ["/organizacional/controle-chaves", "CONTROLE_CHAVES"],
  ["/organizacional/cronograma", "CRONOGRAMA"],
  ["/organizacional/medicoes", "MEDICOES"],
  ["/organizacional/escadinha", "ESCADINHA"],
  ["/mapeamentos/relatorio-fotografico", "RELATORIO_FOTOGRAFICO"],
  ["/mapeamentos/conferencias", "MAPEAMENTOS"],
  ["/mapeamentos/placas", "PLACAS"],
  ["/gestao/financeiro", "FINANCEIRO"],
  ["/gestao/casamento", "CASAMENTO"],
  ["/gestao/caixinha", "CAIXINHA"],
  ["/lugia", "LUGIA"],
  ["/central-equipe", "CENTRAL_EQUIPE"],
  ["/mapeamentos/bloco-notas", "BLOCO_NOTAS"],
  ["/mapeamentos/cubicagem", "CUBICAGEM"],
  ["/mapeamentos/lote-ceramica", "MAPEAMENTOS"],
  ["/gestao/treinos", "TREINOS"],
  ["/gestao/academico", "ACADEMICO"],
  ["/gestao/repertorio", "REPERTORIO"],
  ["/gestao/games", "GAMES"],
  ["/gestao/marketing", "MARKETING"],
  ["/treinamentos", "TREINAMENTOS"],
  ["/organizacional/projetos", "PROJETOS"],
  ["/organizacional/fvs", "FVS"],
  ["/organizacional/fluxograma", "FLUXO_ATIVIDADES"],
  ["/ferramentas/mapas-mentais", "MAPAS_MENTAIS"],
  ["/ferramentas/editor-pdf", "BLOCO_NOTAS"],
  ["/ferramentas/editor-imagem", "BLOCO_NOTAS"],
  // Acessos v4: os editores de vídeo e áudio trabalham com arquivos do próprio aparelho, como os outros editores;
  // o Estúdio (REPERTORIO) é compartilhado entre todos e não entra no acesso básico.
  ["/ferramentas/editor-video", "BLOCO_NOTAS"],
  ["/ferramentas/editor-audio", "BLOCO_NOTAS"],
  ["/ferramentas/design", "BLOCO_NOTAS"],
  // Explorador de arquivos (SPEC-40 E019): mexe só nas pastas do próprio computador, no Exe, como os editores.
  ["/ferramentas/explorador", "BLOCO_NOTAS"],
  // Analisador de disco (SPEC-40 E024): só lê as pastas do próprio computador, no Exe.
  ["/ferramentas/analisador-disco", "BLOCO_NOTAS"],
  // Painel de hardware (SPEC-40 E051): só lê as peças do próprio computador, no Exe.
  ["/ferramentas/hardware", "BLOCO_NOTAS"],
  // Saúde do PC (SPEC-40 E034): só olha o próprio computador, no Exe.
  ["/ferramentas/saude-pc", "BLOCO_NOTAS"],
  // Analisador de Wi-Fi (SPEC-40 E091): só olha as redes ao redor, no Exe.
  ["/ferramentas/wifi", "BLOCO_NOTAS"],
  ["/ferramentas/fixar-topo", "BLOCO_NOTAS"],
  ["/ferramentas/teste-rede", "BLOCO_NOTAS"],
  ["/ferramentas/visualizador-office", "BLOCO_NOTAS"],
  ["/ferramentas/visualizador-dxf", "BLOCO_NOTAS"],
  ["/ferramentas/visualizador-ifc", "BLOCO_NOTAS"],
  ["/ferramentas/player-estudo", "BLOCO_NOTAS"],
  ["/ferramentas/player-midia", "BLOCO_NOTAS"],
  ["/ferramentas/captura-anotada", "BLOCO_NOTAS"],
  ["/ferramentas/gravacao-tela", "BLOCO_NOTAS"],
  ["/ferramentas/caixa-pdf", "BLOCO_NOTAS"],
  ["/ferramentas/colar-limpo", "BLOCO_NOTAS"],
  ["/ferramentas/editor-codigo", "BLOCO_NOTAS"],
  ["/ferramentas/csv-sql", "BLOCO_NOTAS"],
  ["/ferramentas/perifericos", "BLOCO_NOTAS"],
  ["/ferramentas/processos", "BLOCO_NOTAS"],
  ["/ferramentas/monitores", "BLOCO_NOTAS"],
  ["/ferramentas/integracoes", "BLOCO_NOTAS"],
  ["/ferramentas/perfis", "BLOCO_NOTAS"],
  ["/ferramentas/clipboard", "BLOCO_NOTAS"],
  ["/ferramentas/widgets", "BLOCO_NOTAS"],
  ["/ferramentas/projetos", "BLOCO_NOTAS"],
  ["/ferramentas/so-nordtool", "BLOCO_NOTAS"],
  ["/ferramentas/velocidade-disco", "BLOCO_NOTAS"],
  ["/ferramentas/auto-click", "BLOCO_NOTAS"],
  ["/ferramentas/limpeza", "BLOCO_NOTAS"],
  ["/ferramentas/desinstalador", "BLOCO_NOTAS"],
  ["/ferramentas/inicializacao", "BLOCO_NOTAS"],
  ["/ferramentas/ajustes-windows", "BLOCO_NOTAS"],
  ["/ferramentas/zonas-janela", "BLOCO_NOTAS"],
  ["/ferramentas/energia", "BLOCO_NOTAS"],
  ["/ferramentas/atalhos-acoes", "BLOCO_NOTAS"],
  ["/ferramentas/macros", "BLOCO_NOTAS"],
  ["/ferramentas/remapear-teclado", "BLOCO_NOTAS"],
  ["/ferramentas/botoes-mouse", "BLOCO_NOTAS"],
  ["/ferramentas/dock", "BLOCO_NOTAS"],
  ["/ferramentas/catalogo-iso", "BLOCO_NOTAS"],
  // Telas ainda em construção: só aparecem para quem tem o acesso.
  ["/mapeamentos/pendencias", "MAPEAMENTOS"],
  ["/organizacional/rte", "TELAS_EM_CONSTRUCAO"],
  ["/organizacional/diario-obras", "DIARIO_OBRA"],
];

export function moduloDaRota(caminho: string): Modulo | null {
  const achado = MODULO_POR_ROTA.find(([prefixo]) => caminho === prefixo || caminho.startsWith(prefixo + "/"));
  return achado ? achado[1] : null;
}

export function podeAbrirRota(permissoes: Permissao[] | undefined, caminho: string): boolean {
  const modulo = moduloDaRota(caminho);
  return modulo === null || podeAcessar(permissoes, modulo);
}

/** Renova 2 minutos antes de expirar (nunca antes de 5 s nem depois do fim da sessão). */
export function msAteRenovar(sessao: Pick<Sessao, "expiraEm" | "sessaoExpiraEm">, agora: number): number | null {
  const expira = Date.parse(sessao.expiraEm);
  const fim = Date.parse(sessao.sessaoExpiraEm);
  if (!Number.isFinite(expira) || !Number.isFinite(fim) || expira <= agora) return null;
  if (expira >= fim) return null; // o token já vai até o fim da sessão: não há o que renovar
  return Math.max(5_000, expira - agora - 120_000);
}

export function sessaoValida(sessao: Sessao | null, agora: number): sessao is Sessao {
  if (!sessao || !sessao.token) return false;
  const expira = Date.parse(sessao.expiraEm);
  return Number.isFinite(expira) && expira > agora;
}

/** Só caminhos internos: evita redirecionar para outro site depois do login. */
export function destinoSeguro(voltar: string | null | undefined): string {
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//") || voltar.startsWith("/\\") || voltar.startsWith("/login")) {
    return "/";
  }
  return voltar;
}

export const CHAVE_SESSAO = "@NordTool:sessao";

interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

export function lerSessao(armazenamento: Armazenamento | undefined): Sessao | null {
  try {
    const texto = armazenamento?.getItem(CHAVE_SESSAO);
    if (!texto) return null;
    const sessao = JSON.parse(texto) as Sessao;
    return sessao && typeof sessao.token === "string" ? sessao : null;
  } catch {
    return null;
  }
}

export function gravarSessao(armazenamento: Armazenamento | undefined, sessao: Sessao | null): void {
  try {
    if (sessao) armazenamento?.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    else armazenamento?.removeItem(CHAVE_SESSAO);
  } catch {
    // Armazenamento indisponível (modo privado): a sessão vale só enquanto a página estiver aberta.
  }
}
