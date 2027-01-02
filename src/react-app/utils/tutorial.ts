/**
 * Tutorial em balõezinhos: o tour geral (página inicial) e o passo a passo de cada tela.
 * Os alvos são achados no DOM por seletor CSS (e, se preciso, pelo texto do elemento),
 * então as telas não precisam saber que existe um tutorial. Alvo que não aparece é pulado.
 */

export interface AlvoTutorial {
  css: string;
  /** Só elementos cujo texto contém isto (sem diferenciar maiúsculas e acentos). */
  texto?: string;
  /** Sobe N níveis a partir do elemento achado (para destacar o grupo inteiro). */
  pai?: number;
}

export interface PassoTutorial {
  titulo: string;
  texto: string;
  /** Itens mostrados em lista dentro do balão. */
  lista?: { nome: string; texto: string }[];
  /** Sem alvo, o balão fica no meio da tela. Com vários, vale o primeiro que existir. */
  alvo?: AlvoTutorial | AlvoTutorial[];
  /** O que o menu lateral precisa estar fazendo neste passo. */
  menu?: "abrir" | "fechar";
  /** Grupo do menu que precisa estar aberto. */
  grupo?: string;
}

export interface Tutorial {
  titulo: string;
  passos: PassoTutorial[];
}

export const alvosDoPasso = (p: PassoTutorial): AlvoTutorial[] => (p.alvo ? (Array.isArray(p.alvo) ? p.alvo : [p.alvo]) : []);

/** Compara textos sem maiúsculas, acentos e espaços repetidos. */
export const normalizarTexto = (s: string): string =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

export const contemTexto = (conteudo: string | null | undefined, procurado: string): boolean =>
  normalizarTexto(conteudo ?? "").includes(normalizarTexto(procurado));

/** Id da lista de um grupo do menu lateral (o mesmo que o Layout usa). */
export const idGrupoMenu = (titulo: string) => `menu-${titulo.replace(/\s+/g, "-").toLowerCase()}`;

// ---------------------------------------------------------------- descrição das abas

const EM_BREVE = "Em construção: a tela já está no menu e vai ganhar funções em breve.";

/** O que cada aba faz, em uma frase (usado no tour geral). */
export const DESCRICAO_DAS_TELAS: Record<string, string> = {
  "/": "A página inicial: a equipe no canteiro, os atalhos dos módulos e este tour.",
  "/sac": "Peça mudanças no sistema para os administradores: escreva, tire prints de qualquer tela, marque com seta e círculo e acompanhe a resposta.",
  "/entrega": "Tudo da entrega numa tela: lista com os indicadores ao lado (clique num número para filtrar), agenda da semana e a tabela completa.",
  "/mapeamentos/conferencias": "Contagens de campo e quantitativos (projeto × medido × solicitado).",
  "/mapeamentos/pendencias": "Pendências por apartamento (atividades da Escadinha, com foto, sincronizadas com a grade) e do canteiro (revisão diária com antes e depois e relatório do dia).",
  "/mapeamentos/bloco-notas": "Cadernos à mão, planilhas como no Google Sheets e documentos como no Word, num lugar só; abre PDF, Word e Excel.",
  "/mapeamentos/lote-ceramica": "Os lotes de cerâmica aplicados em cada torre: rastreabilidade, alerta de mistura de tonalidade e saldo de cada lote.",
  "/mapeamentos/cubicagem": "Volume de concreto (m³) das peças de um projeto em PDF: busque a peça pelo código, meça no desenho e veja os totais por tipo, com descontos e perda.",
  "/mapeamentos/placas": "Placas de aviso da obra a partir de modelos (fundo com marca d'água, logo, texto e rodapé), em PNG ou PDF para imprimir.",
  "/mapeamentos/relatorio-fotografico": "Fotos organizadas por item, com edição e PDF pronto no padrão da obra.",
  "/organizacional/rte": EM_BREVE,
  "/organizacional/diario-obras": "Fotos de cada dia da obra com legenda, PDF automático ao fechar o dia e vídeo da evolução do período.",
  "/organizacional/escadinha": "O prédio 3D da torre montado a partir da prancha: gire, toque num pavimento para ver a planta 2D e acompanhe os ciclos da escadinha.",
  "/organizacional/fluxograma": "Os fluxos da equipe em mapa: cada etapa com responsável, prazo e status, o resumo do que está a fazer, fazendo, feito ou bloqueado, e as etapas com prazo no Cronograma semanal.",
  "/ferramentas/mapas-mentais": "Seus mapas mentais: nó central e ramos, em mapa, árvore, organograma ou linha do tempo, com cores, ícones, notas e links; baixe em PNG ou PDF.",
  "/ferramentas/design": "Monte placas, avisos e artes do zero: textos, formas, ícones de segurança e imagens soltos na folha, com camadas, grupos e cores; baixe em PNG ou PDF.",
  "/ferramentas/explorador": "No NordTool para Windows, as pastas do computador em abas e em dois painéis lado a lado: filtre pelo nome e abra os arquivos.",
  "/ferramentas/analisador-disco": "No NordTool para Windows, o que ocupa espaço numa pasta: mapa por tamanho e a lista dos maiores arquivos, só lendo.",
  "/ferramentas/hardware": "No NordTool para Windows, as peças do computador, os discos e os programas instalados, só lendo, com exportação em HTML e CSV.",
  "/ferramentas/fixar-topo": "No NordTool para Windows, Win + Ctrl + T deixa a janela da frente sempre por cima das outras, e o mesmo atalho solta.",
  "/ferramentas/saude-pc": "No NordTool para Windows, disco, saúde dos discos, inicialização, atualizações e Defender numa tela, com o que pede atenção e o que fazer, só olhando.",
  "/ferramentas/player-estudo": "Toca vídeo e áudio do aparelho com velocidade fina, repetição de trecho, marcadores e captura de quadro.",
  "/ferramentas/player-midia": "Toca vídeos e músicas do aparelho em lista, com legenda SRT ou VTT, velocidade e continuar de onde parou.",
  "/ferramentas/captura-anotada": "Captura a tela ou uma janela, recorta a região e anota com seta, retângulo, destaque, texto e números.",
  "/ferramentas/gravacao-tela": "Grava a tela, uma janela ou uma aba por pouco tempo, em vídeo MP4 ou em GIF, sem enviar nada.",
  "/ferramentas/caixa-pdf": "Junta PDFs, separa páginas, transforma fotos em PDF e PDF em imagens, tudo no aparelho.",
  "/ferramentas/colar-limpo": "Limpa o texto colado de PDF, e-mail ou site e guarda atalhos de texto que viram frases prontas.",
  "/ferramentas/editor-codigo": "Abre arquivos de código e texto do aparelho, com achar e trocar, e grava na mesma codificação em que vieram.",
  "/ferramentas/csv-sql": "Monta o SQL de um CSV, o diagrama das tabelas de um SQL e o SQL de criar usuário, tudo com prévia e sem conectar em banco.",
  "/ferramentas/perifericos": "No NordTool para Windows, os mouses, teclados e aparelhos de som ligados, por onde e se cada um funciona, só olhando.",
  "/ferramentas/processos": "No NordTool para Windows, os programas abertos com uma frase do que cada um é, a memória e o processador, só olhando.",
  "/ferramentas/monitores": "No NordTool para Windows, a resolução, a frequência e a escala de cada monitor e o que ele aceita, e a troca que volta sozinha se você não confirmar.",
  "/ferramentas/integracoes": "O Defender, o acesso guardado no cofre do Windows e os links que sua conta deu a assistentes, num lugar só.",
  "/ferramentas/velocidade-disco": "Mede quanto o disco grava e lê por segundo, com um arquivo de teste que some no fim.",
  "/ferramentas/limpeza": "Mostra item a item os temporários e caches da conta e manda para a Lixeira só o que você marcar.",
  "/ferramentas/desinstalador": "Lista os programas instalados e abre o desinstalador de cada um que você marcar, um por vez.",
  "/ferramentas/inicializacao": "Mostra o que abre junto com o Windows, em palavras simples, e liga ou desliga cada item.",
  "/ferramentas/ajustes-windows": "Ajustes da sua conta no Windows, como tirar anúncios e mostrar extensões, cada um com desfazer.",
  "/ferramentas/zonas-janela": "Arruma as janelas abertas em metades, colunas ou quartos do monitor que você escolher, e guarda áreas de trabalho que abrem tudo já arrumado.",
  "/ferramentas/botoes-mouse": "Faz os botões laterais e o do meio do mouse mandarem atalhos, por programa.",
  "/ferramentas/dock": "No NordTool para Windows, uma barrinha na área de trabalho com os programas que você mais abre.",
  "/ferramentas/remapear-teclado": "Troca teclas do teclado inteiro, como Caps Lock virar Ctrl, com backup e desfazer.",
  "/ferramentas/macros": "Grava cliques e atalhos e repete quantas vezes você quiser, sem gravar letras soltas.",
  "/ferramentas/atalhos-acoes": "Cria atalhos de teclado que valem em qualquer programa para abrir algo ou digitar um texto pronto.",
  "/ferramentas/energia": "Troca o plano de energia do Windows, deixa o PC sem dormir pelo tempo que você escolher e muda o brilho de cada monitor.",
  "/ferramentas/auto-click": "No app Android, toca e desliza na tela sozinho seguindo o seu roteiro, com um botão Parar sempre visível. No Windows, clica onde o mouse está, com um atalho que você escolhe (Ctrl+Alt+K de início).",
  "/ferramentas/so-nordtool": "Os programas do seu PC e o que o NordTool já faz no lugar deles, com o porquê de cada um.",
  "/ferramentas/projetos": "Os desenhos e modelos do AutoCAD, Revit, SketchUp e outros que estão nas suas pastas, juntos por projeto.",
  "/ferramentas/widgets": "A hora daqui e de outros lugares e, no NordTool para Windows, o uso do processador, da memória e do disco.",
  "/ferramentas/clipboard": "Guarde o que copiou para achar depois, cifrado neste aparelho, com prazo e sem senhas.",
  "/ferramentas/perfis": "Modo Engenharia, Dev e Edição: cada perfil junta as telas do NordTool e os programas do Windows que você usa juntos.",
  "/ferramentas/catalogo-iso": "Confere o SHA-256 das ISOs do aparelho com a soma que o site publicou e guarda o catálogo aqui.",
  "/ferramentas/visualizador-ifc": "Abre modelos IFC aqui mesmo, com a árvore do projeto e as propriedades de cada elemento.",
  "/ferramentas/visualizador-dxf": "Abre plantas em DXF aqui mesmo, com camadas, zoom e medição de distância e área.",
  "/ferramentas/visualizador-office": "Abre Word, Excel e PowerPoint aqui mesmo, sem mandar o arquivo para lugar nenhum, só para ler.",
  "/ferramentas/teste-rede": "No NordTool para Windows, o ping até o roteador, o DNS e a internet, com o diagnóstico de onde a conexão para.",
  "/ferramentas/wifi": "No NordTool para Windows, as redes Wi-Fi ao redor com sinal, canal e segurança, e o canal menos disputado, só olhando.",
  "/ferramentas/editor-pdf": "Abre PDFs do aparelho para reorganizar páginas, inserir imagens de assinatura e baixar uma cópia.",
  "/ferramentas/editor-imagem": "O editor de imagens (camadas, pincel, formas, texto, recorte e ajustes) para abrir uma imagem do aparelho, editar e baixar.",
  "/organizacional/controle-chaves": "Quem retirou cada chave ou ferramenta, o que está em campo e o histórico.",
  "/treinamentos": "Quem já foi treinado na obra: crie o modelo da planilha (o que é cada coluna), importe o TRC com prévia e acompanhe o checklist e os ativos sem treinamento.",
  "/organizacional/fvs": "As FVs que cada ciclo da Escadinha exige e o que falta abrir no Snag: ao iniciar um ciclo num pavimento, as FVs dele aparecem como pendentes de criar.",
  "/organizacional/projetos": "Para quem cada folha de projeto foi liberada, só com nomes ativos do TRC, com as reentregas (2ª, 3ª…) em destaque e o dashboard por pessoa, equipe e disciplina.",
  "/organizacional/cronograma": "As demandas da semana em kanban, lista e rotina, com compartilhamento.",
  "/organizacional/medicoes": "Os boletins de medição dos contratos, com status e valores.",
  "/gestao/financeiro": "Quanto sobra no mês, extrato, gráficos e investimentos.",
  "/gestao/treinos": "Fichas de treino com a faixa do mês, dieta (calculadora, metas, pratos e receitas) e medidas corporais com gráfico e gordura estimada.",
  "/gestao/repertorio": "Envie uma música: tom, BPM, acordes e o baixo reconhecidos; mude o tom e o andamento, separe as faixas e toque junto com a cifra rolando e o instrumento ao lado (ou escreva a cifra tocando). Em Criar, monte músicas faixa por faixa; o instrumento online toca na tela.",
  "/gestao/academico": "Seus cursos com a ementa e as matérias por semestre; cada matéria tem os cadernos, planilhas e documentos dela e as provas e entregas, que entram no Cronograma semanal.",
  "/gestao/casamento": "Fornecedores, convidados e marcos do casamento, tudo num lugar só.",
  "/gestao/games": "A Central de jogos: escolha um jogo, jogue sozinho contra bots, no celular ou com a turma (até 8).",
  "/gestao/caixinha": "As despesas da caixinha: quem gastou, o que foi pago e os comprovantes.",
  "/configuracoes": "Sua conta, senha, avatar, tema e, para quem administra, obras, equipes, acessos e o Pix de contribuição, com busca no topo.",
};

const DESCRICAO_DOS_GRUPOS: Record<string, string> = {
  "Entrega": "Tudo sobre a entrega dos apartamentos: agenda, base e indicadores.",
  "Mapeamentos": "Levantamentos de campo: contagens, quantitativos e relatórios com fotos.",
  "Organizacional": "A rotina da obra: chaves, cronograma, medições e controles.",
  "Gestão Individual": "Ferramentas pessoais: finanças, treinos, casamento e caixinha.",
  "Ferramentas": "Utilitários para qualquer tela: mapas mentais, editor de imagem e design livre.",
};

// ---------------------------------------------------------------- tour geral

export interface GrupoParaTutorial {
  title: string;
  items: { path: string; label: string }[];
}

interface OpcoesTourGeral {
  nome?: string | null;
  grupos: GrupoParaTutorial[];
  variasObras: boolean;
}

