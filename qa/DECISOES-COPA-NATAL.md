# Copa de Natal — decisões e andamento (24/12/2026)

Registro do que foi feito e decidido no branch `local/arqueiros-hub` (trabalho do Bento + estas mudanças, nada commitado).
Quando o Nicolas saiu, pediu que eu decidisse sozinho com base nas últimas respostas dele. Cada decisão minha está marcada **(decidido por Claude)**.

## Respostas do Nicolas
- Ir jogo por jogo, conferindo se falta algum jogo na Copa.
- Incluir na Copa: 1945, Relíquias, Duelo, Krunker, Worms, Dynamike, Naval, Overcooked, Big Boss, Banco.
- Aplicar os nomes da SPEC-37 "em tudo".
- Gamepads extras entram apertando A.
- Abertura da Copa: lobby + roleta + vinheta.
- NordTool inteiro navegável pelo gamepad como console, com aviso ao conectar.
- Tirar a tela "Jogar" antes do menu do jogo.
- O 1º controle conectado é sempre o P1; teclado/mouse/toque só como P1 se trocado nas configurações.
- Celular conectado não pode virar P1 quando há gamepad.
- Qualquer controle Bluetooth tem que funcionar.
- Testar cada jogo com 3 jogadores e refatorar um por vez.

## Feito
1. **Disco C: cheio (0 bytes)**: caches do npm e do pip movidos para `D:\Caches` (npm config `cache` e variável `PIP_CACHE_DIR`). ~4 GB livres.
2. **Copa: 27 jogos** (antes 18). Entraram run, reliquia, duelo, fps, torres, mineracao, naval, chefao, tycoon (`MODOS_COPA_RAPIDA`).
   - **Overcooked ficou fora (decidido por Claude):** o único modo competitivo (Duelo de Cozinhas) exige número par de jogadores e o teste da Copa proíbe modos `par`. Para entrar, precisa de um modo competitivo individual.
3. **Nomes SPEC-37** aplicados nos textos visíveis (catálogo, menus, aria-labels, testes). IDs, saves e salas iguais. O grito "UNO!" virou "Última!"; o verso da carta mostra "4C". **(decidido por Claude)** Capas em imagem e a arte do verso (elipse vermelha) não foram trocadas.
4. **Diálogo Configurar Copa** lista os controles; A entra/B sai nos outros; o seu navega e Start sorteia.
5. **Abertura da Copa** (`AberturaCopa.tsx`): lobby → roleta → vinheta 3-2-1 antes de cada rodada. Revanche pula o lobby.
6. **Navegação global por gamepad** (`NavegacaoGamepad.tsx`, montada no `App`): foco espacial, A/B, analógico direito rola, aviso de conexão. Desliga em telas com `data-gamepad-proprio` ou canvas em tela cheia; volta a funcionar em painéis/diálogos abertos por cima do jogo.
7. **P1**: regra no `entrada.ts` (`p1UsaGamepad`) ligada a "Jogar com" das configurações. Celular só entra depois do P1 quando há gamepad.
8. **Bluetooth**: código novo lê pelo `lerGamepad` normalizado.
9. **Sem tela "Jogar"**: jogo jogável abre direto no próprio menu.
10. **Laboratório sem login**: `http://localhost:5173/qa/copa.html` (cada jogo no modo Copa com 3 jogadores; `bots=3` roda sozinho).

## Testes de cada jogo (3 jogadores)
Como foi testado: laboratório sem login em `http://localhost:5173/qa/copa.html?jogo=<id>&bots=3` (abre o jogo direto no modo da Copa, 3 vagas, 1 vitória) e varredura automática no Edge headless com GPU, uma janela por jogo, capturas no meio e no fim e leitura dos erros do console.

Varredura 2 (27 jogos, 3 bots): 26 terminaram com vencedor e nenhum jogo teve erro no console. Problemas encontrados e corrigidos:

