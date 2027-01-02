# Lista de pedidos do Nicolas (Natal 2026)

Tudo o que foi pedido para alterar entra aqui, para nada ficar para trás.
Legenda: ✅ feito e conferido · 🔧 feito, falta conferir no navegador · ⏳ em andamento · ⏸ aguardando algo

## Copa e portal
- 🔧 Delay do celular como controle (app e navegador): toques vão direto pelo Wi-Fi (WebRTC, canal "entradas") com sequência e a sala como reserva; saem na hora do toque; quem só controla não recebe o espelho. Falta testar com celular de verdade
- ⏸ Arquivo que o Rodolfo vai mandar: aguardando chegar
- ✅ Todos os jogos na Copa, com os nomes do plano de specs
- ✅ Controle extra entra apertando A
- ✅ Abertura da Copa com lobby, roleta e vinheta
- ✅ Navegação do NordTool inteira pelo gamepad, como um console, com aviso pequeno no canto ao conectar
- ✅ Tirar a tela "Jogar" redundante antes do menu do jogo
- ✅ O primeiro gamepad é sempre o P1; teclado/mouse (ou toque) só vira P1 se for trocado nas configurações; celular nunca vira P1
- ✅ Qualquer controle Bluetooth funciona
- ✅ Ícone de controles ao lado de "Salas disponíveis", com um cartãozinho no hover (nome + tipo de controle)
- ✅ Testar cada jogo com 3 jogadores; bots mais naturais
- ⏳ Mineração: testar de novo
- ⏸ Músicas com o repositório do Bento (falta o nome ou o link do repo)

## Apex Run
- ✅ Vários jogadores com tela dividida, e tela cheia
- ✅ Menu (garagem) para escolher o carro
- ✅ Carros e mapa mais bonitos (modelagem procedural)

## Nord Kart
- ✅ Pista 3D com subidas, descidas, looping, faixas de turbo e fosso para cair
- ✅ Tela dividida com mais jogadores
- ✅ Kart igual à capa (chassi tubular, pneus slick, carenagem com faixas, piloto de capacete)
- ✅ Tela tremendo (câmera suavizada)
- 🔧 Giro de 360° quando leva um tiro (uma volta só, suave)
- ✅ Mais 5 pistas temáticas: Praia Tropical, Pico Nevado, Vulcão, Vale dos Doces, Anel Orbital
- ✅ Refazer os avatares: piloto 3D de capacete no lugar da figurinha
- ✅ Texturas mais bonitas (asfalto, terreno e montanhas com ruído do FastNoiseLite)
- ✅ Menu para escolher o kart e a pista (garagem: ← → kart, ↑ ↓ pista pelo P1)
- ✅ Mais tipos de rampa (trampolins) e pista na parede (curva inclinada)
- ✅ Usar os repositórios do disco D (FastNoiseLite: no ruído dos bots e nas texturas; os outros não servem para a web)
- ✅ Bots mais naturais, parecendo competidores de verdade
- 🔧 A rampa bugando a câmera (no fosso a câmera não mergulha mais)
- 🔧 Giro do looping um pouco mais lento
- ✅ Velocidade diferente por modelo (velocidade × aceleração × curva, com as barras na garagem)
- ✅ Mostrar no navegador aqui do lado, variando pistas e karts (as 8 pistas e a corrida conferidas)
- ✅ Karts escuros contra o sol: luz de preenchimento e pistas noturnas mais claras
- ✅ Capacete do piloto ao contrário (viseira virada para a frente)
- ✅ Fazer o menu: escolha de pista em cartões com o traçado de cada pista, depois a garagem dos karts
- 🔧 Repaginar os poderes (quadro do poder no canto da tela, com roleta ao pegar; falta ver cada poder em ação)
- ✅ Melhorar os quadrados de poder na pista (cristal com "?", núcleo, anel no chão, estouro ao pegar)
- 🔧 Variar os poderes e criar novos: turbo triplo, bomba, caixa falsa, raio e fantasma, sorteados pela posição (regras testadas; falta ver em ação)

- ✅ Start/Esc = menu de pausa (Continuar, Reiniciar, Configurações, Voltar ao menu do jogo, Sair do jogo), navegável pelo controle; Home (ou Select) abre as configurações. Vale para todos os jogos

- 🔧 Ícone de controles conectados: o cartão era cortado pela barra de abas; agora abre por cima (mouse, foco ou clique)

- ✅ Menu do Nord Kart refeito do zero e só dele: abertura com semáforo, grid de largada P1–P4, vitrine 3D do kart com as barras, caixas de item, balões e a faixa de pistas

- ✅ E as outras pistas: as 8 aparecem no menu de pistas e nas opções da partida

- ✅ Menu do kart: em tela estreita o kart girando fica cortado (câmera recua; no celular a ficha vai pra baixo do kart)
- ⏳ Procurar biblioteca para músicas estilo 8-bit e refazer os efeitos sonoros

- 🔧 Controles não funcionam no jogo: a corrida esperava todos os humanos confirmarem o kart; agora só o P1 precisa (falta saber em qual tela travou)
- ✅ Faixa das pistas: mantida no menu
- ✅ Na escolha do kart dá pra começar sozinho; o 2º controle aperta Start (ou A) para entrar e escolhe o kart dele; quem não entra corre como bot e a tela não divide

- ✅ Cartão de controles: acentos quebrados no nome Bluetooth ("GuimarÃ£es") corrigidos

- 🔧 Pistas: as 8 com traçado, tamanho, relevo, trechos e armadilhas próprios (lama, gelo, lava, obstáculos que andam, gêiseres; gravidade baixa no espaço). Bots desviam. Simulação: todas terminam entre 61 e 96 s

- ✅ Menu de pistas com opção Aleatória (também nas opções da partida); na Copa a pista é sempre sorteada, sem menu

- ✅ Roteiro de refatoração dos jogos: `nord-center-infra-agent/features/games/ROTEIRO-REFATORACAO.md`

- ⏸ Subir para o GitHub o trabalho local (branch local/arqueiros-hub, 1.400 arquivos fora de commit): commit e push bloqueados pelo modo automático; aguardando aprovação do Nicolas

## Fim
- ✅ Rodar lint, tsc e testes do kart e anotar as decisões em `qa/DECISOES-COPA-NATAL.md`
- ⏳ Fechar o Edge de teste (PID 10212)