/** Tour da ferramenta inteira, montado só com as abas que a pessoa pode abrir. */
export function tutorialGeral({ nome, grupos, variasObras }: OpcoesTourGeral): Tutorial {
  const primeiroNome = nome?.trim().split(/\s+/)[0];
  const comAbas = grupos.filter(g => !(g.items.length === 1 && g.items[0].path === "/"));
  const totalAbas = comAbas.reduce((n, g) => n + g.items.length, 0);

  const passos: PassoTutorial[] = [
    {
      titulo: primeiroNome ? `Bem-vindo, ${primeiroNome}!` : "Bem-vindo ao NordTool!",
      texto: totalAbas > 0
        ? `Vou te mostrar a ferramenta inteira: onde fica cada coisa e as ${totalAbas} aba${totalAbas === 1 ? "" : "s"} que você pode usar. Use os botões ou as setas do teclado; Esc fecha.`
        : "Vou te mostrar onde fica cada coisa. Use os botões ou as setas do teclado; Esc fecha.",
      menu: "fechar",
    },
    {
      titulo: "O canteiro da equipe",
      texto: "Aqui aparece a equipe da obra com os avatares. A cena muda com o horário do dia e se veste nas datas comemorativas. Clique nos bonequinhos para ver quem é quem.",
      alvo: { css: '[aria-label="Canteiro de obras com a equipe"]' },
      menu: "fechar",
    },
    {
      titulo: "Sugestões da Lugia",
      texto: "Quando um dia dos próximos 7 está cheio no seu Cronograma e outro está livre, a Lugia avisa aqui e oferece mover a demanda. Toque em Mover para aceitar ou em Agora não para ela não sugerir de novo.",
      alvo: { css: '[aria-labelledby="sugestoes-lugia-titulo"]' },
      menu: "fechar",
    },
    {
      titulo: "Atalhos dos módulos",
      texto: "Cada cartão é um módulo. Clique para abrir a lista das telas dele e ir direto para a que você quer.",
      alvo: { css: '[data-tutorial="modulos"]' },
      menu: "fechar",
    },
    {
      titulo: "O menu",
      texto: "Este botão abre o menu lateral, que tem todas as telas. No celular ele aparece por cima; toque fora dele para fechar.",
      alvo: { css: '[aria-label="Abrir menu"]' },
      menu: "fechar",
    },
    {
      titulo: "Você e a sua obra",
      texto: variasObras
        ? "Seu avatar (toque nele para editar), seu nome e a obra. Você participa de mais de uma obra: troque aqui e todas as telas passam a mostrar os dados da obra escolhida."
        : "Seu avatar (toque nele para editar), seu nome, a obra e as fases em que você está.",
      alvo: { css: '[aria-label="Usuário e obra"]' },
      menu: "abrir",
    },
  ];

  if (comAbas.length === 0) {
    passos.push({
      titulo: "Acesso em liberação",
      texto: "Você ainda não tem telas liberadas. Peça ao administrador da obra para liberar os módulos que você vai usar; eles aparecem aqui no menu.",
      alvo: { css: '[aria-label="Módulos"]' },
      menu: "abrir",
    });
  }

  for (const g of comAbas) {
    passos.push({
      titulo: g.title,
      texto: DESCRICAO_DOS_GRUPOS[g.title] ?? "As telas deste grupo:",
      lista: g.items.map(i => ({ nome: i.label, texto: DESCRICAO_DAS_TELAS[i.path] ?? "" })),
      // O grupo inteiro (título + telas); enquanto a lista abre, vale só o título.
      alvo: [{ css: `#${idGrupoMenu(g.title)}`, pai: 1 }, { css: `[aria-controls="${idGrupoMenu(g.title)}"]` }],
      menu: "abrir",
      grupo: g.title,
    });
  }

  passos.push(
    {
      titulo: "Apps no celular e no Windows",
      texto: "No botão de download, ao lado da Lugia no fim do menu, você baixa o NordTool: o Apk para o celular Android ou o Exe para o Windows. No celular, abra o arquivo baixado e permita instalar (o Android pede isso para apps de fora da loja). No app você entra uma vez e não desconecta mais; ele fica ativo em segundo plano, mostra os avisos nas notificações e, quando sai versão nova, se atualiza sozinho (você só confirma). Os downloads vão para a pasta Downloads. No iPhone, “Instalar no iPhone” mostra como pôr o NordTool na Tela de Início pelo Safari: ele abre em tela cheia, recebe os avisos e já vem sempre atualizado.",
      alvo: { css: 'button[aria-label="Baixar o NordTool (Exe e Apk)"]' },
      menu: "abrir",
    },
    {
      titulo: "Configurações",
      texto: "Sua conta, senha, avatar e o botão de sair. Quem administra também cuida das obras, fases, equipes e de quem acessa cada tela.",
      alvo: { css: 'a[href="/configuracoes"]' },
      menu: "abrir",
    },
    {
      titulo: "Claro ou escuro",
      texto: "No sol/lua do canto você troca o tema: só desta tela ou de todas. As escolhas ficam em Configurações → Aparência.",
      alvo: { css: '[aria-label$="Trocar tema"]' },
      menu: "fechar",
    },
    {
      titulo: "Ajuda em cada tela",
      texto: "Em qualquer aba, toque neste ponto de interrogação para ver o passo a passo detalhado dela. Aqui no início ele repete este tour.",
      alvo: { css: '[data-tutorial="ajuda"]' },
      menu: "fechar",
    },
    {
      titulo: "Falar com o SAC",
      texto: "Este botãozinho no canto fica em todas as telas: toque nele para abrir um chamado ali mesmo (a tela em que você está vai junto), com quantos prints quiser (até 6), desta tela ou de outra. O número vermelho avisa quando responderam. No celular, o fim de cada tela tem um espaço livre para os botões do canto não cobrirem nada.",
      alvo: { css: '[data-tutorial="sac-flutuante"]' },
      menu: "fechar",
    },
    {
      titulo: "Tudo pronto!",
      texto: "Agora é com você. Qualquer dúvida, o ? está sempre no canto da tela. Bom trabalho!",
      menu: "fechar",
    },
  );

  return { titulo: "Tour do NordTool", passos };
}

// ---------------------------------------------------------------- passo a passo de cada tela

const ajudaNoCanto = (tela: string): PassoTutorial => ({
  titulo: "Sempre que precisar",
  texto: `Esse passo a passo de ${tela} fica aqui no ? do canto. Pode rever quando quiser.`,
  alvo: { css: '[data-tutorial="ajuda"]' },
});

const cabecalho = (titulo: string, texto: string): PassoTutorial => ({
  titulo,
  texto,
  alvo: [{ css: "header", texto: titulo }, { css: "h1, h2", texto: titulo, pai: 1 }],
});

const EM_CONSTRUCAO: Tutorial = {
  titulo: "Tela em construção",
  passos: [{
    titulo: "Em construção",
    texto: "Esta tela ainda está sendo feita. Ela já aparece no menu para você saber que vem aí; quando ficar pronta, o passo a passo dela aparece aqui.",
    alvo: { css: "h2", texto: "fase de planejamento", pai: 1 },
  }],
};

