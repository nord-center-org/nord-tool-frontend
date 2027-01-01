import { NOMES_ARQUEIROS } from "./nomesArqueiros.ts";
import { MICRO_PISTAS, PISTAS_MICRO } from "./microCorrida.ts";
/**
 * Jogos já jogáveis e o que a preparação precisa saber de cada um: modos (com o nome do modo quando se joga
 * sozinho), cenários, rótulos dos botões A/B no controle e o padrão da preparação. A Central, o Modo Tela e o
 * controle do celular leem daqui; um jogo novo entra com uma linha a mais.
 */
import type { Dificuldade } from "./bombas.ts";
import type { RodadasCopa } from "./copa.ts";

export interface ModoJogo {
  valor: string;
  rotulo: string;
  /** Nome do modo quando se joga sozinho (sem bots); sem ele, o modo some da lista para 1 jogador. */
  rotuloSolo?: string;
  /** Explicação curta do desafio sozinho. */
  regraSolo?: string;
  /** Modo exclusivo de uma única vaga; não aparece nem inicia numa equipe. */
  somenteSolo?: boolean;
  /** Precisa de número par (times). */
  par?: boolean;
  /** Nomes dos botões no celular quando mudam conforme o modo. */
  botoes?: { a: string; b: string };
}

export interface DefJogo {
  id: string;
  modos: ModoJogo[];
  cenarios: { valor: string; rotulo: string }[];
  rotuloCenario: string;
  botoes: { a: string; b: string };
}