| Jogo | Problema | Correção |
|---|---|---|
| Dominó | Mesa travava logo na saída: o bot escolhia a maior bucha **mesmo sem caber na ponta**, a jogada era recusada e ele tentava de novo para sempre. Fim por tempo, 0×0, "Empate". | O bot só escolhe entre as peças que encaixam. Simulação: a partida chega aos 50 pontos. |
| Truco | Toda mão travava na 3ª vaza: a regra recusava qualquer carta quando já existiam 3 vazas, mesmo com a 3ª incompleta. 0×0 e "Empate". | A 3ª vaza aceita cartas até todos jogarem. Novo teste em `truco.test.ts` (2, 4 e 6 jogadores chegam ao alvo). |
| Street Soccer | O gol de ouro durou 208 s na simulação, e na varredura não acabou em 5 min. | **(decidido por Claude)** No gol de ouro o goleiro cansa aos poucos (área de defesa cai até 25% em 40 s), e aos 60 s vence o time que estiver com a bola no campo adversário. O tamanho do gol não mudou, para continuar batendo com a trave desenhada. Simulação: termina em ~170 s. |
| Relíquias | Terminava em 1 s: o golpe batia **a cada quadro** (12 de dano × 60/s), dois bots morriam na hora e "último vivo" encerrava a Copa. | Golpe com recarga de 0,4 s. Na Copa, quem cai renasce em 2 s com vida cheia e perde 1 relíquia (não existe mais "último vivo" na Copa). Nova relíquia aparece 2 s depois e longe de quem pegou. Ordem de processamento gira e posições iniciais variam pela semente. Simulação: média de ~35 s, máximo de 120 s. |
| Parkour | Percurso inteiro em 7 s (5 obstáculos). | **(decidido por Claude)** Na Copa são 3 voltas; o HUD mostra "volta N/3". Simulação: ~20 s, com diferença real entre os bots. |
| New Business | O centro do tabuleiro ainda dizia "BANCO IMOBILIÁRIO". | Trocado para "NEW BUSINESS" (SPEC-37). |

Vistos e considerados normais: Duelo (19 s, é duelo de reflexo), Kart Arena de Balões (37 s), FPS mata-mata (pontos negativos são quedas/suicídios), Tycoon (um bot dominou por ter mais imóveis, o que é a dinâmica do jogo).

## Ferramentas do D:\GameDev (regra `ferramentas-obrigatorias.md`, decisão do Nicolas de 24/12)
- **(decidido por Claude)** Prioridade de hoje: jogos da Copa funcionando com 3 jogadores. As ferramentas entram onde o teste mostrar a necessidade, pelo `package.json` com versão fixa (nada copiado de `D:\GameDev`).
- FastNoiseLite: nenhum jogo da Copa tem ruído caseiro (só o Wilddraw, que é do Bento e fica fora da Copa). Não se aplica agora.
- recast-navigation-js: candidato para bots de arena 3D (kart, tanques, fps, coroa, caos, chefão) se a varredura mostrar bot travado/burro.
- JoltPhysics.js e EffekseerForWebGL: trocar física e criar efeitos no editor em 27 jogos não cabe até a noite. Ficam como próximo passo, por jogo, com medida antes/depois.

## Música (repositório do Bento)
- Pedido: melhorar as músicas com o repositório que o Bento começou.
- **Não encontrado.** Procurei nos branches locais e remotos dos 4 repositórios, em `C:\Users\nickg\nord-work`, em `D:\GameDev`, nos repositórios da organização e dos membros (NgmaL0re, tester-machine, zzNICK) e nos PRs da organização com "música/áudio/trilha". Só há Drumcam, Repertório e o som do Wilddraw.
- **(decidido por Claude)** Não invento ativo de música (regra do áudio: nada sem direito comprovado). Mantenho o sintetizador atual e, quando você disser o nome/link do repositório do Bento, integro.

## Bots mais naturais
- **(decidido por Claude)** Ajustar por jogo, conforme a varredura: tempo de reação humano (~200–350 ms), erro de mira/decisão proporcional à dificuldade, sem tremer de direção (histerese), pausas curtas e alvos variados.
- Dominó e Truco: o tempo de pensar do bot deixou de ser fixo. Agora varia a cada jogada; no dominó demora mais quando há mais peças que cabem, e no truco demora mais para responder a um pedido de truco.
- Relíquias: o bot ataca quando tem rival por perto (antes golpeava sempre que estava perto da relíquia, até sozinho).
- Os bots de ação (luta, FPS, futebol, ritmo) já usam o perfil comum `perfisBot.ts` (reação, erro, ritmo, iniciativa). Bombardeio já tinha reação e compromisso por célula.