export const TUTORIAIS_DAS_TELAS: Record<string, Tutorial> = {
  "/lugia": {
    titulo: "Lugia",
    passos: [
      cabecalho("Lugia", "Converse com as IAs (Claude, ChatGPT, Gemini e as gratuitas) e com as pessoas da equipe, com histórico."),
      {
        titulo: "Falar com a Lugia ou com o Rodolfo",
        texto: "Numa conversa nova, “Falar com” escolhe quem responde: a Lugia (as IAs) ou o Rodolfo, da coordenação da equipe. Com o Rodolfo, a mensagem vai para ele, que responde aqui mesmo, e a resposta fica com o nome dele. Nenhuma IA é chamada nessa conversa.",
        alvo: { css: '[aria-label="Falar com"]' },
      },
      {
        titulo: "Escolher a IA ou uma pessoa",
        texto: "Escolha o modelo de IA que vai responder. Numa conversa nova, “Conversar com uma pessoa” no fim da lista troca a IA por alguém da equipe: escolha a pessoa ao lado e escreva. Nenhuma IA responde nessa conversa e não há custo.",
        alvo: { css: 'select[aria-label="Modelo de IA"]' },
      },
      {
        titulo: "Conversas com pessoas",
        texto: "“Com pessoas” mostra só as conversas com alguém da equipe. O número vermelho conta as mensagens que você ainda não leu; abaixo da sua última mensagem aparece “Enviada” ou “Lida”. A conversa aparece para você e para a pessoa, e as novas chegam sozinhas enquanto ela está aberta.",
        alvo: { css: '[aria-label="Quais conversas mostrar"]' },
      },
      {
        titulo: "Mensagem na hora e aviso no celular",
        texto: "Com a bolinha verde, a mensagem de quem conversa com você aparece na hora, sem recarregar. Se você não estiver na tela, chega uma notificação com o nome e o começo da mensagem; tocar nela abre a conversa. Para receber no celular ou no computador, ative as notificações em Configurações.",
        alvo: { css: '[aria-label="Mensagens em tempo real"]' },
      },
    ],
  },
  "/mapeamentos/pendencias": {
    titulo: "Mapeamento de pendências",
    passos: [
      {
        titulo: "Duas subabas",
        texto: "Em Apartamentos, cada apartamento da Entrega abre as atividades da Escadinha (por ciclo): marque Concluída ou Pendência, com foto e descrição, e a célula da Escadinha muda na hora (concluída → Executado; pendência → Em execução; o atraso sai do prazo da Escadinha). Em Canteiro ficam as pendências do dia a dia, sem ligação com a Escadinha.",
        alvo: { css: "[role=tablist]" },
      },
      {
        titulo: "Registrar",
        texto: "Em “Nova pendência”, tire a foto pela câmera do celular (ou escolha da galeria), diga o local e descreva o que precisa ser corrigido.",
        alvo: { css: "button", texto: "Nova pendência" },
      },
      {
        titulo: "Revisar no dia seguinte",
        texto: "Cada pendência aberta volta com a foto antiga ao lado da nova. “Corrigido” pede a foto do depois e tira a pendência da lista nos próximos dias; “Não corrigido” mostra “Não corrigido desde dd/mm” e ela continua. O Histórico guarda a sequência completa de fotos.",
        alvo: { css: "section[aria-label='Pendências do canteiro']" },
      },
      {
        titulo: "Relatório do dia",
        texto: "Junta as pendências em aberto (com a data de origem e os dias em atraso), as novas e as corrigidas hoje, pronto para copiar ou compartilhar nos grupos.",
        alvo: { css: "button", texto: "Relatório do dia" },
      },
    ],
  },
  "/mapeamentos/bloco-notas": {
    titulo: "Bloco de notas",
    passos: [
      {
        titulo: "Tudo num lugar só",
        texto: "O bloco de notas junta cadernos à mão, planilhas e documentos. Em “Criar” você começa um arquivo novo; embaixo ficam os seus. Só você vê o que é seu até compartilhar, e tudo é salvo sozinho.",
        alvo: { css: "h2", texto: "Criar" },
      },
      {
        titulo: "Caderno",
        texto: "Para escrever à mão (caneta que sente a pressão, marca-texto, borracha, formas, texto, imagens e laço) e anotar por cima de PDFs (o botão de PDF fica na barra de ferramentas). Escolha o papel: pautado, quadriculado, pontilhado ou em branco. Dentro dele, a rodinha do mouse rola, Shift + rodinha vai para os lados e Ctrl + rodinha dá zoom onde está o cursor (até 1600%, para ler detalhes de projeto); sem ferramenta escolhida (ou com a Mão), o cursor vira mãozinha e arrastar move a folha, assim como arrastar com a rodinha apertada. As cores das ferramentas têm o seletor completo (+): paleta livre, código hexadecimal, RGB, conta-gotas e as cores recentes. No tablet, como no Xodo: pinça dá zoom no ponto entre os dedos, dois dedos arrastam e um dedo arrasta com a Mão, com \"Só caneta\" ou fora da folha. O texto também tem zoom (botões, Ctrl + rodinha e pinça). A barra de ferramentas pode ficar em cima, numa das laterais ou flutuante (os quatro botõezinhos no fim dela; a flutuante se arrasta pela alça). O botão de editar (lápis no quadrado) abre a página — papel ou PDF, com o desenho — no editor de imagens; ao salvar, a página editada fica no lugar. No painel de páginas, marque as que quer e baixe em PDF, JPEG ou PNG (várias imagens vêm num .zip).",
        alvo: { css: "button", texto: "Escreva à mão" },
      },
      {
        titulo: "Compartilhar um caderno, planilha ou documento",
        texto: "Em qualquer caderno, planilha ou documento, o botão de compartilhar (no cartão ou no alto do arquivo aberto) abre a lista de quem tem acesso. Busque uma pessoa, uma equipe ou uma obra e escolha “Pode ver” ou “Pode editar”; dá para mudar o nível ou tirar o acesso a qualquer hora, e o histórico mostra quem mudou o quê. Quem pode ver só lê e baixa; quem pode editar escreve e mexe nas páginas. Renomear, excluir e compartilhar continuam só com o dono. O que compartilharam com você aparece em “Compartilhados comigo”.",
        alvo: { css: "button", texto: "Compartilhados comigo" },
      },
      {
        titulo: "Nada se perde: versões e texto guardado",
        texto: "Antes de alguém salvar por cima de um documento ou planilha, o NordTool guarda a versão anterior. No arquivo aberto, “Versões” lista o que foi guardado, com a hora, o tamanho e quem salvou por cima; abra uma para ver, restaure (a atual também fica guardada) ou salve como um arquivo novo. Se um texto não chegar ao servidor (sem internet, outra pessoa salvou antes ou o salvamento foi recusado), ele fica guardado no aparelho e, ao abrir de novo, você escolhe: usar, salvar como novo documento ou descartar.",
        alvo: { css: "button", texto: "Compartilhados comigo" },
      },
      {
        titulo: "Planilha",
        texto: "Igual ao Google Sheets em português: várias páginas (abas embaixo), mais de 200 fórmulas com o nome em português (=SOMA, =SE, =PROCV, =PROCX, =CONT.SE, =UNIRTEXTO…), com ; entre os argumentos e vírgula nos números, datas dd/mm/aaaa, negrito, cores, bordas, mesclar, congelar linhas, filtro, classificar, comentários e links. No fim, “Baixar Excel” gera o .xlsx.",
        alvo: { css: "button", texto: "como no Google Sheets" },
      },
      {
        titulo: "Documento",
        texto: "Texto como no Word: títulos, negrito, listas, cores, alinhamento, tabelas e imagens, em páginas A4 ou contínuo. “Baixar PDF” gera o arquivo pronto.",
        alvo: { css: "button", texto: "como no Word" },
      },
      {
        titulo: "Abrir arquivo",
        texto: "Excel ou CSV abre como planilha; Word (.docx) abre como documento; PDF, imagem e texto viram um caderno para anotar por cima.",
        alvo: { css: "button", texto: "PDF, imagem, Word" },
      },
      {
        titulo: "Converter arquivos",
        texto: "Como no ILovePDF: juntar, dividir e organizar PDFs, imagem/Word/Excel para PDF, PDF para imagem, comprimir, numerar páginas, marca d'água e trocar o formato de imagens. Tudo acontece no seu aparelho; o PDF pronto pode virar um caderno.",
        alvo: { css: "button", texto: "Juntar, dividir, comprimir" },
      },
      {
        titulo: "Perguntar à Lugia",
        texto: "Abre o chat dos cadernos: pergunte o que você anotou (“onde escrevi da concretagem?”), mande foto de um quadro ou de uma nota e peça para virar planilha, documento ou página nova. A Lugia mostra o que vai fazer e só faz quando você toca em “Fazer”. Ela lê as caixas de texto, os documentos e as planilhas; o escrito à mão ainda não.",
        alvo: { css: "button", texto: "Perguntar à Lugia" },
      },
      {
        titulo: "Editar imagem",
        texto: "Um editor como o Paint.net: camadas, pincel, borracha, formas, texto, balde de tinta, conta-gotas, seleção para recortar, varinha mágica (toque no fundo e em Apagar para tirar o fundo; baixe em PNG), girar, espelhar, redimensionar e ajustes (brilho, contraste, saturação, desfoque, preto e branco…). Solte a imagem no botão ou cole com Ctrl+V. Fotos do relatório e imagens das placas também abrem nele.",
        alvo: { css: "button", texto: "solte a imagem aqui" },
      },
      {
        titulo: "Meus arquivos",
        texto: "Tudo o que você tem, do mais recente para o mais antigo. Filtre por cadernos, planilhas ou documentos e busque pelo nome. O lápis renomeia e a lixeira exclui.",
        alvo: { css: "h2", texto: "Meus arquivos" },
      },
      {
        titulo: "Fórmulas na planilha",
        texto: "Comece com “=”. Dá para escrever como no Sheets em português: =SOMA(A1:A10), =MÉDIA(B2:B9), =SE(C2>100;\"alto\";\"ok\"), =PROCV(A2;D:E;2;0). Na célula a fórmula aparece com o nome em inglês (SUM, AVERAGE, IF…), que também vale digitar.",
      },
      {
        titulo: "Atalhos da planilha",
        texto: "Ctrl+C / Ctrl+V copiam e colam (também do Excel e do Sheets), Ctrl+Z desfaz, Ctrl+B negrito. Arraste o quadradinho do canto da célula para repetir ou continuar uma sequência. Dois cliques na borda do cabeçalho ajustam a largura da coluna (ou a altura da linha) ao conteúdo. Com várias linhas selecionadas, o botão direito já sugere inserir a mesma quantidade; a planilha nova vem com 100 linhas e ganha mais 100 quando você chega perto do fim (ou use \"Adicionar\"). Botão direito: inserir e excluir linhas e colunas, classificar e filtrar. Em “Mover” (ou Alt+Shift+setas) a linha ou coluna selecionada troca de lugar com a vizinha; dois cliques na borda do cabeçalho ajustam a largura da coluna ao texto; Shift + rodinha do mouse rola para os lados e Ctrl + rodinha dá zoom; no celular, arraste com um dedo e use a pinça para o zoom. O botão \"Ajuda das fórmulas\" mostra sintaxe, descrição e exemplo de cada função, e acompanha a que você está digitando.",
      },
      {
        titulo: "Dentro do caderno",
        texto: "Caneta, marca-texto, borracha de traço ou de parte, formas, texto, imagem e o laço para selecionar, mover e redimensionar. “Só caneta” deixa o dedo rolar a página; tocar de novo na ferramenta solta o lápis. O botão de girar vira a página.",
      },
      {
        titulo: "Texto no caderno",
        texto: "Na caixa de texto, a barra de cima formata o que estiver selecionado e a alça da direita muda a largura. Em “Texto” fica o documento do caderno; “Lado a lado” mostra o documento e o desenho juntos.",
      },
    ],
  },
  "/gestao/games": {
    titulo: "Games",
    passos: [
      cabecalho("Games", "A Central de jogos do NordTool: tudo (capas, cenários, personagens e sons) é gerado por código, sem baixar nada."),
      {
        titulo: "Ache o jogo",
        texto: "No Início, navegue pelas sugestões em destaque. Abra Biblioteca para ver todos os jogos, buscar pelo nome ou filtrar por categoria, jogadores, 2D, 3D e favoritos.",
        alvo: [{ css: '[data-tutorial="games-filtros"]' }, { css: '[data-tutorial="games-biblioteca"]' }],
      },
      {
        titulo: "Escolha na grade",
        texto: "Toque numa capa para ver as regras, os controles e os modos. Os jogos com cadeado chegam nas próximas fases.",
        alvo: { css: '[data-tutorial="games-grade"]' },
      },
      {
        titulo: "Jogue contra bots",
        texto: "No Bombas Táticas, escolha o modo (Sobrevivência, Times ou Caça às Moedas), o bioma, quantos jogadores (até 8) e a dificuldade dos bots. No celular aparecem o direcional e os botões na tela.",
      },
      {
        titulo: "Modo Tela",
        texto: "Transforme o tablet, a TV ou o computador no servidor da jogatina: o botão Modo Tela mostra um QR Code e um código bem grandes, quem entra pelo celular aparece na arena e a tela só mostra o jogo.",
        alvo: { css: '[data-tutorial="games-modo-tela"]' },
      },
      {
        titulo: "Jogos 2D e 3D",
        texto: "Os jogos 3D (como o Sumô dos Hexágonos) carregam o motor 3D só quando você abre a partida. A câmera acompanha a turma e, quando o jogo desce de camada, as de cima ficam transparentes.",
      },
      {
        titulo: "Sozinho ou até 8",
        texto: "Todos os jogos vão de 1 a 8 jogadores. No Bombas Táticas, escolha de 0 a 7 bots: sem bots, vira o Desafio (exploda todas as caixas sem cair) ou a meta de 10 moedas.",
      },
      {
        titulo: "Jogue com a turma pelo celular",
        texto: "Em \"Com celulares\", abra uma sala: aparece um QR Code e um código de 4 letras. Cada pessoa lê o QR (ou abre Games → Controle e digita o código) e o celular vira o controle. Até 8 jogadores; os bots completam as vagas e, se alguém cair, volta para a mesma vaga.",
      },
      {
        titulo: "Partida única ou Copa",
        texto: "Na Copa você joga 3, 5 ou 7 partidas seguidas: cada colocação vale pontos (1º 10, 2º 7, 3º 5…) e no fim aparece o pódio. A Copa fica salva no seu histórico.",
      },
      {
        titulo: "Recordes, ranking e conquistas",
        texto: "Cada partida vai para a sua conta: recorde, vitórias, ranking da turma, últimas partidas e conquistas (como vencer os bots no Difícil). Os favoritos também ficam na conta, em qualquer aparelho.",
      },
      ajudaNoCanto("Games"),
    ],
  },
  "/mapeamentos/lote-ceramica": {
    titulo: "Controle de Lote de Cerâmica",
    passos: [
      {
        titulo: "Controle de Lote de Cerâmica",
        texto: "Eu sou o controle de lotes de cerâmica da obra. Registro qual lote, de qual fornecedor, foi aplicado em cada torre, pavimento e apartamento, para que a obra saiba exatamente o que está em cada parede e piso.",
        alvo: [{ css: "header", texto: "Controle de Lote de Cerâmica" }, { css: "h1, h2", texto: "Controle de Lote de Cerâmica", pai: 1 }],
      },
      {
        titulo: "Indicadores da obra",
        texto: "Aqui a gestão vê em segundos quantos lotes existem, quantos m² chegaram, quantos já foram aplicados, o saldo em estoque e quantos locais têm mistura de lote. É a fotografia do material de acabamento, sem planilha paralela.",
        alvo: { css: '[data-tutorial="lote-indicadores"]' },
      },
      {
        titulo: "Consumo por torre, status e fornecedor",
        texto: "Os gráficos mostram onde o material está sendo consumido, em que fase está cada lançamento e quanto cada fornecedor entregou. Isso apoia a programação de compras e evita pedido em excesso, que vira desperdício.",
        alvo: { css: '[data-tutorial="lote-graficos"]' },
      },
      {
        titulo: "Mapa de mistura de lotes",
        texto: "Cada célula é um pavimento de uma torre. Verde-água significa um único lote aplicado; vermelho indica lotes, tonalidades ou calibres diferentes no mesmo lugar. É o principal risco de diferença de tom na cerâmica, e aqui ele aparece antes de virar reclamação na entrega.",
        alvo: { css: '[data-tutorial="lote-mapa"]' },
      },
      {
        titulo: "Alertas de mistura",
        texto: "Para cada local com mistura, eu digo o que difere: o lote, a tonalidade ou o calibre. A equipe confere em campo antes de continuar o assentamento, reduzindo retrabalho, troca de peças e custo de pós-obra.",
        alvo: { css: '[data-tutorial="lote-alertas"]' },
      },
      {
        titulo: "Saldo por lote",
        texto: "Para cada lote, mostro o recebido, o aplicado e o saldo, com destaque quando está acabando. Assim a obra completa um ambiente com o mesmo lote e pede a reposição a tempo, sem misturar tonalidades nem comprar além do necessário.",
        alvo: { css: '[data-tutorial="lote-saldo"]' },
      },
      {
        titulo: "Rastreabilidade de cada lançamento",
        texto: "Na tabela, cada registro guarda torre, pavimento, apartamento, fornecedor, produto, lote, tonalidade, calibre, datas, nota fiscal e status. Busque e filtre por torre, pavimento, fornecedor, lote ou status; edite, duplique para lançar mais rápido ou exclua com confirmação.",
        alvo: [{ css: '[data-tutorial="lote-tabela"]' }],
      },
      {
        titulo: "Criada a partir de um pedido",
        texto: "Esta aba inteira, com cadastro, indicadores, gráficos, alertas e este tutorial, foi criada a partir de um único pedido em linguagem natural, em minutos. Qualquer obra pode pedir a sua própria ferramenta da mesma forma, e cada entrega passa por validação e aprovação antes de ir para o campo. Essa é a proposta da Esteira de Ferramentas Individualizadas.",
      },
    ],
  },
  "/mapeamentos/cubicagem": {
    titulo: "Cubicagem",
    passos: [
      {
        titulo: "Suas cubicagens",
        texto: "Crie uma cubicagem por projeto ou pavimento. Só você vê as suas, e tudo é salvo sozinho.",
        alvo: { css: "button", texto: "Nova cubicagem" },
      },
      {
        titulo: "Busque a peça pelo código",
        texto: "Abra o PDF do projeto (ele fica só no seu aparelho) e escreva o código: V12, P5, L3… A peça é achada no desenho com a seção (14x50, Ø40, h=12); confira e toque em “Adicionar”.",
      },
      {
        titulo: "Comprimento e área",
        texto: "Digite o comprimento ou a área, ou toque na régua ao lado do campo e marque no desenho. A escala da folha é lida do PDF (ESC. 1:50); se não tiver, informe ou calibre por uma cota conhecida.",
      },
      {
        titulo: "Volume, descontos e perda",
        texto: "Cada peça mostra o volume em m³. “Descontar” abate trechos (ex.: viga dentro do pilar). Os totais saem por tipo de peça, com a perda em % por cima, e “Baixar planilha” gera o Excel.",
      },
    ],
  },
  "/mapeamentos/placas": {
    titulo: "Placas",
    passos: [
      {
        titulo: "Placas da obra",
        texto: "Cada placa sai de um modelo: escolha o modelo, escreva a obra e uma linha por item e baixe em PNG ou PDF A4 para imprimir.",
        alvo: { css: "button", texto: "Nova placa" },
      },
      {
        titulo: "Placa livre",
        texto: "Monte a placa do zero, como num editor de design: texto, formas, ícones de segurança e logos soltos na folha, com camadas, grupos, cores em hexadecimal/RGB, transparência e sombra. O texto “{obra}” vira o nome da obra sozinho. Exporte em PNG ou PDF; quem é admin salva como modelo.",
        alvo: { css: "button", texto: "Placa livre" },
      },
      {
        titulo: "Modelos",
        texto: "Quem é admin de Placas monta os modelos: foto de fundo com marca d'água, logo, caixa “OBRA:”, quadro de texto (fonte, tamanho, alinhamento) e rodapé.",
        alvo: { css: "[role=tab]", texto: "Modelos" },
      },
      {
        titulo: "Imagens na folha",
        texto: "Na placa e no modelo, “Adicionar imagem” põe qualquer imagem na folha. Na prévia, arraste para mover (aparecem linhas-guia no centro), puxe os cantos para redimensionar, gire pela bolinha de baixo e use a barra para mudar a ordem, pôr atrás do painel, duplicar ou apagar.",
      },
    ],
  },
  "/central-equipe": {
    titulo: "Central da Equipe",
    passos: [
      {
        titulo: "Escritório ou Lista",
        texto: "Veja a equipe no escritório ilustrado ou em lista; toque num integrante para abrir o crachá. As cenas são ilustrativas.",
        alvo: { css: '[aria-label="Visualização da equipe"]' },
      },
      {
        titulo: "Entregas ao vivo",
        texto: "Para ADMIN da Central: \"Entregas\" mostra os PRs abertos e mesclados de cada repositório, com o CI, e as Actions (builds e deploys), lidos do GitHub e atualizados sozinhos a cada 15 segundos. Toque num item para abrir no GitHub.",
        alvo: [{ css: "button", texto: "Entregas" }, { css: '[aria-label="Visualização da equipe"]' }],
      },
    ],
  },
  "/sac": {
    titulo: "SAC",
    passos: [
      {
        titulo: "Peça mudanças no sistema",
        texto: "Aqui você abre um chamado para os administradores: escreva o que precisa e como deveria ficar.",
        alvo: { css: "#sac-titulo" },
      },
      {
        titulo: "Mostre com um print",
        texto: "“Tirar print de uma tela” deixa você ir até a tela, marcar a área e voltar com o print; toque no print para marcar com seta, círculo ou rabisco.",
        alvo: { css: "button", texto: "Tirar print" },
      },
      {
        titulo: "Acompanhe",
        texto: "Em Meus chamados ficam os que estão na esteira (aberto ou em andamento), com a resposta dos administradores; quando um é resolvido ou recusado, ele sai da esteira e vai para \"Concluídos\". Quando alguém responde, o avatar dele aparece no Início avisando. Marque chamados e exporte um PDF caprichado: o texto de cada chamado à esquerda e os prints ao lado.",
        alvo: { css: "[role=tab]", texto: "Meus chamados" },
      },
    ],
  },
  "/organizacional/escadinha": {
    titulo: "Escadinha",
    passos: [
      {
        titulo: "Torres da obra",
        texto: "Cada aba é uma torre. Use + Torre para adicionar outra; o lápis renomeia. Tudo fica salvo para a equipe toda.",
        alvo: { css: "[role=tablist]" },
      },
      {
        titulo: "Prédio 3D",
        texto: "O croqui da torre gira como apresentação. Arraste para girar, botão direito (ou Shift) para mover, a roda aproxima onde o mouse aponta e o duplo clique gira em volta de um ponto; W A S D andam. Toque no número do pavimento para ele sair como fatia: cada atividade feita na escadinha aparece no 3D do pavimento e do apartamento.",
        alvo: { css: "section", texto: "pavimentos" },
      },
      {
        titulo: "Apartamentos e lados A/B",
        texto: "Na planta 2D, toque num apartamento para ver o nome e trocar o lado. Desenhe apartamentos, a divisão dos lados (o lado A é o da junta) ou inverta A/B.",
        alvo: { css: "section", texto: "pavimentos" },
      },
      {
        titulo: "Anexar o projeto",
        texto: "Envie o PDF da planta chave: o NordTool acha o contorno da torre, os pavimentos, os apartamentos e a junta.",
        alvo: { css: "button", texto: "Anexar projeto" },
      },
      {
        titulo: "Ciclos e atividades",
        texto: "Toque no status para mudar. No lápis do painel, edite nomes, datas e atividades de cada ciclo; em Modelo, defina as atividades padrão da obra.",
        alvo: { css: "aside" },
      },
    ],
  },
  "/entrega": {
    titulo: "Entrega",
    passos: [
      {
        titulo: "Entrega numa tela só",
        texto: "Agenda, apartamentos e dashboard ficam aqui, sempre da obra escolhida no seu perfil.",
        alvo: { css: "h2", texto: "Entrega" },
      },
      {
        titulo: "Três vistas",
        texto: "Lista e dashboard (o resumo), Agenda (as vistorias da semana por dia) e Tabela (a base completa, com planilhas e ações em massa).",
        alvo: { css: '[role="tablist"]' },
      },
      {
        titulo: "Filtros",
        texto: "A fase e o período valem para a lista e para os números ao mesmo tempo. Hoje mostra só o dia; Limpar volta para tudo.",
        alvo: { css: 'input[type="date"]', pai: 2 },
      },
      {
        titulo: "Indicadores que filtram",
        texto: "Clique num número (Agendados, Reprovados…) e a lista ao lado mostra só esses apartamentos. Clique de novo, ou em Total, para voltar.",
        alvo: { css: '[aria-label="Indicadores"]' },
      },
      {
        titulo: "A lista",
        texto: "Clique num apartamento para ver e editar tudo dele, inclusive termos e fotos.",
        alvo: { css: 'section[aria-label="Apartamentos"]' },
      },
      ajudaNoCanto("Entrega"),
    ],
  },
  "/mapeamentos/conferencias": {
    titulo: "Contagens e quantitativos",
    passos: [
      cabecalho("Mapeamentos", "Contagem é o que você conta em campo; quantitativo compara o projeto, o medido e o solicitado."),
      {
        titulo: "Novo mapeamento",
        texto: "Escolha o tipo, o local e a fase. Depois é só ir preenchendo as linhas; tudo salva sozinho.",
        alvo: { css: "button", texto: "Novo mapeamento" },
      },
      {
        titulo: "Buscar e filtrar",
        texto: "Procure pelo título, local ou fase e filtre por tipo.",
        alvo: { css: '[aria-label="Buscar mapeamento"]', pai: 2 },
      },
      {
        titulo: "Seus mapeamentos",
        texto: "Clique num mapeamento para abrir, editar as linhas, concluir e exportar.",
        alvo: { css: 'ul[aria-label="Mapeamentos"]' },
      },
      ajudaNoCanto("Mapeamentos"),
    ],
  },
  "/organizacional/fvs": {
    titulo: "Controle de FVs",
    passos: [
      cabecalho("Controle de FVs", "O que falta abrir no Snag em cada ciclo da Escadinha. A execução e o status oficial continuam no Snag."),
      {
        titulo: "Configurar",
        texto: "Diga quais FVs cada ciclo exige (uma por linha). Pode mudar quando a Qualidade mudar o procedimento: vale para os próximos inícios.",
        alvo: { css: "button", texto: "Configurar" },
      },
      {
        titulo: "Visão por ciclo",
        texto: "Quando um ciclo começa num pavimento (primeira atividade marcada na Escadinha), as FVs dele aparecem como \"pendente criar\". Clique numa célula para ver só aquele pavimento e ciclo.",
        alvo: { css: 'section[aria-label="Visão por ciclo"]' },
      },
      {
        titulo: "Link e status",
        texto: "Ao criar a FV no Snag, cole o link aqui: ela passa a Aberta. O status (em andamento, aprovada, reprovada…) é atualizado à mão.",
        alvo: { css: 'section[aria-label="FVs"]' },
      },
      ajudaNoCanto("Controle de FVs"),
    ],
  },
  "/ferramentas/mapas-mentais": {
    titulo: "Mapas mentais",
    passos: [
      cabecalho("Mapas mentais", "Seus mapas: só você vê os que cria aqui."),
      {
        titulo: "Criar e abrir",
        texto: "Crie um mapa escolhendo o layout (mapa, árvore, organograma ou linha do tempo; dá para trocar depois) e toque num card para abrir. Tudo salva sozinho.",
        alvo: { css: "button", texto: "Novo" },
      },
      {
        titulo: "Teclado e toque",
        texto: "Com um tópico selecionado: Tab cria um filho, Enter um irmão, F2 (ou começar a digitar) edita, Delete apaga, Espaço recolhe o ramo e as setas navegam. Arraste um tópico sobre outro para mudar de ramo; arraste o fundo para mover a tela e use Ctrl + rodinha ou a pinça para zoom. Ctrl+Z desfaz.",
      },
      {
        titulo: "Detalhes e exportar",
        texto: "No painel ao lado mude cor, ícone, nota e link do tópico. \"Colar tópicos\" transforma uma lista com recuo em ramos. PNG e PDF baixam o mapa inteiro.",
      },
      ajudaNoCanto("Mapas mentais"),
    ],
  },
  "/ferramentas/explorador": {
    titulo: "Explorador de arquivos",
    passos: [
      { titulo: "Abas e dois painéis", texto: "Escolha a pasta de cada painel em cima e navegue com duplo clique. O + (ou Ctrl+T) abre uma aba nova e Ctrl+W fecha a aba. O botão Painel duplo mostra ou esconde o segundo painel. Funciona só no NordTool para Windows." },
      { titulo: "Arquivos compactados", texto: "Um clique num ZIP, 7z, RAR ou TAR mostra embaixo o que tem dentro, e Extrair cria uma pasta nova ao lado com o conteúdo. Usa o extrator do próprio Windows, e Ctrl+Z desfaz mandando a pasta extraída para a lixeira." },
      { titulo: "Compactar e testar", texto: "Com um arquivo ou pasta selecionado, ZIP ou 7z cria um compactado novo ao lado, sem senha. Num compactado, Testar lê o arquivo inteiro e diz se está íntegro. Ctrl+Z manda o compactado novo para a lixeira." },
      { titulo: "Menu do Windows", texto: "O botão Menu do Windows põe \"Abrir com o NordTool\" no menu de contexto dos arquivos compactados (no Windows 11, em Mostrar mais opções). O arquivo abre aqui, selecionado, e só é extraído quando você aperta Extrair." },
      { titulo: "Copiar, mover, renomear e lixeira", texto: "Com um item selecionado: F5 copia e F6 move para a pasta do outro painel, F2 renomeia e Delete manda para a Lixeira do Windows. Nada é sobrescrito: com nome repetido entra um número. Ctrl+Z ou o botão Desfazer voltam a última cópia, mudança ou troca de nome." },
      { titulo: "Pré-visualização", texto: "Com Pré-visualização ligada, um clique num arquivo mostra embaixo a imagem ou o começo do texto, com o tamanho e a data. Outros tipos mostram só o nome, o tamanho e a data." },
      { titulo: "Abrir arquivos", texto: "Duplo clique ou Enter abre documentos, desenhos, imagens, áudio e vídeo. Ctrl+Enter mostra o arquivo na pasta do Windows; programas e outros tipos só aparecem na pasta, por segurança." },
      ajudaNoCanto("Explorador de arquivos"),
    ],
  },
  "/ferramentas/analisador-disco": {
    titulo: "Analisador de disco",
    passos: [
      { titulo: "Medir uma pasta", texto: "Escolha uma das suas pastas e aperte Analisar. Numa pasta grande leva alguns minutos, e Parar mostra o que já foi medido. Funciona só no NordTool para Windows." },
      { titulo: "Mapa e maiores arquivos", texto: "Cada bloco do mapa tem o tamanho do que ocupa. Clique numa pasta para abrir dentro dela e use o caminho em cima para voltar. Ao lado ficam os maiores arquivos." },
      { titulo: "Só lê", texto: "O analisador não apaga, não move e não abre nada. Atalhos e pastas que o Windows não deixa ler ficam de fora da conta." },
      ajudaNoCanto("Analisador de disco"),
    ],
  },
  "/ferramentas/hardware": {
    titulo: "Painel de hardware",
    passos: [
      { titulo: "As peças do computador", texto: "O painel mostra o processador, a memória, a placa-mãe, a BIOS e as placas de vídeo, lidos do próprio Windows. Funciona só no NordTool para Windows." },
      { titulo: "Copiar o resumo", texto: "Copiar resumo põe tudo em texto, pronto para colar num chamado ou numa conversa. Ler de novo atualiza a memória livre." },
      { titulo: "Inventário completo", texto: "Embaixo ficam a versão do Windows, os discos e os programas instalados. Exportar HTML ou CSV baixa tudo num arquivo que fica só com você." },
      ajudaNoCanto("Painel de hardware"),
    ],
  },
  "/ferramentas/saude-pc": {
    titulo: "Saúde do PC",
    passos: [
      { titulo: "Quatro áreas", texto: "Disco, inicialização, atualizações e Defender aparecem com Tudo certo, Atenção ou Sem dados, e uma frase do que fazer. Funciona só no NordTool para Windows." },
      { titulo: "Só olha", texto: "A tela não muda nada no computador. Conferir de novo lê tudo outra vez, por exemplo depois de reiniciar." },
      { titulo: "Saúde dos discos", texto: "Cada disco mostra o que ele mesmo conta: temperatura, desgaste do SSD e setores ruins. Faça backup agora aparece quando o disco avisa que pode falhar. Discos USB às vezes não contam, e aí fica Sem dados." },
      ajudaNoCanto("Saúde do PC"),
    ],
  },
  "/ferramentas/player-estudo": {
    titulo: "Player de estudo",
    passos: [
      { titulo: "Abrir", texto: "Escolha um vídeo ou áudio do aparelho. Ele toca aqui mesmo, no site, no app e no Exe, sem ser enviado. Espaço toca e pausa, ← e → andam 5 s." },
      { titulo: "Velocidade e trecho", texto: "A velocidade vai de 0,25x a 3x, e [ e ] mudam de 0,05 em 0,05. Marque o início e o fim de um trecho para repetir sem fim ou o número de vezes que escolher." },
      { titulo: "Marcadores e quadro", texto: "Marque pontos com nome e volte a eles com um clique; eles ficam neste aparelho e saem em PDF, planilha ou CSV. Capturar quadro baixa a imagem do vídeo naquele ponto." },
      ajudaNoCanto("Player de estudo"),
    ],
  },
  "/ferramentas/player-midia": {
    titulo: "Player de mídia",
    passos: [
      { titulo: "Abrir", texto: "Abra vários arquivos ou uma pasta inteira. Eles entram numa lista em ordem natural (aula 2 antes de aula 10) e tocam um atrás do outro, sem sair do aparelho." },
      { titulo: "Legenda", texto: "Um .srt ou .vtt com o mesmo nome do vídeo entra sozinho; também dá para abrir um à mão. Acentos de legendas antigas saem certos. Ajuste o atraso de 0,1 em 0,1 s e o tamanho da letra." },
      { titulo: "Continuar e formatos", texto: "Quando você volta a um arquivo, o player oferece continuar de onde parou. MP4, WebM, MP3, AAC, OGG, WAV e FLAC tocam aqui; MKV, AVI e WMV vão tocar no Exe quando o motor de mídia chegar." },
      ajudaNoCanto("Player de mídia"),
    ],
  },
  "/ferramentas/captura-anotada": {
    titulo: "Captura anotada",
    passos: [
      { titulo: "Capturar", texto: "Capturar tela ou janela abre o seletor do sistema. Também dá para colar um print (Win+Shift+S e Ctrl+V) ou abrir uma imagem. Nada é enviado." },
      { titulo: "Recortar e anotar", texto: "Recortar pega só a região que você arrastar. Seta, retângulo, destaque, texto e números marcam o que importa, em cinco cores; Ctrl+Z desfaz." },
      { titulo: "Guardar", texto: "Baixe em PNG, copie para colar em outro programa ou abra no editor de imagem para ajustes maiores." },
      { titulo: "Histórico e diário", texto: "Cada captura que você baixa, copia ou envia fica no histórico, só neste aparelho e só na sua conta (as 30 últimas). Com uma obra escolhida e permissão no diário, Enviar ao diário de hoje põe a captura como foto do dia, com a legenda que você escrever." },
      { titulo: "Rolagem e pendência", texto: "Para uma página comprida, ligue Juntar a próxima embaixo, role e capture de novo: a nova parte entra embaixo sem repetir o trecho igual. Com permissão nos mapeamentos, a captura também abre uma pendência do canteiro, com local e descrição." },
      { titulo: "Rolagem automática", texto: "No NordTool para Windows, Capturar com rolagem rola a janela sozinho e junta as partes. Deixe o mouse parado sobre a parte que rola; mexer o mouse, Parar ou Esc interrompe." },
      ajudaNoCanto("Captura anotada"),
    ],
  },
  "/ferramentas/gravacao-tela": {
    titulo: "Gravação de tela",
    passos: [
      { titulo: "Formato", texto: "Vídeo grava até 5 minutos, em MP4 quando o aparelho grava MP4 e em WebM nos outros, com o som da tela se você marcar. GIF grava até 20 segundos, sem som." },
      { titulo: "Gravar", texto: "Gravar abre o seletor do sistema para escolher a tela, a janela ou a aba. Parar encerra; no limite a gravação para sozinha." },
      { titulo: "Baixar", texto: "A prévia aparece aqui e o arquivo só sai do aparelho quando você baixa." },
      ajudaNoCanto("Gravação de tela"),
    ],
  },
  "/ferramentas/caixa-pdf": {
    titulo: "Caixa de PDF",
    passos: [
      { titulo: "Juntar e separar", texto: "Juntar PDFs une dois ou mais na ordem da lista, com as setas para trocar. Separar páginas tira trechos como 1-3, 5, 8-, ou uma página por arquivo; mais de um sai num .zip." },
      { titulo: "Imagens e PDF", texto: "Imagens em PDF põe cada foto numa página, em A4 com margem ou no tamanho da foto, já na orientação certa. PDF em imagens gera um PNG por página." },
      { titulo: "No aparelho", texto: "Nada é enviado e os originais não mudam. PDF com senha não abre aqui. Para reorganizar páginas e assinar, use o Editor de PDF." },
      ajudaNoCanto("Caixa de PDF"),
    ],
  },
  "/ferramentas/colar-limpo": {
    titulo: "Colar limpo",
    passos: [
      { titulo: "Colar e limpar", texto: "Cole o texto na caixa da esquerda. À direita aparece como vai sair: sem espaços a mais, sem caracteres escondidos e, se quiser, com as linhas cortadas do PDF juntas." },
      { titulo: "Copiar", texto: "Copiar limpo leva só o texto. Copiar formatado aparece quando o texto veio com negrito, listas e cores, e leva a formatação junto." },
      { titulo: "Atalhos de texto", texto: "Guarde frases prontas com um atalho, como ;end para o endereço da obra. Escrito no texto colado, o atalho vira a frase; um clique no atalho copia a frase. Ficam só neste aparelho." },
      { titulo: "Em qualquer programa", texto: "No NordTool para Windows, toque em Ligar e depois aperte Ctrl+Alt+Shift+V em qualquer programa. O texto copiado sai limpo com as opções desta tela." },
      ajudaNoCanto("Colar limpo"),
    ],
  },
  "/ferramentas/csv-sql": {
    titulo: "CSV e SQL",
    passos: [
      { titulo: "CSV para SQL", texto: "Abra um CSV. O tipo de cada coluna vem deduzido (inteiro, decimal com vírgula, data, sim ou não) e dá para trocar. A prévia mostra o CREATE TABLE e os INSERT para PostgreSQL ou MySQL, prontos para copiar ou baixar." },
      { titulo: "Diagrama", texto: "Cole um SQL com CREATE TABLE ou abra um .sql. As tabelas aparecem com as chaves (PK e FK) e as ligações entre elas, e o diagrama baixa em SVG." },
      { titulo: "Usuário", texto: "Escolha o nome, o banco e a permissão (só ler, ler e gravar ou tudo). A senha sai como TROQUE_PELA_SENHA, para você trocar na hora de rodar. Nada aqui conecta em banco." },
      ajudaNoCanto("CSV e SQL"),
    ],
  },
  "/ferramentas/editor-codigo": {
    titulo: "Editor de código",
    passos: [
      { titulo: "Abrir", texto: "Abrir arquivo pega um arquivo de texto ou código de até 5 MB. O editor descobre a codificação (UTF-8 ou a dos arquivos antigos do Windows) e o fim de linha, e grava igual." },
      { titulo: "Editar", texto: "Tab recua as linhas escolhidas e Shift+Tab volta. Ctrl+F abre Achar e trocar. Quebrar linhas ajuda com textos compridos." },
      { titulo: "Gravar", texto: "Gravar escreve no próprio arquivo, quando o aparelho deixa. Baixar cópia salva um arquivo novo. Se algum caractere não couber na codificação, o editor avisa antes." },
      { titulo: "VS Code", texto: "No NordTool para Windows com o VS Code instalado, escreva a pasta do projeto e aperte Abrir no VS Code para abrir o projeto inteiro." },
      ajudaNoCanto("Editor de código"),
    ],
  },
  "/ferramentas/limpeza": {
    titulo: "Limpeza de temporários",
    passos: [
      { titulo: "Olhar", texto: "O NordTool lista o que está nos temporários da sua conta, nos despejos de travamento, nos relatórios de erro e no cache de gráficos, do maior para o menor." },
      { titulo: "Marcar", texto: "Marque item a item ou o grupo todo. O que foi mexido nas últimas 24 horas fica de fora, porque pode estar em uso." },
      { titulo: "Limpar", texto: "Tudo vai para a Lixeira do Windows, de onde dá para voltar, e a limpeza fica no registro, em Configurações." },
      ajudaNoCanto("Limpeza de temporários"),
    ],
  },
  "/ferramentas/desinstalador": {
    titulo: "Desinstalador",
    passos: [
      { titulo: "Achar", texto: "Busque pelo nome ou pelo fabricante e ordene por nome, pelos maiores ou pelos instalados por último." },
      { titulo: "Marcar", texto: "Marque um ou vários programas. Os que não têm desinstalador aparecem em cinza e não podem ser marcados." },
      { titulo: "Desinstalar", texto: "O NordTool abre o desinstalador de cada um, um por vez, e espera fechar. Se você cancelar a confirmação do Windows, a fila para." },
      { titulo: "Restos", texto: "Depois, aparecem as pastas que sobraram, achadas pelo nome do programa. Desmarque o que quiser guardar; o resto vai para a Lixeira." },
      ajudaNoCanto("Desinstalador"),
    ],
  },
  "/ferramentas/inicializacao": {
    titulo: "Inicialização",
    passos: [
      { titulo: "Entender", texto: "Cada item mostra o que ele faz em uma frase, o programa e de onde ele vem: da sua conta ou de todos os usuários." },
      { titulo: "Desligar", texto: "Desligar funciona como no Gerenciador de Tarefas: o programa continua instalado e só deixa de abrir sozinho. Vale a partir da próxima entrada no Windows." },
      { titulo: "Religar", texto: "O mesmo botão religa o item quando você quiser, e cada mudança fica no registro, em Configurações." },
      { titulo: "Todos os usuários", texto: "Os itens de todos os usuários também ligam e desligam, com a confirmação de administrador do Windows a cada vez. Só os da sua conta podem ser atrasados." },
      { titulo: "Atrasar", texto: "Em Atrasar, o item abre de 2 a 30 minutos depois da entrada, pelo NordTool. Para isso, o NordTool precisa abrir junto com o Windows." },
      ajudaNoCanto("Inicialização"),
    ],
  },
  "/ferramentas/ajustes-windows": {
    titulo: "Ajustes do Windows",
    passos: [
      { titulo: "Modo Seguro", texto: "Aplicar o modo Seguro liga de uma vez todos os ajustes da lista: todos são só da sua conta e não pedem administrador." },
      { titulo: "Um por um", texto: "Ou marque só os que quiser e toque em Aplicar os marcados. O que já está aplicado aparece em verde." },
      { titulo: "Desfazer", texto: "O NordTool guarda como estava antes, e Desfazer põe de volta. Alguns valem depois de reabrir o Explorador ou sair e entrar." },
      { titulo: "Modo Avançado", texto: "Os ajustes de todos os usuários pedem a confirmação de administrador, e o NordTool cria antes um ponto de restauração do Windows. Cada um também tem Desfazer." },
      ajudaNoCanto("Ajustes do Windows"),
    ],
  },
  "/ferramentas/zonas-janela": {
    titulo: "Zonas de janela",
    passos: [
      { titulo: "Desenho", texto: "Escolha o monitor e o desenho: duas metades, três colunas, principal com lateral ou quatro quartos." },
      { titulo: "Janelas", texto: "Em cada zona, escolha uma das janelas abertas. Ler as janelas de novo atualiza a lista." },
      { titulo: "Arrumar", texto: "Arrumar põe cada janela na sua zona, sem a barra de tarefas. Janela maximizada volta ao normal antes." },
      { titulo: "Áreas de trabalho", texto: "Com as janelas escolhidas, dê um nome e salve como área. Depois, Abrir abre os programas que estiverem fechados e põe cada um na sua zona." },
      ajudaNoCanto("Zonas de janela"),
    ],
  },
  "/ferramentas/botoes-mouse": {
    titulo: "Botões do mouse",
    passos: [
      { titulo: "Regras", texto: "Em Nova regra, escolha o programa (ou todos), o botão e o atalho que ele manda, ou Nada para desligar o botão." },
      { titulo: "Ligar", texto: "Marque Ligado e Salvar. A regra do programa da frente ganha da regra de todos." },
      ajudaNoCanto("Botões do mouse"),
    ],
  },
  "/ferramentas/dock": {
    titulo: "Dock",
    passos: [
      { titulo: "Fixar", texto: "Busque um programa do menu Iniciar e toque em Fixar. Cabem até 8, e as setas trocam a ordem." },
      { titulo: "Na área de trabalho", texto: "Toque em Pôr na área de trabalho. A dock fica por baixo das outras janelas; arraste para onde quiser e tire pelo X." },
      { titulo: "Grupos", texto: "Nas abas Grupo 1 a 4, dê um nome, fixe os programas e ponha cada grupo na área de trabalho, numa janelinha própria." },
      ajudaNoCanto("Dock"),
    ],
  },
  "/ferramentas/remapear-teclado": {
    titulo: "Remapear o teclado",
    passos: [
      { titulo: "Trocar", texto: "Em Nova troca, escolha a tecla e o que ela vira, ou Nada para desligar. Letras e números ficam de fora." },
      { titulo: "Aplicar", texto: "Aplicar pede a confirmação de administrador e vale depois de reiniciar o Windows. O mapa de antes fica guardado." },
      { titulo: "Desfazer", texto: "Desfazer volta ao mapa de antes da última troca, e Voltar ao normal tira todas as trocas." },
      ajudaNoCanto("Remapear o teclado"),
    ],
  },
  "/ferramentas/macros": {
    titulo: "Macros",
    passos: [
      { titulo: "Gravar", texto: "Aperte Gravar, faça os cliques e atalhos no programa e aperte Ctrl+Alt+M para terminar. Letras e números soltos não entram, para nenhuma senha ficar guardada." },
      { titulo: "Editar", texto: "Toque no nome da macro para ver os passos, mudar as esperas, tirar um passo ou acrescentar um texto para digitar." },
      { titulo: "Repetir", texto: "Escolha quantas vezes e a velocidade e toque em Repetir. Levar o mouse ao canto de cima à esquerda, ou mexer nele, para na hora." },
      ajudaNoCanto("Macros"),
    ],
  },
  "/ferramentas/atalhos-acoes": {
    titulo: "Atalhos e ações",
    passos: [
      { titulo: "Criar", texto: "Em Novo atalho, escolha Ctrl, Alt, Shift ou Win e uma tecla, dê um nome e diga o que ele faz." },
      { titulo: "Abrir ou digitar", texto: "Abrir aceita um programa, uma pasta, um arquivo ou um site. Digitar escreve o texto onde o cursor estiver, em qualquer programa." },
      { titulo: "Salvar", texto: "Salve para os atalhos passarem a valer. Se outro programa já usa a combinação, a tela avisa e você escolhe outra." },
      { titulo: "Agendar", texto: "Uma ação de abrir pode ter horário e dias da semana, com ou sem atalho. Ela roda sozinha enquanto o NordTool estiver aberto." },
      ajudaNoCanto("Atalhos e ações"),
    ],
  },
  "/ferramentas/energia": {
    titulo: "Energia",
    passos: [
      { titulo: "Não dormir", texto: "Ligue para o PC não dormir por um tempo ou até desligar, com ou sem a tela acesa. Vale enquanto o NordTool está aberto." },
      { titulo: "Plano", texto: "Escolha o plano de energia do Windows, como Equilibrado ou Alto desempenho. A troca fica no registro, em Configurações." },
      { titulo: "Brilho", texto: "Cada monitor externo com DDC/CI ganha uma barra de brilho. Solte a barra para o monitor mudar." },
      ajudaNoCanto("Energia"),
    ],
  },
  "/ferramentas/auto-click": {
    titulo: "Auto click",
    passos: [
      { titulo: "Ligar", texto: "No app Android, ligue o NordTool Auto click em Ajustes, Acessibilidade. Ele só faz os gestos do roteiro e não lê a tela." },
      { titulo: "Montar", texto: "Acrescente toques, deslizes e esperas. As posições são em porcentagem da tela, e dá para variar um pouco a posição e o tempo a cada volta." },
      { titulo: "Marcar", texto: "Em Marcar na tela, o NordTool sai da frente: abra o app que vai receber os toques, toque ou deslize nos pontos e toque em Concluir. Os passos entram no fim do roteiro." },
      { titulo: "Imagem", texto: "No passo Procurar imagem, escolha o recorte de um print deste celular. O Android pergunta se o NordTool pode ver a tela a cada roteiro; a procura fica só no aparelho." },
      { titulo: "Rodar", texto: "Toque em Iniciar: o NordTool sai da frente e o roteiro começa depois da espera. O botão vermelho Parar fica na tela o tempo todo." },
      { titulo: "No Windows", texto: "No NordTool para Windows, escolha o intervalo e o botão e use o Ctrl+Alt+K (ou o atalho que escolher) para começar e parar de qualquer programa. Levar o mouse ao canto de cima à esquerda para na hora." },
      { titulo: "Pontos", texto: "Em Pontos marcados, leve o mouse a cada lugar em até 3 segundos. Os cliques passam de ponto em ponto, e mexer no mouse para." },
      ajudaNoCanto("Auto click"),
    ],
  },
  "/ferramentas/velocidade-disco": {
    titulo: "Velocidade do disco",
    passos: [
      { titulo: "Escolher", texto: "Escolha o disco e o perfil: Rápido (64 MB), Padrão (256 MB) ou Completo (1 GB). O disco precisa ter o dobro do arquivo e mais 2 GB livres." },
      { titulo: "Testar", texto: "O NordTool grava um arquivo de teste na pasta NordTool-teste-velocidade do disco, lê de volta sem o cache do Windows e apaga tudo no fim. Nenhum outro arquivo é tocado." },
      { titulo: "Entender", texto: "Gravar e ler em sequência mostram a velocidade de copiar arquivos grandes. Blocos de 4 KB mostram a de abrir programas e muitos arquivos pequenos." },
      ajudaNoCanto("Velocidade do disco"),
    ],
  },
  "/ferramentas/so-nordtool": {
    titulo: "Só NordTool",
    passos: [
      { titulo: "O que é", texto: "A revisão dos programas do seu PC: os que o NordTool já substitui, os que estão em andamento, os que continuam externos e por quê." },
      { titulo: "Aposentar", texto: "Aposentado quer dizer que o NordTool faz o mesmo. O NordTool não desinstala nada: tirar o programa do PC fica com você, quando quiser." },
      { titulo: "Abrir", texto: "Abrir no NordTool leva à tela que faz a função. No NordTool para Windows, Abrir o programa chama o que está instalado." },
      ajudaNoCanto("Só NordTool"),
    ],
  },
  "/ferramentas/projetos": {
    titulo: "Projetos e modelos",
    passos: [
      { titulo: "Onde procura", texto: "No NordTool para Windows, a tela procura na Área de Trabalho, nos Documentos, nos Downloads e no OneDrive os arquivos do AutoCAD, ZWCAD, Revit, SketchUp, ArchiCAD, Rhino e IFC. Os PDFs entram quando estão na mesma pasta, como plotagens." },
      { titulo: "Por projeto", texto: "Os arquivos ficam juntos pela pasta, a mais mexida primeiro. Quando o nome tem a revisão (R03, Rev 2), a mais nova ganha a marca de última revisão." },
      { titulo: "Abrir", texto: "Abrir usa o programa que o Windows tem para aquele tipo. Mostrar na pasta abre o Explorador com o arquivo marcado. Nada é mudado." },
      ajudaNoCanto("Projetos e modelos"),
    ],
  },
  "/ferramentas/widgets": {
    titulo: "Widgets",
    passos: [
      { titulo: "Relógio", texto: "A hora e a data daqui ficam em destaque. Adicione até quatro lugares para ver a hora de lá e quantas horas estão à frente ou atrás." },
      { titulo: "Uso do computador", texto: "No NordTool para Windows aparecem o uso do processador, da memória e do disco principal. As barras ficam amarelas acima de 80% e vermelhas acima de 95%." },
      { titulo: "Na área de trabalho", texto: "No NordTool para Windows, toque em Pôr na área de trabalho: uma janelinha com o relógio e o uso do computador fica por baixo das outras janelas. Arraste para onde quiser e tire pelo X." },
      ajudaNoCanto("Widgets"),
    ],
  },
  "/ferramentas/clipboard": {
    titulo: "Histórico do clipboard",
    passos: [
      { titulo: "Guardar", texto: "Toque em Guardar o que está copiado, ou cole no campo e toque em Guardar. O que parece senha, código de acesso, chave ou número de cartão não é guardado." },
      { titulo: "Achar e reusar", texto: "Busque pelo texto ou pela etiqueta e toque em Copiar para colar onde quiser. Fixe o que usa sempre: os fixados não vencem." },
      { titulo: "Prazo e privacidade", texto: "Cada item vence no prazo escolhido (1, 7 ou 30 dias). Tudo fica cifrado só neste aparelho, na sua conta, e Apagar todo o histórico tira até os fixados." },
      { titulo: "Guardar sozinho", texto: "No NordTool para Windows, toque em Ligar para o texto que você copiar entrar sozinho aqui. Pause quando precisar e escreva os programas que ficam de fora, como KeePass.exe." },
      ajudaNoCanto("Histórico do clipboard"),
    ],
  },
  "/ferramentas/perfis": {
    titulo: "Perfis de trabalho",
    passos: [
      { titulo: "Perfis prontos", texto: "Modo Engenharia, Dev e Edição já vêm com telas sugeridas. Marque e desmarque as telas, troque o nome ou crie um perfil novo. Tudo fica só neste aparelho, na sua conta." },
      { titulo: "Programas", texto: "No NordTool para Windows, o perfil também junta programas do menu Iniciar. As sugestões vêm dos programas instalados, e a busca acha os outros." },
      { titulo: "Abrir", texto: "Abrir este perfil mostra antes o que vai abrir. Os programas abrem, a primeira tela aparece e as outras ficam nos atalhos do perfil. Na paleta, buscar o nome do perfil ou de um programa dele também leva a essa prévia, e buscar uma obra troca para ela e abre a prévia do perfil de engenharia." },
      ajudaNoCanto("Perfis de trabalho"),
    ],
  },
  "/ferramentas/integracoes": {
    titulo: "Integrações",
    passos: [
      { titulo: "No Windows", texto: "No NordTool para Windows aparecem o estado do Defender e se este computador está lembrado no cofre do Windows. O acesso guardado nunca é a sua senha e nunca aparece na tela. Dá para abrir a Segurança do Windows e esquecer este computador, com confirmação." },
      { titulo: "Links de assistentes", texto: "Os links que deixam o Gemini, o ChatGPT ou outro assistente ler o seu cronograma aparecem com o último uso. Os parados há mais de 60 dias vêm em destaque. Revogar pede confirmação aqui mesmo, e um link novo se cria no Cronograma." },
      ajudaNoCanto("Integrações"),
    ],
  },
  "/ferramentas/monitores": {
    titulo: "Monitores",
    passos: [
      { titulo: "Cada monitor", texto: "A tela mostra o nome, qual é o principal, a resolução, a frequência e a escala de cada monitor, e um desenho da posição quando há mais de um. Funciona só no NordTool para Windows." },
      { titulo: "Avisos", texto: "Quando o monitor aceita mais do que está usando, a tela avisa: resolução abaixo da do próprio monitor deixa a imagem borrada, e mais Hz deixa o movimento mais suave." },
      { titulo: "Trocar", texto: "Escolha o modo e aperte Trocar. O novo modo vale até você apertar Manter; sem isso, volta sozinho em 15 segundos, por exemplo se a tela ficar preta." },
      { titulo: "Perfis", texto: "Salve o modo de todos os monitores com um nome, como Jogo, e aplique depois com um toque. A volta sozinha vale também para os perfis." },
      ajudaNoCanto("Monitores"),
    ],
  },
  "/ferramentas/processos": {
    titulo: "Processos",
    passos: [
      { titulo: "O que está aberto", texto: "Cada programa aparece uma vez, com quantos processos ele abriu, a memória e o processador somados e uma frase do que ele é. Funciona só no NordTool para Windows." },
      { titulo: "Do Windows", texto: "Os processos do próprio Windows ficam escondidos e, quando mostrados, vêm marcados como do Windows, não mexa. O processador aparece a partir da segunda leitura." },
      { titulo: "Só olha", texto: "A tela não encerra nem muda nada. Use a busca e a ordem para achar o que está pesando no computador." },
      ajudaNoCanto("Processos"),
    ],
  },
  "/ferramentas/perifericos": {
    titulo: "Periféricos",
    passos: [
      { titulo: "O que está ligado", texto: "Mouses, teclados e o som (fones, headsets, caixas e microfones) que o Windows vê, com o fabricante e se estão por USB, Bluetooth ou por dentro." },
      { titulo: "Funciona?", texto: "Cada um diz se está funcionando ou qual é o problema, como sem driver ou desativado. Os repetidos que o Windows conta mais de uma vez aparecem juntos." },
      { titulo: "Só olhando", texto: "Nada é trocado, instalado nem desligado. Ligou ou tirou um aparelho? Use Ler de novo." },
      ajudaNoCanto("Periféricos"),
    ],
  },
  "/ferramentas/catalogo-iso": {
    titulo: "Catálogo de ISOs",
    passos: [
      { titulo: "Conferir", texto: "Escolha uma ou mais ISOs do aparelho. O NordTool calcula o SHA-256 lendo o arquivo aos poucos; nada é enviado, movido ou apagado." },
      { titulo: "Soma esperada", texto: "Cole a soma que o site de origem mostra, ou escolha o arquivo de somas dele (SHA256SUMS, .sha256). Confere quer dizer que a imagem é igual à publicada." },
      { titulo: "Catálogo", texto: "Cada ISO fica com a soma, o resultado e uma nota, só neste aparelho. O aviso azul mostra a mesma imagem com nomes diferentes, e o CSV leva tudo para uma planilha." },
      ajudaNoCanto("Catálogo de ISOs"),
    ],
  },
  "/ferramentas/visualizador-ifc": {
    titulo: "Visualizador IFC",
    passos: [
      { titulo: "Abrir IFC", texto: "Escolha o modelo em .ifc, exportado do Revit, do ArchiCAD ou de outro programa BIM. Ele abre no próprio aparelho, no site, no app e no Exe." },
      { titulo: "Árvore e busca", texto: "A árvore vai do projeto ao edifício, aos pavimentos e aos elementos de cada um. A busca acha um elemento pelo nome ou pelo tipo, como parede ou porta." },
      { titulo: "Propriedades", texto: "Escolha um elemento para ver as propriedades e as quantidades que o modelo traz, como comprimento e área. A vista 3D ainda não existe." },
      ajudaNoCanto("Visualizador IFC"),
    ],
  },
  "/ferramentas/visualizador-dxf": {
    titulo: "Visualizador DXF",
    passos: [
      { titulo: "Abrir DXF", texto: "Escolha a planta em .dxf. Ela abre no próprio aparelho, no site, no app e no Exe. DWG ainda não: exporte como DXF no AutoCAD ou no ZWCad." },
      { titulo: "Camadas e zoom", texto: "Desligue as camadas que atrapalham na lista ao lado. Arraste para mover, use a roda ou os botões para o zoom, e Ver tudo para enquadrar a planta." },
      { titulo: "Croqui", texto: "Croqui: linha e Croqui: retângulo desenham por cima da planta com dois cliques e mostram a medida. Baixar croqui gera um DXF novo só com os traços, para abrir no CAD; a planta original não muda." },
      { titulo: "Comparar revisões", texto: "Com uma planta aberta, Comparar com outra revisão sobrepõe as duas: cinza não mudou, vermelho saiu e verde entrou. Dá para esconder cada grupo, e a medição segue funcionando." },
      { titulo: "Medir", texto: "Em Distância, clique nos pontos e a soma aparece em cima. Em Área, o polígono fecha sozinho. O clique encosta na ponta mais próxima, e a medida sai na unidade do desenho." },
      { titulo: "Notas e PDF", texto: "Nota põe um número no ponto clicado, com comentário e foto no painel. Guardar medida leva a distância ou a área para as notas. Baixar PDF gera a vista da tela e a lista das notas com as fotos. Com uma obra escolhida, Enviar ao diário de obra de hoje leva a vista e as fotos das notas para o dia, com as notas na legenda." },
      ajudaNoCanto("Visualizador DXF"),
    ],
  },
  "/ferramentas/visualizador-office": {
    titulo: "Visualizador de Office",
    passos: [
      { titulo: "Abrir arquivo", texto: "Escolha um .docx, .xlsx, .xls, .ods, .csv ou .pptx. O arquivo abre no próprio aparelho, no site, no app e no Exe, sem ser enviado." },
      { titulo: "Planilhas e slides", texto: "Planilhas aparecem aba por aba; as muito grandes mostram as primeiras 1000 linhas. No PowerPoint aparece o texto de cada slide, na ordem." },
      ajudaNoCanto("Visualizador de Office"),
    ],
  },
  "/ferramentas/teste-rede": {
    titulo: "Teste de rede",
    passos: [
      { titulo: "Testar agora", texto: "O teste mede o ping até o seu roteador, o servidor de DNS e um endereço público, e o tempo para achar um site. Leva alguns segundos e só funciona no NordTool para Windows." },
      { titulo: "O diagnóstico", texto: "A frase diz onde a conexão para: Wi-Fi ou cabo, roteador, provedor ou DNS. Os últimos testes ficam guardados só neste aparelho." },
      { titulo: "Velocidade", texto: "Medir velocidade baixa e envia cerca de 17 MB pelo teste gratuito da Cloudflare e diz o que a sua internet aguenta. Funciona também no site e no app, e só roda quando você aperta." },
      ajudaNoCanto("Teste de rede"),
    ],
  },
  "/ferramentas/wifi": {
    titulo: "Analisador de Wi-Fi",
    passos: [
      { titulo: "Redes ao redor", texto: "A lista mostra cada rede com o sinal, o canal, a faixa e a segurança; a sua aparece em verde. Procurar de novo faz uma busca nova, que leva alguns segundos. Funciona só no NordTool para Windows." },
      { titulo: "Canal menos disputado", texto: "O quadro ao lado mostra quanto cada canal está ocupado pelas redes vizinhas. Se valer a pena, a dica diz para qual canal trocar nas configurações do seu roteador." },
      ajudaNoCanto("Analisador de Wi-Fi"),
    ],
  },
  "/ferramentas/fixar-topo": {
    titulo: "Fixar no topo",
    passos: [
      { titulo: "O atalho", texto: "Clique na janela que quer deixar por cima e aperte Win + Ctrl + T. Apertar de novo solta. Funciona só no NordTool para Windows." },
      { titulo: "A lista", texto: "Aqui aparecem as janelas que o NordTool fixou, com Soltar em cada uma. Janela de programa aberto como administrador não pode ser marcada, então o NordTool não a fixa e avisa." },
      ajudaNoCanto("Fixar no topo"),
    ],
  },
  "/ferramentas/design": {
    titulo: "Design livre",
    passos: [
      {
        titulo: "Design livre",
        texto: "Escolha o tamanho da folha e adicione textos, formas, ícones de segurança e imagens do aparelho. Arraste, gire e redimensione; agrupe, mude a ordem das camadas e escolha cores por hexadecimal ou RGB. {obra} e {data} viram o nome da obra e a data de hoje.",
      },
      {
        titulo: "Guardar e baixar",
        texto: "\"Guardar rascunho\" deixa o design e as imagens neste aparelho para continuar depois. PNG e PDF baixam o resultado. Para guardar na conta e reaproveitar como modelo, use a Placa livre em Placas.",
      },
      ajudaNoCanto("Design livre"),
    ],
  },
  "/ferramentas/editor-pdf": {
    titulo: "Editor de PDF",
    passos: [
      cabecalho("Editor de PDF", "Abra um arquivo do aparelho. Use as setas para reorganizar as páginas e o botão de girar para mudar a orientação."),
      {
        titulo: "Inserir uma assinatura",
        texto: "Carregue uma imagem PNG ou JPG da assinatura, ajuste a largura e toque na prévia para colocar. Depois baixe uma cópia. O original não muda e a imagem não substitui uma assinatura digital com certificado.",
      },
      ajudaNoCanto("Editor de PDF"),
    ],
  },
  "/ferramentas/editor-imagem": {
    titulo: "Editor de imagem",
    passos: [
      {
        titulo: "Editor de imagem",
        texto: "Abra uma imagem (ou comece em branco) e toque em Adicionar camada para desenhar por cima sem mexer no fundo. Use Camadas no celular para mostrar, esconder e ordenar. Baixe o resultado em PNG ou JPG. É o mesmo editor do relatório fotográfico, das placas e do bloco de notas.",
      },
      { titulo: "Começar do zero", texto: "Sem imagem aberta, escolha a cor de fundo e um tamanho pronto: capa de apresentação, capa de relatório A4, post, story ou miniatura de vídeo. Outro tamanho cria a imagem nas medidas que você digitar." },
      ajudaNoCanto("Editor de imagem"),
    ],
  },
  "/organizacional/fluxograma": {
    titulo: "Fluxo de atividades",
    passos: [
      cabecalho("Fluxo de atividades", "Os fluxos são da equipe: todos com acesso veem e editam o mesmo mapa."),
      {
        titulo: "Criar e abrir",
        texto: "Crie um mapa escolhendo o layout (mapa, árvore, organograma ou linha do tempo; dá para trocar depois) e toque num card para abrir. Tudo salva sozinho.",
        alvo: { css: "button", texto: "Novo" },
      },
      {
        titulo: "Teclado e toque",
        texto: "Com um tópico selecionado: Tab cria um filho, Enter um irmão, F2 (ou começar a digitar) edita, Delete apaga, Espaço recolhe o ramo e as setas navegam. Arraste um tópico sobre outro para mudar de ramo; arraste o fundo para mover a tela e use Ctrl + rodinha ou a pinça para zoom. Ctrl+Z desfaz.",
      },
      {
        titulo: "Detalhes e exportar",
        texto: "No painel ao lado mude cor, ícone, nota e link do tópico. \"Colar tópicos\" transforma uma lista com recuo em ramos. PNG e PDF baixam o mapa inteiro.",
      },
      {
        titulo: "Responsável, prazo e status",
        texto: "Cada etapa tem responsável, prazo e status (a fazer, fazendo, feito, bloqueado). O prazo vencido fica em vermelho e o resumo acima do mapa conta as etapas de cada status. Toda etapa com prazo aparece no Cronograma semanal de quem criou o fluxo e acompanha o mapa (nome, prazo e status). Se outra pessoa salvar ao mesmo tempo, a tela avisa e oferece recarregar, sem apagar o que ela fez.",
      },
      ajudaNoCanto("Fluxo de atividades"),
    ],
  },
  "/organizacional/projetos": {
    titulo: "Controle de projetos",
    passos: [
      cabecalho("Controle de projetos", "Para quem cada folha de projeto foi liberada, com as reentregas em destaque."),
      {
        titulo: "Nova entrega",
        texto: "Projeto, disciplina, folha e Liberado para. O nome só pode ser de quem está ativo no TRC da obra (tela Treinamentos), com a função ao lado. Se a folha já foi para a mesma pessoa, a tela avisa que é a 2ª, 3ª entrega…",
        alvo: { css: "button", texto: "Nova entrega" },
      },
      {
        titulo: "Entregas e Dashboard",
        texto: "O histórico mostra data, quem liberou e para quem. O Dashboard conta os projetos entregues, as entregas por pessoa, equipe e disciplina e as folhas com mais reentregas.",
        alvo: { css: '[data-tutorial="projetos-abas"]' },
      },
      ajudaNoCanto("Controle de projetos"),
    ],
  },
  "/treinamentos": {
    titulo: "Treinamentos",
    passos: [
      cabecalho("Treinamentos", "O checklist de quem já foi treinado na obra, alimentado pela planilha do TRC ou por qualquer outra."),
      {
        titulo: "Modelos → Importar → Checklist",
        texto: "1) Crie o modelo dizendo o que é cada coluna da planilha (\"Funcionário\" ou \"Colaborador\" entram no mesmo lugar). 2) Importe o Excel ou CSV, veja a prévia com erros e duplicados e grave. 3) Acompanhe o checklist. Reimportar atualiza, não duplica.",
        alvo: { css: '[data-tutorial="treinamentos-etapas"]' },
      },
      ajudaNoCanto("Treinamentos"),
    ],
  },
  "/organizacional/diario-obras": {
    titulo: "Diário de obras",
    passos: [
      cabecalho("Diário de obras", "Cada dia da obra com fotos e legendas; ao fechar o dia, o PDF sai pronto no padrão do Relatório fotográfico."),
      {
        titulo: "Registrar hoje",
        texto: "Abra o dia de hoje, tire as fotos em sequência ou envie várias da galeria e escreva a legenda do que aconteceu. \"Outro dia\" registra um dia que passou.",
        alvo: { css: "button", texto: "Registrar hoje" },
      },
      {
        titulo: "Dias e período",
        texto: "Em Dias ficam os dias registrados. Em Período, escolha de quando a quando (ou dias específicos) para um PDF único ou um vídeo de evolução com as fotos em ordem e a data na tela; os dois se compartilham pelo WhatsApp num toque.",
        alvo: { css: '[data-tutorial="diario-abas"]' },
      },
      ajudaNoCanto("Diário de obras"),
    ],
  },
  "/mapeamentos/relatorio-fotografico": {
    titulo: "Relatório fotográfico",
    passos: [
      cabecalho("Relatório fotográfico", "Fotos organizadas por item, prontas para virar PDF no padrão da obra."),
      {
        titulo: "Modelos",
        texto: "Para quem administra: monte os modelos com fonte, cabeçalho, ícone no canto e marca d'água. O cabeçalho repete em todas as páginas do PDF.",
        alvo: { css: "button", texto: "Modelos" },
      },
      {
        titulo: "Novo relatório",
        texto: "Escolha o modelo e o layout das fotos. No relatório, tire fotos em sequência: refazer, próxima, legenda, novo item e finalizar ficam todos num toque.",
        alvo: { css: "button", texto: "Novo relatório" },
      },
      {
        titulo: "Buscar e filtrar",
        texto: "Procure pelo título, local ou fase e filtre por rascunho ou concluído.",
        alvo: { css: '[aria-label="Buscar relatório"]', pai: 2 },
      },
      {
        titulo: "Seus relatórios",
        texto: "Abra um relatório para continuar. Toque numa foto para ampliar, cortar, girar e riscar (setas, círculos, quadrados e cores). Cada item começa numa página nova do PDF. Para trocar o modelo depois, toque no nome do modelo (com o lápis) no alto do relatório: nada do que já foi preenchido se perde.",
        alvo: { css: 'ul[aria-label="Relatórios"]' },
      },
      ajudaNoCanto("Relatório fotográfico"),
    ],
  },
  "/organizacional/controle-chaves": {
    titulo: "Controle de chaves",
    passos: [
      cabecalho("Controle de Chaves", "Controle de quem retirou cada chave e ferramenta da obra."),
      {
        titulo: "Painel e histórico",
        texto: "No Painel você vê o que está em campo agora; ele se atualiza sozinho a cada minuto. No Histórico, todas as retiradas, com busca, período, status, páginas e exportação para Excel ou PDF.",
        alvo: { css: "button", texto: "Histórico", pai: 1 },
      },
      {
        titulo: "Receber por código",
        texto: "Digite o código do comprovante (ou só o número) e confirme a devolução. Se o aparelho tiver câmera, Ler QR lê a etiqueta da chave.",
        alvo: { css: "label", texto: "Receber por código", pai: 1 },
      },
      {
        titulo: "Os números",
        texto: "Quantas chaves estão em campo, no quadro, já entregues e atrasadas. Toque num número para ver a lista.",
        alvo: { css: "span", texto: "Em campo", pai: 2 },
      },
      {
        titulo: "Nova retirada",
        texto: "Escolha a chave ou ferramenta (uma ou várias), quem está levando, até quando devolve e o motivo. Quem libera é você. No fim sai um comprovante para copiar ou mandar no WhatsApp.",
        alvo: { css: "button", texto: "Nova Retirada" },
      },
      {
        titulo: "Retiradas em aberto",
        texto: "O que ainda não voltou, separado em chaves e ferramentas, com há quanto tempo está em campo. Marque várias para receber de uma vez, ou clique no nome para ver a linha do tempo da chave.",
        alvo: { css: "h3", texto: "Retiradas em aberto", pai: 2 },
      },
      ajudaNoCanto("Controle de chaves"),
    ],
  },
  "/organizacional/cronograma": {
    titulo: "Cronograma semanal",
    passos: [
      cabecalho("Cronograma Semanal", "As demandas e a rotina da semana."),
      {
        titulo: "Três jeitos de ver",
        texto: "Kanban mostra as colunas por status; Lista mostra tudo em tabela; Rotina mostra as tarefas que se repetem.",
        alvo: { css: "button", texto: "Kanban", pai: 1 },
      },
      {
        titulo: "Buscar e filtrar",
        texto: "Procure pela demanda ou observação, filtre por categoria e por de quem é (as suas ou as compartilhadas com você).",
        alvo: { css: 'input[placeholder^="Buscar demanda"]', pai: 2 },
      },
      {
        titulo: "Nova demanda",
        texto: "Crie uma demanda com categoria, prazo e observação. Dá para compartilhar com outras pessoas da obra. Uma demanda pode durar vários dias: preencha “Começa em” e “Termina em”, ou na Rotina toque em “Selecionar dias” e depois no primeiro e no último dia no calendário. Se o dia escolhido já estiver cheio, a Lugia mostra um dia mais livre ali perto.",
        alvo: { css: "button", texto: "Nova demanda" },
      },
      {
        titulo: "Criar pelo chat",
        texto: "Escreva do seu jeito e a demanda sai montada na hora, sem IA: “Reunião de obra toda segunda e quarta às 9h”, “Ligar para o fornecedor amanhã às 14h”, “Pagar a conta até dia 15”, “Férias de 15 a 20/12”. Uma por linha; detalhes entre parênteses e #tag. Depois é só Criar, Revisar ou escrever um ajuste (“muda para quinta às 10h”).",
        alvo: { css: "button", texto: "Criar pelo chat" },
      },
      {
        titulo: "O kanban",
        texto: "Arraste os cartões entre as colunas para mudar o status. Clique num cartão para editar. Os de outra pessoa aparecem com cadeado.",
        alvo: { css: "section" },
      },
      {
        titulo: "Exportar imagem",
        texto: "Na Lista e na Rotina (semana ou mês), Exportar imagem monta uma imagem caprichada com as demandas filtradas e as observações, pronta para baixar ou mandar no WhatsApp. Os filtros que você deixa ficam guardados para a próxima vez.",
        alvo: { css: "button", texto: "Exportar imagem" },
      },
      ajudaNoCanto("Cronograma"),
    ],
  },
  "/organizacional/medicoes": {
    titulo: "Medições",
    passos: [
      cabecalho("Medições", "Os boletins de medição dos contratos da obra."),
      {
        titulo: "Pendentes e nova medição",
        texto: "Quantas medições estão pendentes e quanto somam. Em Nova medição você lança contrato, empresa, memorial e valor.",
        alvo: { css: '[aria-label="Resumo"]' },
      },
      {
        titulo: "Filtros",
        texto: "Filtre pelo status (o número ao lado é quantas há) e busque por contrato, empresa ou memorial.",
        alvo: { css: 'section[aria-label="Filtros"]' },
      },
      {
        titulo: "Salva sozinho",
        texto: "As mudanças são salvas automaticamente; aqui aparece se está salvando ou se está tudo salvo.",
        alvo: { css: '[role="status"][aria-live="polite"]' },
      },
      ajudaNoCanto("Medições"),
    ],
  },
  "/gestao/financeiro": {
    titulo: "Gestão financeira",
    passos: [
      cabecalho("Financeiro", "Suas finanças: quanto entra, quanto sai e quanto sobra."),
      {
        titulo: "As seções",
        texto: "Resumo mostra o mês; Extrato lista e lança entradas e saídas; Dashboard tem os gráficos; Investimentos acompanha as aplicações.",
        alvo: { css: '[role="tablist"]' },
      },
      {
        titulo: "De quem",
        texto: "Veja tudo junto ou só de uma pessoa. As pessoas e categorias são cadastradas em Gerenciar cadastros.",
        alvo: { css: '[aria-label="De quem"]' },
      },
      ajudaNoCanto("Financeiro"),
    ],
  },
  "/gestao/treinos": {
    titulo: "Treinos",
    passos: [
      cabecalho("Treinos", "Suas fichas de treino e quantos treinos você fez nesta semana."),
      {
        titulo: "Treino, Dieta e Medidas",
        texto: "Três partes: Treino (fichas e frequência), Dieta (calculadora, metas, pratos e receitas) e Medidas corporais (peso, circunferências e gordura estimada).",
        alvo: { css: '[aria-label="Partes dos treinos"]' },
      },
      {
        titulo: "Dias do mês",
        texto: "Toque num dia para marcar o treino feito. A faixa mostra a frequência do mês, os dias treinados e a sua sequência atual.",
        alvo: { css: '[aria-label="Treinos do mês"]' },
      },
      {
        titulo: "Nova ficha",
        texto: "Monte uma ficha com os exercícios, séries, repetições, carga e os dias da semana.",
        alvo: { css: "button", texto: "Nova ficha" },
      },
      {
        titulo: "Treino de hoje",
        texto: "As fichas marcadas para hoje aparecem aqui. Toque para começar: o modo treino marca cada série e conta o descanso.",
        alvo: { css: '[aria-label="Treino de hoje"]' },
      },
      {
        titulo: "Suas fichas",
        texto: "Cada ficha mostra os dias, os exercícios e quando foi a última vez. Use o lápis para editar e Treinar para começar.",
        alvo: { css: 'ul[aria-label="Fichas de treino"]' },
      },
      {
        titulo: "Histórico",
        texto: "Todo treino concluído fica registrado aqui, com a duração e o que foi feito.",
        alvo: { css: '[aria-label="Histórico"]' },
      },
      ajudaNoCanto("Treinos"),
    ],
  },
  "/gestao/academico": {
    titulo: "Desenvolvimento acadêmico",
    passos: [
      cabecalho("Desenvolvimento acadêmico", "Seus cursos: a ementa, as matérias por semestre, o material de cada uma e as provas e entregas."),
      {
        titulo: "Novo curso",
        texto: "Dê o nome, a instituição, o período e a ementa e cole a lista de matérias, uma por linha. Uma linha \"1º semestre\" vale para as de baixo, e o professor e o semestre podem vir depois de \" - \" (ex.: Cálculo I - Prof. Ana - 1). Marque para criar um caderno no Bloco de notas para cada matéria.",
        alvo: { css: "button", texto: "Novo curso" },
      },
      {
        titulo: "Cursos",
        texto: "Toque num curso para ver a ementa e as matérias agrupadas por semestre, em cards ou em lista.",
        alvo: { css: 'ul[aria-label="Cursos"]' },
      },
      {
        titulo: "Dentro da matéria",
        texto: "O material da matéria são os cadernos, planilhas e documentos do Bloco de notas com a etiqueta dela: abra aqui mesmo, crie um novo ou traga um que já existe. No Bloco de notas eles aparecem com a etiqueta da matéria.",
      },
      {
        titulo: "Provas e entregas",
        texto: "Cadastre a data, a matéria e o tipo (prova, entrega ou trabalho). Cada uma vira uma demanda da categoria Acadêmica no Cronograma semanal: mudar a data lá muda aqui, e excluir aqui tira de lá.",
      },
      ajudaNoCanto("Desenvolvimento acadêmico"),
    ],
  },
  "/gestao/repertorio": {
    titulo: "Estúdio",
    passos: [
      cabecalho("Estúdio", "O seu canto musical: as músicas e cifras de todos do NordTool, para tocar junto, criar e gravar."),
      {
        titulo: "Enviar uma música",
        texto: "Escolha ou arraste um MP3, WAV, M4A, OGG ou FLAC. Ao abrir, reconheço o tom, o BPM, os acordes e as notas do baixo. A música vai para o NordTool (até 15 MB cada) e abre em qualquer aparelho, com a cifra e os ajustes; a nuvem verde mostra o que já está lá. A aba é aberta a todos: qualquer pessoa toca e edita as músicas e as criações, cada uma mostra quem criou (e quem editou por último) e só quem criou exclui.",
        alvo: { css: "button", texto: "Enviar uma música" },
      },
      {
        titulo: "No player",
        texto: "Mude o tom (− e +) e o andamento sem um mexer no outro; em \"Separar faixas\" (no ícone de ajustes) saem voz, baixo, bateria e outros, com volume, mudo e solo. Escolha o instrumento: as notas descem com o nome (C, G, F#… ou Dó, Sol, Fá#…) e a casa, e acendem no braço (ou no teclado) na hora de tocar; a próxima já aparece marcada. Em \"Todas as notas\", o braço mostra todas em cinza e só a que toca muda de cor. No baixo e no violão, \"Mapa do braço\" mostra o braço em pé com todas as notas coloridas pela letra (C verde, D vermelho, E amarelo…), e a que toca acende com um anel. \"Sintetizador\" toca essas notas com som do instrumento escolhido junto com a música (no tom e no andamento escolhidos), com volume próprio.",
      },
      {
        titulo: "Letra e cifra",
        texto: "Cole a cifra como no Cifra Club: a linha atual fica em destaque e a letra rola sozinha. Se a hora de alguma linha não bater, use \"Marcar linhas\" e toque Enter quando cada uma começar. Em \"Mostrar\", escolha ver a cifra e o instrumento juntos, só a cifra ou só o instrumento.",
      },
      {
        titulo: "Linha do tempo dos acordes",
        texto: "Em \"Linha do tempo\", cada acorde da cifra vira um bloco na hora em que entra, com a forma de onda da música e a letra embaixo. Arraste um acorde: os que vêm depois vão junto (ou escolha \"Só este\"). Clique num acorde para ouvir e ir até ele; com a música tocando, \"Pôr aqui\" (Enter) leva o escolhido para aquele ponto e já passa para o próximo. ←/→ ajustam o escolhido; \"Automático\" volta às horas das linhas. O instrumento e a letra seguem essas horas.",
      },
      {
        titulo: "Ajustes",
        texto: "O ícone de ajustes, no canto de cima, guarda as opções menos usadas: ver as notas como C, D, E ou Dó, Ré, Mi, com sustenido (C#, o padrão) ou bemol (Db); o que mostrar; o tamanho da letra, o tom da cifra, rolar sozinha e marcar linhas; se o instrumento segue a cifra ou o áudio, todas as notas, a queda e o volume e o timbre do sintetizador; separar faixas e refazer a análise. Esc ou um clique fora fecha.",
        alvo: { css: '[aria-label="Ajustes"]' },
      },
      {
        titulo: "Escrever a cifra",
        texto: "Em \"Escrever cifra\", cole a letra ou toque em \"Identificar letra\" e depois em \"Escrever os acordes\". A letra fica numa área grande e os acordes em pads embaixo, como na aba Criar: arraste um pad (ou um acorde já posto) e solte em cima da sílaba — uma marca mostra onde ele vai cair. Também dá para clicar na sílaba e tocar no pad (teclas 1 a 8). O tempo de cada linha eu acho sozinho, e a cifra rola com a música. Escolhendo uma linha: \"Ouvir\" toca só ela e \"Cifra da linha\" escreve os acordes daquele trecho.",
      },
      {
        titulo: "Instrumento online",
        texto: "Toque baixo, teclado, violão, sintetizador ou bateria na tela (várias notas de uma vez) ou pelo teclado do computador: A S D F… são as teclas brancas, W E T Y U as pretas, Z/X mudam a oitava e Shift segurado sustenta; na bateria, A é o bumbo e S a caixa. Escolha o timbre (baixo slap, piano, órgão, guitarra distorcida, pad…), toque no braço do baixo ou do violão e, em \"Mais ferramentas\", transponha, destaque uma escala, toque um acorde inteiro com uma tecla e ajuste a força. Tem metrônomo.",
        alvo: { css: "button", texto: "Instrumento online" },
      },
      {
        titulo: "Ouvir os acordes e as notas",
        texto: "Clique no nome de um acorde na cifra para ouvir como o instrumento escolhido toca e ver as notas acesas no braço ou no teclado. Clicar numa nota do braço, do mapa do braço ou do teclado também toca o som dela. \"Instrumento online\", na barra de cima, abre o instrumento para tocar junto com a música, e ao lado do tempo fica o volume da música (o alto-falante tira o som). Quando algo está carregando (análise, separar faixas, identificar letra), aparece um aviso no canto com \"Cancelar\" e a tela continua livre.",
      },
      {
        titulo: "Reconhecer nota no baixo",
        texto: "Com o baixo escolhido no player (ou no Instrumento online, no Baixo), \"Reconhecer nota\" ouve pelo microfone: toque uma nota (direto ou numa caixinha de som perto do celular) e ela aparece bem grande, com a cor dela, o afinador (afinado, alto ou baixo) e todos os lugares do braço onde ela fica, com o mais fácil marcado. A sensibilidade ajusta para som baixinho ou ambiente barulhento.",
      },
      {
        titulo: "Compartilhar a cifra",
        texto: "No player, \"Compartilhar\" manda a cifra (no tom que você está vendo, sem o áudio) para pessoas do NordTool, com um recado se quiser, e gera uma imagem bonita da cifra para baixar ou mandar pelo celular. O que mandam para você aparece direto em \"Músicas\", em \"Compartilhadas com você\": dá para mudar o tom, baixar a imagem e pôr a cifra numa música sua.",
      },
      {
        titulo: "Criar",
        texto: "Monte uma música faixa por faixa: escolha o BPM e os compassos, adicione bateria, baixo, teclado, violão ou sintetizador e escreva as notas na grade (no modo \"Pôr notas\", um clique marca um quadradinho e arrastar estica; no modo \"Selecionar\", arraste um retângulo para copiar, colar em qualquer faixa, duplicar, apagar ou mover com as setas), ou toque em \"Gravar\" e toque o instrumento com o metrônomo (um compasso de contagem antes). Cada faixa tem volume, mudo e solo; \"Dobrar\" repete a música, \"WAV\" baixa o áudio e \"Mandar para Músicas\" abre no player.",
        alvo: { css: '[role="tab"]', texto: "Criar" },
      },
      {
        titulo: "Editar as gravações",
        texto: "Em \"Gravação\" → \"Galeria\", clicar num vídeo abre a prévia, com Editar, Renomear, Baixar e Apagar (a claquete no canto vai direto ao editor). “Baixar” salva uma cópia em Downloads mostrando o progresso; o original continua na Galeria, e se der erro é só tentar de novo. No editor: corte, apare, mude a ordem, ponha transições, legendas e textos. Se a gravação guardou cada câmera separada, refaça o layout por trecho (uma câmera menor em cima ou embaixo da principal, lado a lado…), destaque o áudio de uma câmera num trecho (o solo de guitarra) e volte ao normal no fim, trate o áudio (ronco, chiado, equalizador, compressor, ganho) e importe o áudio da mesa, que se encaixa sozinho no vídeo (com ajuste fino em milissegundos). \"Exportar\" grava o vídeo final na Galeria.",
        alvo: { css: '[role="tab"]', texto: "Gravação" },
      },
      {
        titulo: "Sala de Voz (call)",
        texto: "Em \"Gravação\" → \"Call / Sala de Voz\", crie uma sala e abra a lista de salas para até 7 músicos entrarem. Cada um tem volume próprio; dá para silenciar o microfone, ensurdecer e ver quem está falando. Se a internet cair, volta sozinho para a mesma sala. A call continua enquanto você usa a Mesa: ela recebe a mistura do Estúdio, e a gravação leva a voz de cada participante numa trilha separada, que o editor da Galeria abre com volume, mudo e solo por pessoa, além do Master. Na Mesa, \"Sincronia com as câmeras\" segura a música de fundo e o metrônomo o tanto que a imagem das câmeras demora para chegar, para a gravação sair sincronizada (medido sozinho, ou acerte à mão).",
        alvo: { css: '[role="tab"]', texto: "Gravação" },
      },
      ajudaNoCanto("Estúdio"),
    ],
  },
  "/gestao/marketing": {
    titulo: "Marketing",
    passos: [
      cabecalho("Marketing", "Suas contas do YouTube, Instagram e TikTok num lugar só, para divulgar o NordTool."),
      {
        titulo: "Conectar as contas",
        texto: "Em Contas, toque em Conectar: o login é feito na própria rede (o NordTool nunca vê a sua senha). No Instagram, a conta precisa ser profissional (criador ou empresa).",
        alvo: { css: '[role="tab"]', texto: "Contas" },
      },
      {
        titulo: "Publicar",
        texto: "Em Publicar, escolha o vídeo (vertical 9:16 funciona em todas), escreva título e legenda, marque as contas e toque em Compartilhar. O andamento de cada rede aparece ao lado. No TikTok, a visibilidade precisa estar disponível para a conta. Se a fila privada estiver ativa, você pode escolher um horário e confirmar o envio como Somente eu.",
        alvo: { css: '[role="tab"]', texto: "Publicar" },
      },
      {
        titulo: "Painel",
        texto: "O Painel junta seguidores e views de todas as contas e mostra os posts recentes de cada uma, com views, curtidas e comentários.",
        alvo: { css: '[role="tab"]', texto: "Painel" },
      },
      ajudaNoCanto("Marketing"),
    ],
  },
  "/gestao/casamento": {
    titulo: "Casamento",
    passos: [
      cabecalho("Casamento", "Organização do casamento em um lugar só."),
      {
        titulo: "As seções",
        texto: "Dashboard com o resumo, Fornecedores com orçamentos e pagamentos, Convidados com confirmações e Marcos com as datas importantes.",
        alvo: { css: '[role="tablist"]' },
      },
      {
        titulo: "Exportar tudo",
        texto: "Baixa uma planilha com fornecedores, convidados e marcos.",
        alvo: { css: "button", texto: "Exportar tudo" },
      },
      {
        titulo: "Salva sozinho",
        texto: "Não tem botão de salvar: aqui aparece quando está salvando e quando está tudo salvo.",
        alvo: { css: '[role="status"][aria-live="polite"]' },
      },
      ajudaNoCanto("Casamento"),
    ],
  },
  "/gestao/caixinha": {
    titulo: "Caixinha",
    passos: [
      cabecalho("Caixinha", "O controle das despesas pagas pela caixinha."),
      {
        titulo: "Novo lançamento",
        texto: "Lance a despesa com data, responsável, insumo, valor e os comprovantes (foto ou PDF).",
        alvo: { css: "button", texto: "Novo lançamento" },
      },
      {
        titulo: "Responsáveis, planilha e PDF",
        texto: "Responsáveis cadastra quem usa a caixinha. Exportar baixa a planilha da lista. PDF único junta o resumo e todos os comprovantes.",
        alvo: { css: "button", texto: "Responsáveis", pai: 1 },
      },
      {
        titulo: "Planilha modelo da empresa",
        texto: "Em Planilha modelo, envie o Excel que a empresa pede e marque a coluna de cada dado (data, descrição, valor…) e a primeira linha. Depois, o mesmo botão baixa juntos esse Excel preenchido com os lançamentos da lista (com a formatação e as fórmulas do modelo) e o PDF único. A engrenagem ao lado troca o modelo, que fica guardado neste aparelho.",
        alvo: { css: "button", texto: "Planilha modelo" },
      },
      {
        titulo: "Resumo",
        texto: "O total de despesas, o que já foi pago e o que ainda falta pagar.",
        alvo: { css: 'section[aria-label="Resumo"]' },
      },
      {
        titulo: "Filtros",
        texto: "Filtre por responsável, situação, período (ou Este mês) e busque pelo insumo.",
        alvo: { css: 'section[aria-label="Filtros"]' },
      },
      {
        titulo: "Os lançamentos",
        texto: "Clique no título da coluna para filtrar. Marque lançado e pago direto na linha; os comprovantes abrem com um clique.",
        alvo: [{ css: "table" }, { css: "p", texto: "lançamento(s)" }],
      },
      ajudaNoCanto("Caixinha"),
    ],
  },
  "/configuracoes": {
    titulo: "Configurações",
    passos: [
      cabecalho("Configurações", "Sua conta e os ajustes da ferramenta, separados por categoria."),
      {
        titulo: "Buscar",
        texto: "Digite o que procura (senha, tema, pix...) e escolha o resultado: a tela vai até a opção e a destaca.",
        alvo: { css: "#busca-configuracoes" },
      },
      {
        titulo: "Categorias",
        texto: "Conta e perfil, Obra e empreendimentos, Aparência, Notificações, Sobre e aplicativo e, para quem administra, Integrações e Administração. Toque numa para ir direto a ela.",
        alvo: { css: 'nav[aria-label="Categorias das configurações"]' },
      },
      {
        titulo: "Sua conta",
        texto: "Edite seu avatar, troque o e-mail de login ou a senha, ou saia da conta.",
        alvo: { css: '[aria-labelledby="config-conta"]' },
      },
      {
        titulo: "App Android",
        texto: "Só aparece dentro do app: mostra a versão instalada e a mais nova. Toque em Verificar atualizações para o app baixar a versão nova na hora; você só autoriza a instalação.",
        alvo: { css: '[aria-labelledby="config-app-android"]' },
      },
      {
        titulo: "Aparência",
        texto: "Escolha o tema claro, escuro ou igual ao do aparelho para todas as telas, e veja quais telas têm tema próprio.",
        alvo: { css: '[aria-labelledby="config-aparencia"]' },
      },
      {
        titulo: "Administração",
        texto: "Obras e fases cadastra as obras; Equipe e cargos monta a hierarquia; Acessos aprova cadastros novos (escolhendo a obra e as fases) e libera o que cada pessoa pode ver. Lá você também troca o e-mail de alguém e reseta a senha de quem esqueceu.",
        alvo: { css: '[aria-labelledby="config-administracao"]' },
      },
      {
        titulo: "Pix de contribuição",
        texto: "Só administradores: cadastre a chave Pix, o nome e a cidade de quem recebe. Todos passam a ver o botãozinho debaixo do SAC com o QR Code e a chave. Remover Pix tira o botão.",
        alvo: { css: '[aria-labelledby="config-pix"]' },
      },
      {
        titulo: "Controle de chaves",
        texto: "A obra usada no Painel e no Histórico do Controle de chaves. Administradores do módulo também escolhem aqui quais cargos podem liberar chaves.",
        alvo: { css: '[aria-labelledby="config-controle-chaves"]' },
      },
      {
        titulo: "Cadastros e filtros",
        texto: "Mais abaixo: os cadastros do Controle de chaves, o pré-carregamento de filtros, a grade de horários e o mapeamento de unidades. Clique para abrir cada um.",
        alvo: { css: "h3", texto: "Cadastros", pai: 3 },
      },
      ajudaNoCanto("Configurações"),
    ],
  },
  "/conta/avatar": {
    titulo: "Meu avatar",
    passos: [
      cabecalho("Meu avatar", "Seu boneco em pixel: aparece no menu e no canteiro da home."),
      {
        titulo: "Prévia",
        texto: "Veja como está ficando. Sortear cria um aleatório, Desfazer volta ao salvo. Não esqueça de Salvar avatar.",
        alvo: { css: '[aria-label="Prévia"]' },
      },
      {
        titulo: "Monte do seu jeito",
        texto: "Escolha função, pele, cabelo, roupa e acessórios. Marque as datas comemorativas para o avatar se vestir no Natal, São João…",
        alvo: { css: "section[aria-label]:not([aria-label='Prévia'])" },
      },
      ajudaNoCanto("Meu avatar"),
    ],
  },
  "/conta/email": {
    titulo: "Alterar e-mail",
    passos: [{
      titulo: "Alterar e-mail",
      texto: "Digite o e-mail novo e a sua senha atual para confirmar. Depois da troca, você entra com o e-mail novo.",
      alvo: { css: "form" },
    }],
  },
  "/conta/senha": {
    titulo: "Alterar senha",
    passos: [{
      titulo: "Alterar senha",
      texto: "Digite a senha atual e a nova duas vezes (mínimo de 10 caracteres). Depois de trocar, use a nova no próximo login.",
      alvo: { css: "form" },
    }],
  },
  "/gestao/davi-job": {
    titulo: "Davi Job",
    passos: [
      cabecalho("Parkour de gatinhos", "Uma tela de amostragem: prova de que dá para criar qualquer coisa no NordTool."),
      {
        titulo: "Como brincar",
        texto: "O jogo tem o próprio tutorial: toque neste ? para ver cada brinquedo, gato e o minigame Caça ao rato.",
        alvo: { css: '[aria-label="Como brincar"]' },
      },
    ],
  },
};

