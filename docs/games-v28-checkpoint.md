# Nord Games v28 — checkpoint de implementação

Fonte de requisitos: “Plano de Implantação — Ecossistema Nord Games”, recebido em 2026-12-02.

## Objetivo

Manter os 21 jogos atuais e implementar os gêneros do PDF, sem remover ids, recordes ou modos existentes. O catálogo final pode ultrapassar 26 entradas, com integração à Copa, controles móveis e telas adequadas a cada gênero.

## Inventário do PDF

`arena-fighter-25d`, `bomber-grid-arena`, `metal-run-gun`, `mystic-showdown-25d`, `hot-potato-arena`, `spleef-layers-arena`, `parkour-precision`, `soul-dungeon-crawler`, `undead-waves-fps`, `velocity-arena-fps`, `artillery-worms-2d`, `kingdom-tower-defense`, `steel-tanks-city`, `kart-item-racing`, `street-nitro-racers`, `micro-topdown-racing`, `arcade-soccer-25d`, `rhythm-band-battle`, `arkanoid-duel-breaker`, `uno-action-cards`, `truco-br-cards`, `domino-table-classic`, `tycoon-board-estate`, `chaotic-kitchen-coop`, `tetris-versus-blocks`, `arcade-fishing-tension`.

## Mapeamento técnico inicial

O frontend atual já usa `MolduraPartida`, catálogo em `utils/games/catalogo.ts`, registro em `utils/games/registroJogos.ts`, motores lazy em `components/games/jogos/fabricas.ts` e modos para espelhamento/salas. O `NordGameBridge` descrito no PDF será tratado como contrato adaptador: não se adiciona um runtime independente até comparar os pontos de entrada existentes e garantir compatibilidade de histórico, controles e salas.

Os ids atuais e o inventário do PDF ainda não foram reconciliados. Manter todos os ids de partidas existentes. Qualquer jogo novo deve entrar no catálogo, registro jogável, fábrica do motor, controles, tela/celular, catálogo da Copa, novidades e testes conforme o roteiro da feature.

## Regras de identidade e ativos

Usar apenas nomes, personagens, mapas, textos, efeitos e arte originais do NordTool. Não copiar ativos, personagens, layouts de fase ou elementos distintivos de franquias citadas como referência. Seguir RN-01 e RN-02: imagens e áudio gerados por código.

## Checkpoint

- Branch: `feature-games-v28`.
- Baseada em `develop`; branch homônima criada no repositório de infraestrutura.
- Catálogo nesta branch: 27 títulos — 21 originais mais Truco, Dominó, Batata Quente, Quebra-Blocos, Micro-Pistas e Parkour de Precisão.
- PDF analisado: 26 fichas de gênero e requisitos transversais de controle, tela e Copa.
- Truco e Dominó têm regras puras, motores Canvas, componentes com `MolduraPartida`, registro no catálogo, fábrica lazy e mãos privadas nos celulares. Batata Quente e Quebra-Blocos têm regras puras, testes focados, motores Canvas próprios, componentes, modos Copa e ligação à tela e aos controles móveis. Micro-Pistas adiciona corrida top-down com checkpoints, turbo, bots e Copa de 90 s.
- Mãos privadas de Truco e Dominó usam o canal seguro já existente; o parser valida cartas e peças, e a tela do celular mostra seleção e turno.
- Truco Paulista/Mineiro e modo rápido a seis tentos; Dominó individual/duplas, meta de 50 e modo rápido com limite de 150 s.
- Script de testes atualizado. 40 testes focados de regras, catálogo, registro e sala passaram no Node 24; os motores carregam sem erro de sintaxe. Lint/build do repositório completo ainda pendentes.
- Testes focados das regras de Batata Quente e Quebra-Blocos: 11 passaram no Node 24. Os 40 testes focados anteriores de regras, catálogo, registro e sala haviam passado antes destas adições.
- Próxima ação: implementar os 7 módulos novos sem equivalente: luta de plataforma, run-and-gun, arena de artefatos, parkour, corrida top-down, futebol arcade e tycoon.
- Não abrir PR nem marcar como concluído antes da implementação funcional e da validação.

## Retomada

Continuar nesta branch. Primeiro revisar o mapeamento dos ids atuais para as 26 fichas e ler o roteiro completo da feature `games`. Implementar em lotes pequenos, preservando os ids atuais e atualizando documentação no repositório `nord-center-infra-agent` na mesma branch.

## Decisão de escopo

Nick confirmou manter os 21 jogos existentes e adicionar os gêneros ausentes do PDF. O catálogo final ficará acima de 26 entradas; ids, recordes e modos já publicados serão preservados.