## Varredura 3 (jogos corrigidos)
Dominó, Truco, Street Soccer, Relíquias, Parkour e New Business: **todos terminaram com vencedor**. Relíquias levou 22 s, Parkour 37 s (com carregamento), Truco 107 s, Dominó 175 s e Street Soccer 194 s (foi ao gol de ouro e decidiu). Os únicos erros de console vieram do recarregamento automático do Vite no laboratório, porque editei arquivos enquanto a varredura rodava; não são dos jogos.
- Dominó e Truco na Copa: com 3 pessoas a mesa fecha em duplas (assentos 1 e 3 contra 2 e o bot extra). A vitória vale para os dois do time.
- `npm test`: tudo passa, menos as 2 falhas já existentes em `limiar/projeteisMobWilddraw.test.ts` (Wilddraw, do Bento, não mexi). `tsc` limpo.
- Visual a melhorar depois: no Apex Run, a câmera mostra a cidade inteira e os carros ficam pequenos.

## Rodada da noite (24/12): Apex Run, Nord Kart e ajustes

- **Mão no sofá (Dominó, Truco, Cartas):** sem celular, a mão de quem está na vez aparece embaixo na TV (passa e joga).
- **Arka-Nord:** com mais de uma pessoa na mesma tela, sem câmera "local".
- **Blockline / Ritmo:** cabeçalho sem nome repetido ou sobreposto.
- **Controles conectados:** ícone ao lado de "Salas disponíveis"; ao passar o mouse, um cartão diz quem é (teclado e mouse, gamepad, celular).
- **Blender não está instalado** neste PC: os modelos 3D novos foram feitos em código (three.js procedural), seguindo a skill de modelagem (silhueta clara, orçamento de tempo real) e a regra de não ter arquivos de imagem ou modelo no portal.
- **Tela dividida (Apex Run e Nord Kart):** uma câmera por pessoa (até 4). Com 3 pessoas, o 4º quadro mostra o mapa. No celular, só a tela do dono. Sem pessoas, divide entre os bots. Ocupa a área toda do jogo (sem moldura). Código comum em `comum/telaDividida3d.ts`.
- **Garagem antes da largada:** ← → troca o veículo, A confirma, B volta. Os bots sorteiam. Começa quando todos confirmam ou depois de 30 s, com contagem 3-2-1. Os veículos são **só cosméticos**, para ninguém ganhar por escolher o carro.
  - Apex Run: Esportivo, Muscle, Picape, Buggy e Hatch. Viatura vira Muscle; sucata vira Picape.
  - Nord Kart: Clássico, Foguete, Fera, Raio e Bolha.
- **Cidade do Apex:** prédios com janelas (acesas à noite), calçadas, faixas tracejadas, postes e árvores novas.
- **Nord Kart, Grande Prêmio em 3D:**
  - relevo (subida segura, descida embala);
  - looping vertical em trilho, com câmera lateral;
  - 4 faixas de turbo, uma delas na pista toda antes da rampa;
  - rampa com fosso: abaixo de ~70% da velocidade cai e volta à pista um pouco antes;
  - manobra no ar com A, que dá turbo ao aterrissar;
  - terreno que acompanha a pista e cânion no fosso;
  - pórtico de largada, nuvens, cactos e pedras, e torres no neon.
  - Simulação: 3 voltas em cerca de 1 min, com loopings, saltos e quedas ocasionais nas 3 pistas.
- **Copa:** o kart passou de "Arena de Balões" para **Grande Prêmio**, porque é onde ficam o looping, o salto e as faixas.
- **Laboratório:** `qa/copa.html` aceita `&modo=` e `&pad=1` (gamepad virtual); `qa/abertura.html` testa lobby, roleta e vinheta.