const ROTAS_EM_CONSTRUCAO = Object.entries(DESCRICAO_DAS_TELAS).filter(([, d]) => d === EM_BREVE).map(([r]) => r);

/** Passo a passo da tela do caminho (ou null quando ela não tem). */
export function tutorialDaTela(caminho: string): Tutorial | null {
  const limpo = caminho.length > 1 ? caminho.replace(/\/+$/, "") : caminho;
  if (TUTORIAIS_DAS_TELAS[limpo]) return TUTORIAIS_DAS_TELAS[limpo];
  return ROTAS_EM_CONSTRUCAO.includes(limpo) ? EM_CONSTRUCAO : null;
}

// ---------------------------------------------------------------- posição do balão

export interface Retangulo { x: number; y: number; largura: number; altura: number }

/**
 * Onde o balão fica: embaixo do alvo, se couber; senão em cima; senão ao lado;
 * e, sem alvo (ou alvo enorme), no meio da tela. Sempre dentro da tela.
 */
export function posicionarBalao(
  alvo: Retangulo | null,
  tela: { largura: number; altura: number },
  balao: { largura: number; altura: number },
  margem = 12,
): { x: number; y: number; lado: "baixo" | "cima" | "direita" | "esquerda" | "centro" } {
  const prender = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));
  const centro = {
    x: prender((tela.largura - balao.largura) / 2, margem, tela.largura - balao.largura - margem),
    y: prender((tela.altura - balao.altura) / 2, margem, tela.altura - balao.altura - margem),
  };
  if (!alvo) return { ...centro, lado: "centro" };

  const xCentrado = prender(alvo.x + alvo.largura / 2 - balao.largura / 2, margem, tela.largura - balao.largura - margem);
  const abaixo = alvo.y + alvo.altura + margem;
  if (abaixo + balao.altura <= tela.altura - margem) return { x: xCentrado, y: abaixo, lado: "baixo" };
  const acima = alvo.y - margem - balao.altura;
  if (acima >= margem) return { x: xCentrado, y: acima, lado: "cima" };

  const yCentrado = prender(alvo.y + alvo.altura / 2 - balao.altura / 2, margem, tela.altura - balao.altura - margem);
  const direita = alvo.x + alvo.largura + margem;
  if (direita + balao.largura <= tela.largura - margem) return { x: direita, y: yCentrado, lado: "direita" };
  const esquerda = alvo.x - margem - balao.largura;
  if (esquerda >= margem) return { x: esquerda, y: yCentrado, lado: "esquerda" };

  // Alvo que ocupa a tela toda: o balão vai para baixo, por cima dele.
  return { x: centro.x, y: prender(tela.altura - balao.altura - margem, margem, tela.altura), lado: "centro" };
}

// ---------------------------------------------------------------- já viu o tour?

const PREFIXO = "@NordTool:tutorial_visto:";
export const chaveTutorialVisto = (idUsuario: number | string) => `${PREFIXO}${idUsuario}`;

export function jaViuTutorial(storage: Pick<Storage, "getItem"> | undefined, idUsuario: number | string): boolean {
  try {
    return storage?.getItem(chaveTutorialVisto(idUsuario)) === "1";
  } catch {
    return true; // sem armazenamento: não insiste em abrir o tour toda vez
  }
}

export function marcarTutorialVisto(storage: Pick<Storage, "setItem"> | undefined, idUsuario: number | string): void {
  try {
    storage?.setItem(chaveTutorialVisto(idUsuario), "1");
  } catch {
    // modo privado: só não lembra
  }
}