## Cruzamento inicial dos gêneros

| PDF | Situação no catálogo atual |
|---|---|
| Arena fighter 2.5D | Novo módulo |
| Arena tática em grade | Bombas Táticas |
| Run-and-gun lateral | Novo módulo |
| Arena de artefatos e duelos | Novo módulo |
| Batata quente | Módulo próprio com regras e motor Canvas |
| Spleef em camadas | Sumô dos Hexágonos (validar mecânica em camadas) |
| Parkour de precisão | Novo módulo |
| Roguelike de masmorra | Fuga da Masmorra (validar progressão roguelike) |
| Ondas de mortos-vivos | Horda Zumbi |
| FPS de alta mobilidade | Arena Voxel (validar loadout, mobilidade e Copa) |
| Artilharia por turnos | Torres em Colapso (regras de tiros por turno, vento e terreno destrutível confirmadas) |
| Tower defense | Defesa de Base |
| Tanques top-down | Tanques de Aço (validar perspectiva/controle) |
| Kart com itens | Kart Turbo & Balões (validar corrida e itens) |
| Corrida de rua/nitro | Caos Urbano (corrida de rua com postos, nitro e derrapagem) |
| Corrida top-down compacta | Micro-Pistas (módulo novo) |
| Futebol arcade 2.5D | Novo módulo |
| Batalha de ritmo | Batalha de Banda |
| Duelo de quebra-blocos | Módulo próprio com regras e motor Canvas |
| Descarte tático de cartas | Cartas da Virada (regras próprias atuais devem ser preservadas) |
| Truco brasileiro | Novo módulo |
| Dominó | Novo módulo |
| Negócios e propriedades | Novo módulo |
| Cozinha cooperativa | Cozinha Caótica |
| Puzzle de blocos | Encaixe Versus |
| Pesca arcade | Pescaria & Submarino |

Os jogos atuais sem correspondência direta permanecem no catálogo conforme a decisão do Nick: Duelo ao Meio-Dia, Guerra Naval, Coroa Maldita, Corrida Espacial, Corrida do Ouro, Caos Urbano (além da corrida), Chefão Colossal e Torres em Colapso (se não cobrir artilharia). A lista final cresce com os módulos novos que forem necessários; o cruzamento precisa ser validado ao ler cada ficha do PDF e cada regra existente.

## Estado após retomada (2026-12-03)

- Catálogo: 32 títulos, preservando os 21 originais e adicionando Truco, Dominó, Batata Quente, Quebra-Blocos, Micro-Pistas, Parkour, Futebol de Rua, Arena Elemental, Operação Horizonte, Relíquias do Vórtice e Império de Bairro.
- Os 11 jogos adicionados estão registrados na Central, registro de modos, fábrica de motores, componentes de partida, controles e novidades. A implementação permanece na branch `feature-games-v28`; sem PR, merge ou deploy.
- Tycoon inclui tabuleiro de 40 casas, Speed com três terrenos aleatórios por pessoa, aluguel e monopólio, construção equilibrada, leilões com temporizador, hipoteca, cartas, impostos/prisão, trocas iniciadas pelo controle móvel e Aliança com patrimônio compartilhado. Saldos privados são enviados individualmente para os celulares.
- Relíquias do Vórtice inclui versus, Copa e cooperação contra três chefes; dois espaços de equipamento com efeitos de movimento/combate, apostas transferíveis, arena por desafio e retorno rápido após queda.
- O motor do Tycoon foi corrigido e passou pela validação de sintaxe do TypeScript do Node 24. A suíte completa disponível de regras, catálogo, registro e sala passou: 274 testes, 0 falhas.
- Build TypeScript/Vite e validação real em browser e celular ainda não foram executados. O ambiente de execução não contém o checkout do repositório, e a tentativa de conexão com o navegador expirou; não há status de CI para os commits desta branch.
- Integração pendente: `feature-games-v28` diverge de `develop`: está 242 commits à frente e 13 atrás. Uma PR direta carregaria um histórico grande além dos jogos. Os 13 commits recentes de `develop` alteram áreas compartilhadas, incluindo `package.json` e `novidades.ts`; é necessário reconciliar as duas linhas de histórico em um checkout local e conferir os arquivos antes de abrir PR.
- Próximas etapas para fechamento operacional: trazer com segurança os 13 commits de `develop`, executar build/lint/testes do projeto completo, validar partidas e controles em browser e celular, corrigir problemas encontrados e só então abrir PR e preparar deploy.