export const JOGAVEIS: Record<string, DefJogo> = {
  limiar: {
    id: "limiar",
    modos: [
      { valor: "expedicao", rotulo: NOMES_ARQUEIROS.expedicao, rotuloSolo: NOMES_ARQUEIROS.expedicao, regraSolo: "avance sem limite fixo e derrote um guardião a cada cinco capítulos." },
      { valor: "surto", rotulo: NOMES_ARQUEIROS.surto, rotuloSolo: NOMES_ARQUEIROS.surto, regraSolo: "sobreviva às ondas no tempo marcado." },
      { valor: "selo", rotulo: NOMES_ARQUEIROS.selo, rotuloSolo: NOMES_ARQUEIROS.selo, regraSolo: "preencha os selos com ecos das criaturas." },
      { valor: "arena", rotulo: NOMES_ARQUEIROS.arena, rotuloSolo: NOMES_ARQUEIROS.arena, regraSolo: "vença três rodadas PvE, sozinho ou em equipe; pontos por dano real." },
      { valor: "objetivos", rotulo: NOMES_ARQUEIROS.objetivos, rotuloSolo: NOMES_ARQUEIROS.objetivos, regraSolo: "cumpra quatro missões; a cada avanço muda a arena e o bioma." },
    ],
    cenarios: [{ valor: "jardim", rotulo: "Jardim das Ruínas" }, { valor: "geada", rotulo: "Estufas de Geada" }, { valor: "eclipse", rotulo: "Ruínas do Eclipse" }],
    rotuloCenario: "Bioma",
    botoes: { a: "Escolher", b: "Ação" },
  },
  bombas: {
    id: "bombas",
    modos: [
      { valor: "sobrevivencia", rotulo: "Sobrevivência", rotuloSolo: "Desafio (limpe as caixas)", regraSolo: "exploda todas as caixas antes do tempo, sem cair." },
      { valor: "times", rotulo: "Times", par: true },
      { valor: "moedas", rotulo: "Caça às Moedas", rotuloSolo: "Meta de moedas", regraSolo: "junte 10 moedas em 2 minutos." },
      { valor: "campanha", rotulo: "Campanha cooperativa", rotuloSolo: "Campanha", regraSolo: "9 fases e 3 chefes; Start entra usando uma vida extra." },
    ],
    cenarios: [{ valor: "fabrica", rotulo: "Fábrica" }, { valor: "gelo", rotulo: "Gelo" }, { valor: "vulcao", rotulo: "Vulcão" }],
    rotuloCenario: "Bioma",
    botoes: { a: "Bomba", b: "Ação" },
  },
  hexagonos: {
    id: "hexagonos",
    modos: [
      { valor: "queda", rotulo: "Queda", rotuloSolo: "Desafio (sobreviva 60 s)", regraSolo: "fique 60 segundos sem cair; o piso pisado cai." },
      { valor: "sumo", rotulo: "Sumô" },
    ],
    cenarios: [{ valor: "neon", rotulo: "Neon" }, { valor: "lava", rotulo: "Vulcão" }, { valor: "gelo", rotulo: "Gelo" }],
    rotuloCenario: "Cenário",
    botoes: { a: "Dash", b: "Pular" },
  },
  encaixe: {
    id: "encaixe",
    modos: [
      { valor: "versus", rotulo: "Versus" },
      { valor: "sprint", rotulo: "Sprint (40 linhas)", rotuloSolo: "Sprint (40 linhas)", regraSolo: "limpe 40 linhas antes de o topo encher." },
      { valor: "maratona", rotulo: "Maratona", rotuloSolo: "Maratona (50 linhas)", regraSolo: "chegue a 50 linhas; a velocidade sobe a cada 10." },
    ],
    cenarios: [{ valor: "noite", rotulo: "Noite neon" }, { valor: "arcade", rotulo: "Arcade" }, { valor: "oceano", rotulo: "Oceano" }],
    rotuloCenario: "Tema",
    botoes: { a: "Girar", b: "Guardar" },
  },
  duelo: {
    id: "duelo",
    modos: [
      { valor: "duelo", rotulo: "Duelo (todos juntos)", rotuloSolo: "Treino de reflexo", regraSolo: "5 sinais; acerte todos com média abaixo de 450 ms." },
      { valor: "torneio", rotulo: "Torneio (1 × 1)" },
    ],
    cenarios: [{ valor: "meiodia", rotulo: "Meio-dia" }, { valor: "poente", rotulo: "Pôr do sol" }, { valor: "lua", rotulo: "Lua cheia" }],
    rotuloCenario: "Cenário",
    botoes: { a: "Atirar", b: "—" },
  },
  cartas: {
    id: "cartas",
    modos: [
      { valor: "classico", rotulo: "Clássico", rotuloSolo: "Clássico contra 1 bot", regraSolo: "zere a mão antes do bot da mesa." },
      { valor: "caotico", rotulo: "Empilhamento Caótico", rotuloSolo: "Caótico contra 1 bot", regraSolo: "+2/+4 acumulam, 7 troca e 0 gira as mãos; zere antes dos bots." },
      { valor: "rapido", rotulo: "Rápido (5 cartas, 8 s)", rotuloSolo: "Rápido contra 1 bot", regraSolo: "5 cartas e 8 s por vez; zere antes dos bots." },
    ],
    cenarios: [{ valor: "feltro", rotulo: "Feltro verde" }, { valor: "neon", rotulo: "Neon" }, { valor: "madeira", rotulo: "Madeira" }],
    rotuloCenario: "Mesa",
    botoes: { a: "Jogar", b: "Comprar" },
  },
  caos: {
    id: "caos",
    modos: [
      { valor: "fuga", rotulo: "Fuga Policial", rotuloSolo: "Fuga Policial", regraSolo: "fique livre da polícia por 2 minutos." },
      { valor: "entregas", rotulo: "Entrega Expressa", rotuloSolo: "Entrega Expressa", regraSolo: "faça 6 entregas em 3 minutos." },
      { valor: "derby", rotulo: "Derby de Demolição", rotuloSolo: "Derby de Demolição", regraSolo: "destrua as 6 sucatas da arena em 2 minutos." },
      { valor: "corrida", rotulo: "Corrida de Rua", rotuloSolo: "Corrida de Rua", regraSolo: "passe pelos 8 postos antes do tempo." },
    ],
    cenarios: [{ valor: "centro", rotulo: "Centro" }, { valor: "porto", rotulo: "Porto" }, { valor: "noite", rotulo: "Cidade à noite" }],
    rotuloCenario: "Cidade",
    botoes: { a: "Nitro", b: "Freio de mão" },
  },
  chefao: {
    id: "chefao",
    modos: [
      { valor: "coop", rotulo: "Cooperativo", rotuloSolo: "Cooperativo (3 vidas)", regraSolo: "derrube o chefe com 3 vidas antes de 6 minutos." },
      { valor: "competitivo", rotulo: "Competitivo (mais pontos vence)" },
      { valor: "rush", rotulo: "Boss Rush (três chefes)", rotuloSolo: "Boss Rush (três chefes)", regraSolo: "derrube os três chefes seguidos com 3 vidas." },
    ],
    cenarios: [{ valor: "golem", rotulo: "Golem de Pedra" }, { valor: "hidra", rotulo: "Hidra do Pântano" }, { valor: "maquina", rotulo: "Máquina de Guerra" }],
    rotuloCenario: "Chefe",
    botoes: { a: "Atirar", b: "Esquiva" },
  },
  ritmo: {
    id: "ritmo",
    modos: [
      { valor: "duelo", rotulo: "Duelo (obstáculos no líder)" },
      { valor: "banda", rotulo: "Banda (todos juntos)" },
      { valor: "solo", rotulo: "Solo", rotuloSolo: "Solo", somenteSolo: true, regraSolo: "termine a música com 70% de acertos sem ser vaiado." },
    ],
    cenarios: [{ valor: "medio", rotulo: "Médio (128 BPM)" }, { valor: "lento", rotulo: "Lento (100 BPM)" }, { valor: "rapido", rotulo: "Rápido (156 BPM)" }],
    rotuloCenario: "Andamento",
    botoes: { a: "Ataque", b: "Show" },
  },
  cozinha: {
    id: "cozinha",
    modos: [
      { valor: "coop", rotulo: "Cooperativo (todos numa cozinha)" },
      { valor: "duelo", rotulo: "Duelo de Cozinhas (vermelho × azul)", par: true },
      { valor: "solo", rotulo: "Desafio Solo", rotuloSolo: "Desafio Solo", regraSolo: "faça 250 pontos em pedidos em 3 minutos.", somenteSolo: true },
    ],
    cenarios: [{ valor: "bistro", rotulo: "Bistrô" }, { valor: "food", rotulo: "Food truck" }, { valor: "navio", rotulo: "Navio" }],
    rotuloCenario: "Cozinha",
    botoes: { a: "Pegar", b: "Usar" },
  },
  fps: {
    id: "fps",
    modos: [
      { valor: "matamata", rotulo: "Mata-Mata", rotuloSolo: "Contra Bots", regraSolo: "faça 10 abates contra os bots em 3 minutos." },
      { valor: "bandeira", rotulo: "Captura de Bandeira (vermelho × azul)", par: true },
      { valor: "colina", rotulo: "Rei da Colina" },
      { valor: "bots", rotulo: "Contra Bots (todos juntos)" },
    ],
    cenarios: [{ valor: "templo", rotulo: "Templo" }, { valor: "fabrica", rotulo: "Fábrica" }, { valor: "gelo", rotulo: "Gelo" }],
    rotuloCenario: "Mapa",
    botoes: { a: "Atirar", b: "Pular" },
  },
  tanques: {
    id: "tanques",
    modos: [
      { valor: "matamata", rotulo: "Mata-Mata", rotuloSolo: "Tiro ao alvo", regraSolo: "destrua os 10 alvos em 90 segundos." },
      { valor: "times", rotulo: "Times (vermelho × azul)", par: true },
    ],
    cenarios: [{ valor: "deserto", rotulo: "Deserto" }, { valor: "neve", rotulo: "Neve" }, { valor: "fabrica", rotulo: "Fábrica" }],
    rotuloCenario: "Arena",
    botoes: { a: "Atirar", b: "Mina" },
  },
  kart: {
    id: "kart",
    modos: [
      { valor: "gp", rotulo: "Grande Prêmio (3 voltas)", rotuloSolo: "Contra o relógio", regraSolo: "complete 3 voltas antes do tempo da pista." },
      { valor: "baloes", rotulo: "Arena de Balões", rotuloSolo: "Arena de Balões", regraSolo: "estoure os 10 balões-alvo em 90 segundos." },
    ],
    cenarios: [{ valor: "aleatoria", rotulo: "Aleatória" }, { valor: "verde", rotulo: "Circuito do Lago" }, { valor: "deserto", rotulo: "Cânion do Deserto" }, { valor: "neon", rotulo: "Cidade Neon" }, { valor: "praia", rotulo: "Praia Tropical" }, { valor: "neve", rotulo: "Pico Nevado" }, { valor: "vulcao", rotulo: "Vulcão" }, { valor: "doces", rotulo: "Vale dos Doces" }, { valor: "espaco", rotulo: "Anel Orbital" }],
    rotuloCenario: "Pista",
    botoes: { a: "Drift", b: "Item" },
  },
  mineracao: {
    id: "mineracao",
    modos: [
      { valor: "corrida", rotulo: "Corrida (4 minutos)", rotuloSolo: "Corrida (meta 600)", regraSolo: "entregue 600 pontos em minério em 4 minutos." },
      { valor: "sobrevivencia", rotulo: "Sobrevivência (lava subindo)", rotuloSolo: "Sobrevivência (meta 400)", regraSolo: "entregue 400 pontos antes de a lava tomar a mina." },
    ],
    cenarios: [{ valor: "classica", rotulo: "Mina clássica" }, { valor: "cristal", rotulo: "Caverna de cristal" }, { valor: "deserto", rotulo: "Deserto" }],
    rotuloCenario: "Mina",
    botoes: { a: "Picareta", b: "Dinamite" },
  },
  pescaria: {
    id: "pescaria",
    modos: [
      { valor: "pescaria", rotulo: "Pescaria (linha e tensão)", rotuloSolo: "Pescaria (meta 500)", regraSolo: "faça 500 pontos pescando em 3 minutos.", botoes: { a: "Puxar", b: "Soltar" } },
      { valor: "mergulho", rotulo: "Mergulho (oxigênio e tesouros)", rotuloSolo: "Mergulho (meta 400)", regraSolo: "entregue 400 pontos em tesouros e peixes em 3 minutos.", botoes: { a: "Arpão", b: "Impulso" } },
    ],
    cenarios: [{ valor: "tropical", rotulo: "Mar tropical" }, { valor: "entardecer", rotulo: "Entardecer" }, { valor: "abissal", rotulo: "Fossa abissal" }],
    rotuloCenario: "Mar",
    botoes: { a: "Puxar", b: "Soltar" },
  },
  defesa: {
    id: "defesa",
    modos: [
      { valor: "cooperativo", rotulo: "Cooperativo (10 ondas)", rotuloSolo: "Cooperativo (8 ondas)", regraSolo: "aguente 8 ondas; a última traz o chefão." },
      { valor: "infinito", rotulo: "Infinito", rotuloSolo: "Infinito", regraSolo: "aguente o máximo de ondas; chefão a cada 5." },
    ],
    cenarios: [{ valor: "campo", rotulo: "Campo" }, { valor: "vulcao", rotulo: "Vulcão" }, { valor: "gelo", rotulo: "Geleira" }],
    rotuloCenario: "Mapa",
    botoes: { a: "Atirar", b: "Construir" },
  },
  torres: {
    id: "torres",
    modos: [{ valor: "batalha", rotulo: "Batalha de torres", rotuloSolo: "Tiro ao alvo", regraSolo: "derrube 5 alvos em 12 tiros." }],
    cenarios: [{ valor: "campo", rotulo: "Campo" }, { valor: "deserto", rotulo: "Deserto" }, { valor: "neve", rotulo: "Neve" }],
    rotuloCenario: "Paisagem",
    botoes: { a: "Atirar", b: "Bomba" },
  },
  espacial: {
    id: "espacial",
    modos: [
      { valor: "corrida", rotulo: "Corrida (2 voltas)", rotuloSolo: "Contra o relógio", regraSolo: "complete 2 voltas pelos anéis em 75 segundos." },
      { valor: "asteroides", rotulo: "Asteroides", rotuloSolo: "Asteroides", regraSolo: "faça 1500 pontos quebrando asteroides em 90 s." },
      { valor: "coleta", rotulo: "Coleta de cristais", rotuloSolo: "Coleta de cristais", regraSolo: "junte 25 cristais em 90 s." },
    ],
    cenarios: [{ valor: "nebulosa", rotulo: "Nebulosa" }, { valor: "aneis", rotulo: "Cinturão" }, { valor: "binario", rotulo: "Sistema binário" }],
    rotuloCenario: "Setor",
    botoes: { a: "Acelerar", b: "Laser" },
  },
  coroa: {
    id: "coroa",
    modos: [
      { valor: "coroa", rotulo: "Coroa", rotuloSolo: "Caça às moedas", regraSolo: "pegue 20 moedas em 60 segundos." },
      { valor: "pegapega", rotulo: "Pega-Pega (bomba)" },
    ],
    cenarios: [{ valor: "castelo", rotulo: "Castelo" }, { valor: "floresta", rotulo: "Floresta" }, { valor: "nuvens", rotulo: "Nuvens" }],
    rotuloCenario: "Arena",
    botoes: { a: "Pular", b: "Investida" },
  },
  masmorra: {
    id: "masmorra",
    modos: [
      { valor: "fuga", rotulo: "Fuga", rotuloSolo: "Fuga", regraSolo: "ache a chave e derrote o guardião sem virar fantasma." },
      { valor: "diario", rotulo: "Desafio Diário", rotuloSolo: "Desafio Diário", regraSolo: "a mesma masmorra para todo mundo hoje." },
    ],
    cenarios: [{ valor: "pedra", rotulo: "Pedra" }, { valor: "gelo", rotulo: "Gelo" }, { valor: "lava", rotulo: "Fornalha" }],
    rotuloCenario: "Masmorra",
    botoes: { a: "Espada", b: "Esquiva" },
  },
  horda: {
    id: "horda",
    modos: [
      { valor: "ondas", rotulo: "Ondas (até a 10ª)", rotuloSolo: "Ondas (até a 5ª)", regraSolo: "sobreviva a 5 ondas de zumbis." },
      { valor: "resgate", rotulo: "Resgate", rotuloSolo: "Resgate", regraSolo: "leve os 3 sobreviventes ao centro da casa." },
      { valor: "infinito", rotulo: "Infinito", rotuloSolo: "Infinito", regraSolo: "aguente o máximo de ondas, com um colosso a cada cinco." },
      { valor: "chefe", rotulo: "Chefão", rotuloSolo: "Chefão", regraSolo: "aguente 3 ondas e derrube o chefão." },
    ],
    cenarios: [{ valor: "bairro", rotulo: "Bairro à noite" }, { valor: "fazenda", rotulo: "Fazenda" }, { valor: "hospital", rotulo: "Hospital" }],
    rotuloCenario: "Lugar",
    botoes: { a: "Atirar", b: "Usar" },
  },
  naval: {
    id: "naval",
    modos: [
      { valor: "classico", rotulo: "Clássico (um tiro por vez)", rotuloSolo: "Caçada (afunde a frota)", regraSolo: "afunde os 5 navios escondidos em até 60 tiros." },
      { valor: "salva", rotulo: "Salva (um tiro por navio)" },
      { valor: "especiais", rotulo: "Especiais (sonar e cruz)" },
    ],
    cenarios: [{ valor: "oceano", rotulo: "Mar aberto" }, { valor: "noite", rotulo: "Noite de radar" }, { valor: "artico", rotulo: "Ártico" }],
    rotuloCenario: "Mar",
    botoes: { a: "Atirar", b: "Trocar" },
  },

  truco: {
    id: "truco",
    modos: [
      { valor: "paulista", rotulo: "Truco Paulista", rotuloSolo: "Paulista contra bots", regraSolo: "jogue com uma dupla de bots contra outra dupla." },
      { valor: "mineiro", rotulo: "Truco Mineiro", rotuloSolo: "Mineiro contra bots", regraSolo: "manilhas fixas e base de dois tentos; jogue com bots." },
      { valor: "rapido", rotulo: "Rápido (6 tentos)", rotuloSolo: "Rápido contra bots", regraSolo: "partida curta em Paulista até seis tentos." },
    ],
    cenarios: [{ valor: "feltro", rotulo: "Feltro verde" }, { valor: "noite", rotulo: "Mesa noturna" }],
    rotuloCenario: "Mesa", botoes: { a: "Jogar / aceitar", b: "Pedir / responder" },
  },
  domino: {
    id: "domino",
    modos: [
      { valor: "individual", rotulo: "Individual", rotuloSolo: "Individual contra bots", regraSolo: "jogue contra adversários controlados pelo jogo." },
      { valor: "duplas", rotulo: "Duplas", rotuloSolo: "Duplas com bots", regraSolo: "forme dupla com um bot contra outra dupla.", par: true },
      { valor: "rapido", rotulo: "Corrida até 50", rotuloSolo: "Corrida contra bots", regraSolo: "alcance 50 pontos antes dos bots." },
    ],
    cenarios: [{ valor: "feltro", rotulo: "Feltro verde" }, { valor: "madeira", rotulo: "Madeira" }],
    rotuloCenario: "Mesa", botoes: { a: "Encaixar", b: "Comprar / passar" },
  },

  batata: {
    id: "batata",
    modos: [
      { valor: "pegapega", rotulo: "Pega-Pega", rotuloSolo: "Sobrevivência contra bots", regraSolo: "sobreviva e passe a bomba antes que o pavio acabe." },
      { valor: "copa", rotulo: "Copa (90 segundos)", rotuloSolo: "Copa contra bots", regraSolo: "sobreviva e pontue no limite de 90 segundos." },
    ],
    cenarios: [{ valor: "arena", rotulo: "Arena Neon" }],
    rotuloCenario: "Arena", botoes: { a: "Dash", b: "—" },
  },
  arkanoid: {
    id: "arkanoid",
    modos: [
      { valor: "duelo", rotulo: "Duelo", rotuloSolo: "Desafio solo", regraSolo: "limpe a formação ou alcance a maior pontuação." },
      { valor: "muralha", rotulo: "Muralha Coop", rotuloSolo: "Muralha solo", regraSolo: "destrua a formação antes de perder as três esferas." },
      { valor: "copa", rotulo: "Copa (120 segundos)", rotuloSolo: "Copa solo", regraSolo: "faça a maior pontuação em 120 segundos." },
    ],
    cenarios: [{ valor: "neon", rotulo: "Neon" }],
    rotuloCenario: "Arena", botoes: { a: "Lançar", b: "—" },
  },
  micro: {
    id: "micro",
    modos: [
      { valor: "voltas", rotulo: "Corrida de 3 voltas", rotuloSolo: "Corrida de 3 voltas", regraSolo: "complete três voltas antes do tempo." },
      { valor: "copa", rotulo: "Copa (90 segundos)", rotuloSolo: "Copa (90 segundos)", regraSolo: "percorra o maior número de voltas e setores em 90 segundos." },
    ],
    cenarios: MICRO_PISTAS.map(valor => ({ valor, rotulo: PISTAS_MICRO[valor].nome })),
    rotuloCenario: "Pista", botoes: { a: "Turbo", b: "Freio" },
  },
  parkour: {
    id: "parkour",
    modos: [
      { valor: "corrida", rotulo: "Corrida", rotuloSolo: "Contra bots", regraSolo: "chegue ao final antes dos rivais e do tempo." },
      { valor: "copa", rotulo: "Copa (120 segundos)", rotuloSolo: "Contra bots", regraSolo: "complete o percurso no menor tempo em até 120 segundos." },
      { valor: "coop", rotulo: "Coop", rotuloSolo: "Percurso Solo", regraSolo: "atravesse todos os obstáculos antes do tempo." },
    ],
    cenarios: [{ valor: "templo", rotulo: "Templo Suspenso" }, { valor: "canyon", rotulo: "Cânion dos Ventos" }, { valor: "fabrica", rotulo: "Fábrica Vertical" }],
    rotuloCenario: "Percurso", botoes: { a: "Pulo", b: "Dash" },
  },
  futebol: {
    id: "futebol",
    modos: [
      { valor: "partida", rotulo: "Partida", rotuloSolo: "Contra bots", regraSolo: "jogue com seu time contra adversários controlados pelo jogo." },
      { valor: "copa", rotulo: "Copa (120 segundos)", rotuloSolo: "Copa contra bots", regraSolo: "marque mais gols em 120 segundos; empate vai ao gol de ouro." },
      { valor: "coop", rotulo: "Time Coop", rotuloSolo: "Time com bots", regraSolo: "controle seu time contra uma seleção de bots." },
    ],
    cenarios: [{ valor: "gramado", rotulo: "Gramado Clássico" }, { valor: "society", rotulo: "Society com Tabelas" }, { valor: "praia", rotulo: "Arena de Praia" }],
    rotuloCenario: "Campo", botoes: { a: "Chute / Passe", b: "Carrinho" },
  },
  fighter: {
    id: "fighter",
    modos: [
      { valor: "versus", rotulo: "Versus", rotuloSolo: "Contra bots", regraSolo: "sobreviva aos lutadores controlados pelo jogo." },
      { valor: "copa", rotulo: "Copa (99 segundos)", rotuloSolo: "Copa contra bots", regraSolo: "some nocautes e pontos antes do limite de 99 segundos." },
    ],
    cenarios: [{ valor: "vulcao", rotulo: "Caldeira Vulcânica" }, { valor: "glaciar", rotulo: "Glaciar Suspenso" }, { valor: "industria", rotulo: "Forja Industrial" }],
    rotuloCenario: "Arena", botoes: { a: "Ataque", b: "Especial / Forma" },
  },
  run:{id:"run",modos:[{valor:"copa",rotulo:"Copa aérea (120 s)",rotuloSolo:"Copa solo",regraSolo:"some pontos e mantenha sua nave no ar."},{valor:"campanha",rotulo:"Campanha aérea (240 s)",rotuloSolo:"Campanha",regraSolo:"atravesse três setores e enfrente as naves-chefe."}],cenarios:[{valor:"costa",rotulo:"Mar de Nuvens"},{valor:"ferrovia",rotulo:"Cânion de Cobre"},{valor:"fortaleza",rotulo:"Fortaleza Celeste"}],rotuloCenario:"Setor de decolagem",botoes:{a:"Disparar",b:"Pulso"}},
  reliquia:{id:"reliquia",modos:[{valor:"versus",rotulo:"Versus",rotuloSolo:"Duelo contra bots",regraSolo:"dispute os artefatos com rivais controlados pelo jogo."},{valor:"copa",rotulo:"Copa (120 s)",rotuloSolo:"Copa contra bots",regraSolo:"alcance três relíquias ou termine à frente no tempo."},{valor:"coop",rotulo:"Campanha Coop"}],cenarios:[{valor:"templo",rotulo:"Templos Suspensos"},{valor:"canyon",rotulo:"Cânion de Ventos"},{valor:"ponte",rotulo:"Pontes Móveis"}],rotuloCenario:"Arena",botoes:{a:"Ataque combo",b:"Esquiva / Artefato"}},
  tycoon:{id:"tycoon",modos:[{valor:"tabuleiro",rotulo:"Tabuleiro",rotuloSolo:"Tabuleiro contra bots",regraSolo:"construa patrimônio antes que os rivais dominem o mapa."},{valor:"speed",rotulo:"Speed Tycoon (180 s)",rotuloSolo:"Speed Tycoon contra bots",regraSolo:"some o maior patrimônio líquido em três minutos."},{valor:"alianca",rotulo:"Aliança Coop",par:true}],cenarios:[{valor:"cidade",rotulo:"Centro da Cidade"}],rotuloCenario:"Tabuleiro",botoes:{a:"Rolar / encerrar",b:"Comprar / construir"}},

};