## Nord Kart, rodada de 25/12
- O kart segue a capa: chassi tubular, pneus slick, carenagem com faixas laranja e branca, motor à mostra. O piloto agora é 3D, com capacete na cor do jogador; a figurinha antiga saiu. Tudo procedural: o Blender não está instalado.
- São 8 pistas: Circuito do Lago, Cânion do Deserto, Cidade Neon, Praia Tropical, Pico Nevado, Vulcão, Vale dos Doces e Anel Orbital. P1 escolhe a pista na garagem com ↑ ↓.
- Cada pista tem looping, rampa com fosso, 2 trampolins, uma curva inclinada (parede) quando há uma curva livre, e faixas de turbo.
- **Muda a decisão anterior:** os karts não são mais só visuais. Cada modelo tem velocidade, aceleração e curva diferentes; nenhum é o melhor em tudo, para o pelotão se espalhar. As barras aparecem na garagem.
- Giro ao levar tiro: só visual, uma volta de 360° que desacelera. As regras não mexem mais na direção, o que deixava o kart virado para um lado qualquer.
- Câmera: o rumo é suavizado, o tremor é um deslocamento temporário e o pouso não treme mais. No fosso a câmera usa a borda da rampa (não mergulha); no looping, a transição é mais lenta.
- Bots: personalidade por piloto, elástico leve em relação ao melhor humano, ultrapassagem trocando de faixa, erros ocasionais, e se alinham antes do looping e das rampas.
- Repositórios do disco D: só o FastNoiseLite serve na web. Entrou pelo npm (`fastnoise-lite@1.1.1`, MIT, versão fixa) e é usado no ruído dos bots, no asfalto, no terreno e nas montanhas. Os outros (Godot, Terrain3D, Jolt, Effekseer, ozz, recast, meshoptimizer, Hazel, material-maker) são C++/Godot ou precisam de arquivos de asset (RN-01), por isso não entram.
- Luz de preenchimento do lado oposto ao sol, para o kart não ficar em silhueta na câmera de perseguição.

## Rodada da tarde (25/12)
- O menu de pista é uma etapa própria da garagem: P1 escolhe num quadro de cartões com o traçado de cada pista (desenhado em código), depois cada jogador escolhe o kart. Com o kart ainda não confirmado, o B do P1 volta para as pistas.
- Poderes novos, sorteados pela posição: turbo triplo, bomba (arremessada, explode numa área), caixa falsa, raio (os outros rodam e encolhem por 3 s; o escudo segura) e fantasma (4,5 s intocável e 6% mais rápido). Na arena não sai raio nem turbo triplo.
- Botão de pausa e Start/Esc abrem as configurações, onde fica o "sair do jogo"; fechar continua a partida.
- O menu do Nord Kart é só dele (`MenuKart`, carregado sob demanda); o menu dos outros jogos não muda.
- O Windows desta máquina vem com "reduzir movimento" ligado. O menu do kart não desliga as animações por isso, porque o Nicolas pediu o menu animado.
- O cartão de controles conectados era cortado pela barra de abas (`overflow` horizontal). Agora abre com posição fixa na tela.
- Laboratório novo: `qa/menu.html?jogo=kart`.

## Situação verificada em 31/12/2026 — SPEC-41 E001

Este arquivo preserva as decisões históricas do commit local `4c3d16e`. As afirmações de teste, dependências, arte e normas acima representam os checkpoints de 24–25/12, não o aceite atual do plano. Em caso de conflito, vale o Develop e o plano aprovado da SPEC-41.

- A SPEC-41 foi aprovada no infra #450 e E001 reservada no #452. A etapa está em andamento.
- Nord Kart de Natal: frontend #494 mesclado em `501c911b0cbc180e08a88595b5c04ec687f9815f`, 13/13 partes, árvore final idêntica ao candidato validado, pipeline de push 52891933389 verde inclusive CD Railway. Biblioteca Develop respondeu HTTP 200; partida autenticada e aparelho físico continuam por validar.
- Frontend #407 (nomes/visual SPEC-37) mesclado em `f25f2d474d41f2f072af3b71982b6bb63f81d1ce`. Frontend #427 (controle Bluetooth v4) mesclado em `d4aa182148c5c4b85a8f8702c61104414359a9d3`; merge não equivale a teste físico no APK.
- Backend #278 mesclado em `e19288d277cd3bbe78a967e52cd655896f90a6d2`, pipeline de push 52891900971 verde inclusive CD Railway.
- Wilddraw 120/120 já preparado localmente e preservado em candidatos isolados no GitHub. A promoção integral aguarda ordem SQL → backend → frontend → infra. SQL #143 mesclado, mas pipeline push 52845535091 cancelado, inclusive aplicação; issue #130 de backup ainda aberta. Não presumir migração aplicada.
- O registro não integra automaticamente os demais 1.400 arquivos do commit histórico ou o laboratório local: a auditoria por jogo deve comparar regras e mudanças reais, preservar alterações posteriores e demonstrar aceite antes de concluir E001.
