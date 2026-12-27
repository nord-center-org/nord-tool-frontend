export interface TemaEntrada {
  ambiente: string;
  chamada: string;
  corFundo: string;
  corPainel: string;
  corDestaque: string;
  corLuz: string;
  composicao: "poster" | "mesa" | "cabine" | "visor";
  comandos: { online: string; opcoes: string; salas: string; voltar: string };
}

function tema(ambiente: string, chamada: string, composicao: TemaEntrada["composicao"],
  fundo: string, painel: string, destaque: string, luz: string,
  online: string, opcoes: string, salas: string, voltar: string): TemaEntrada {
  return {
    ambiente, chamada, composicao,
    corFundo: "#" + fundo, corPainel: "#" + painel, corDestaque: "#" + destaque, corLuz: "#" + luz,
    comandos: { online, opcoes, salas, voltar },
  };
}

/** Direção de arte da entrada. Os comandos são texto secundário; a ação principal mantém o rótulo comum. */
export const TEMAS_ENTRADA: Readonly<Record<string, TemaEntrada>> = {
  bombas: tema("Pórtico da arena","Abra caminho na grade e vire a partida com uma reação em cadeia.","poster","22131b","47232b","ffd390","fb9f7d","Fusão","Grade","Arenas","Saída"),
  cartas: tema("Mesa de cartas","Combine a cor ou o número e avise antes da última carta.","mesa","082d21","10392c","ffdc80","81e5b3","Dar cartas","Baralho","Mesas","Sair da mesa"),
  duelo: tema("Rua do relógio","O sino dá o sinal. Quem se adiantar perde a vez.","poster","271711","492b20","ffe0a2","eeba86","Duelo","Regulamento","Desafiantes","Deixar a rua"),
  encaixe: tema("Poço de encaixe","Cada rotação conta. Uma linha limpa abre espaço para a próxima.","visor","0a192e","122f4a","9ef6f5","c8f472","Soltar peças","Rotação","Tabuleiros","Desligar"),
  naval: tema("Ponte de comando","Distribua sua frota no escuro. O radar só conta parte da história.","cabine","091a2c","183448","9ff3fa","b1cdeb","Içar âncora","Radar","Frotas","Voltar ao porto"),
  horda: tema("Posto de quarentena","Reforce as barricadas e mantenha o grupo de pé até a última onda.","visor","101e19","26352c","d8fa98","a1eabb","Reunir equipe","Suprimentos","Sinais ativos","Evacuar"),
  masmorra: tema("Portão da masmorra","Encontre a chave, poupe sua esquiva e chegue ao guardião.","poster","1c151a","362635","f3d18b","e5b9da","Descer","Mapa","Expedições","Subir"),
  coroa: tema("Salão do trono","Tome a coroa e prove que consegue segurá-la quando todos vêm atrás.","poster","24172d","452951","f3d68c","d6adfb","Disputar","Decreto","Cortes","Deixar o salão"),
  espacial: tema("Doca orbital","Entre no corredor e leia a próxima passagem antes que seja tarde.","cabine","12132c","242750","adf0ff","e7adfc","Lançar","Navegação","Tripulações","Atracar"),
  torres: tema("Mapa de campo","O terreno muda a cada turno; use a altura a seu favor.","mesa","1c2b26","314439","f1da9a","b4e8b2","Entrar no campo","Terreno","Campos","Recuar"),
  defesa: tema("Conselho da muralha","Monte sua linha de defesa antes que a trilha encha.","mesa","1d2824","30453a","d1ec99","ffe0ab","Defender","Fortificações","Defesas","Sair do mapa"),
  pescaria: tema("Convés ao amanhecer","Escolha seu ponto e fique de olho na tensão da linha.","poster","102733","25464d","e8f4b0","a3d8de","Arremessar","Apetrechos","Barcos","Recolher"),
  mineracao: tema("Entrada da mina","Abra novas rotas e descubra o que ficou atrás da rocha.","visor","271e19","462e27","ffca8b","f5ad89","Descer à mina","Galerias","Equipes","Subir à superfície"),
  kart: tema("Garagem dos karts","Faça a curva por dentro, segure o drift e dispute até a linha.","cabine","27162d","4d2853","ffe398","f7b3ef","Largar","Oficina","Grid","Estacionar"),
  tanques: tema("Oficina blindada","Dispute a arena e use seus corredores para escapar dos rivais.","visor","252b1d","3c4129","f7e1a0","c5e8a5","Entrar na arena","Chassi","Pelotões","Recolher"),
  caos: tema("Garagem da madrugada","A cidade é a pista. Encontre espaço antes da próxima curva.","cabine","141a2c","2a344f","a9f9e9","ffadca","Acelerar","Acerto","Encontros","Ir à garagem"),
  hexagonos: tema("Plataforma quebradiça","O chão some sob seus pés. Planeje onde vai cair.","poster","222039","42365e","ebccff","adf4ec","Saltar","Plataformas","Torres","Descer"),
  fps: tema("Arena voxel","Leia as rotas da arena e troque de posição antes de ficar cercado.","visor","12212a","253840","aef0fc","f6dda1","Entrar na arena","Equipamento","Arenas","Desconectar"),
  cozinha: tema("Balcão de pedidos","Divida as tarefas: cada prato precisa chegar antes do próximo pedido.","mesa","321c1a","553129","ffe3ad","ffbaae","Abrir cozinha","Cardápio","Brigadas","Fechar cozinha"),
  ritmo: tema("Palco principal","Acerte a sequência, sustente a nota e não deixe cair o combo.","poster","22112e","482451","ffc5f1","aeefff","Subir ao palco","Passagem de som","Bandas","Bastidores"),
  chefao: tema("Portão dos gigantes","Observe o gigante, sincronize a equipe e aproveite as brechas.","poster","281722","482639","ffd2a1","f9afc3","Enfrentar","Desafios","Esquadrões","Recuar"),
  truco: tema("Mesa de boteco","Vale mais saber a hora de pedir truco do que ter a melhor mão.","mesa","222c1d","3d4629","fff0b7","d0eab1","Dar cartas","Regras da mesa","Mesas abertas","Levantar da mesa"),
  domino: tema("Mesa de pedras","Encaixe as pontas, guarde uma saída e feche a mão.","mesa","1d2b31","344851","fff3ce","a5e3e6","Distribuir","Pedras","Mesas abertas","Guardar jogo"),
  batata: tema("Feira do temporizador","Recebeu a batata? Passe adiante antes que o tempo acabe.","poster","30221d","513824","ffe293","ffb896","Começar a roda","Relógio","Rodas","Deixar a feira"),
  arkanoid: tema("Gabinete de tijolos","Mude o ângulo da bola, abra corredores e desmonte o tabuleiro.","visor","14162f","282955","b6deff","f5b6ee","Lançar a bola","Gabinete","Tabuleiros","Desligar"),
  micro: tema("Paddock","Ajuste o carro e dispute cada décimo na próxima volta.","cabine","161b27","332932","ffb6b9","e8dce2","Largar","Acerto","Grid","Box"),
  parkour: tema("Telhados da cidade","Meça o impulso e encadeie saltos sem perder o ritmo.","poster","192a36","263f51","9eeeff","f8d5a3","Subir aos telhados","Percursos","Turmas","Descer"),
  futebol: tema("Quadra de bairro","Jogue curto, procure a tabela e chute no espaço que sobrar.","poster","1d3028","354d38","e6f9a4","a4f0d7","Entrar em jogo","Times","Quadras","Vestiário"),
  fighter: tema("Pórtico do torneio","Leia o rival, acerte a distância e encaixe seu combo.","poster","301921","572b35","ffbe9a","f5b3bf","Subir ao ringue","Lutadores","Chaves","Voltar"),
  run: tema("Hangar das nuvens","Pilote em formação e atravesse a linha das naves inimigas.","cabine","0c1625","233745","ffe6ad","aee9df","Decolar","Ajustar","Rádio","Saída"),
  reliquia: tema("Observatório do vórtice","Siga as rotas da arena e leve a relíquia de volta.","visor","1a1b35","333255","d5c8ff","ade9f8","Abrir portal","Relíquias","Expedições","Fechar portal"),
  tycoon: tema("Conselho de investidores","Negocie ruas, escolha onde construir e deixe caixa para os imprevistos.","mesa","172c30","284647","a7eccf","ffe3a0","Abrir mercado","Propriedades","Tabuleiros","Fechar sessão"),
  limiar: tema("Santuário das flechas","Continue em movimento, dispare automaticamente e escolha uma habilidade para o próximo combate.","poster","10251f","244439","c1f0c7","f6d4a3","Atravessar","Preparar arco","Grupos","Voltar ao santuário"),
};

export function temaDaEntrada(id: string): TemaEntrada | undefined {
  return Object.prototype.hasOwnProperty.call(TEMAS_ENTRADA, id) ? TEMAS_ENTRADA[id] : undefined;
}