export const ehJogavel = (id: string) => id in JOGAVEIS;

/** Partida única ou Copa de 3, 5 ou 7 partidas. */
export type Formato = "unica" | RodadasCopa;

/** Preparação de uma partida; {@code bots} de 0 a 7 (sozinho, sem bots, também vale). */
export interface ConfigJogo { naveRun?: import("./runGun.ts").NaveTipoRun; modo: string; cenario: string; bots: number; dificuldade: Dificuldade; vitorias: number; formato: Formato }

export function configPadrao(id: string): ConfigJogo {
  const d = JOGAVEIS[id] ?? JOGAVEIS.bombas;
  return { modo: d.modos[0].valor, cenario: d.cenarios[0].valor, bots: 0, dificuldade: "medio", vitorias: 2, formato: "unica" };
}

/** O modo que vale de verdade para a quantidade de jogadores (sozinho e times ímpar caem no primeiro modo). */
export function modoEfetivo(id: string, modo: string, total: number): string {
  const d = JOGAVEIS[id];
  if (!d) return modo;
  const m = d.modos.find(x => x.valor === modo) ?? d.modos[0];
  if (total === 1 && !m.rotuloSolo) return d.modos.find(x => x.rotuloSolo)?.valor ?? d.modos[0].valor;
  if (total !== 1 && m.somenteSolo) return d.modos.find(x => !x.somenteSolo)?.valor ?? d.modos[0].valor;
  if (m.par && total % 2 === 1) return d.modos[0].valor;
  return m.valor;
}

export function rotuloDoModo(id: string, modo: string, total: number): string {
  const m = JOGAVEIS[id]?.modos.find(x => x.valor === modo);
  if (!m) return modo;
  // Preferências e salas antigas de cozinha usavam coop para o modo solo.
  if((id==="cozinha"||id==="ritmo")&&modoEfetivo(id,modo,total)!==modo)return rotuloDoModo(id,modoEfetivo(id,modo,total),total);
  return total === 1 && m.rotuloSolo ? m.rotuloSolo.replace(/ \(.*\)$/, "") : m.rotulo;
}

// Apenas jogos com modalidade competitiva que termina; campanha e importados
// não participam. Cada rodada da Copa precisa de uma única vitória.
export const MODOS_COPA_RAPIDA: Readonly<Partial<Record<string, string>>> = {
  bombas: "sobrevivencia", hexagonos: "queda", encaixe: "versus", cartas: "rapido",
  coroa: "coroa", truco: "rapido", domino: "rapido", batata: "copa", arkanoid: "copa",
  micro: "copa", parkour: "copa", futebol: "copa", fighter: "copa", kart: "gp",
  ritmo: "duelo", espacial: "corrida", tanques: "matamata", caos: "corrida",
};