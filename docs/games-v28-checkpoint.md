# Nord Games v28 — checkpoint de implementação

Fonte de requisitos: “Plano de Implantação — Ecossistema Nord Games”, recebido em 2026-12-02.

## Objetivo

Levar os 21 jogos atuais do launcher a uma experiência coesa de 26 jogos competitivos/cooperativos, integrados ao modo Copa, controles móveis e visualizações compartilhadas/individuais, conforme especificação do PDF.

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
- Catálogo atual consultado: 21 jogos próprios.
- PDF analisado: 26 fichas de gênero e requisitos transversais de controle, tela e Copa.
- Truco e Dominó têm regras puras, motores Canvas, componentes com `MolduraPartida`, registro no catálogo e fábrica lazy para os controles móveis. Batata Quente tem regras puras, testes focados, motor Canvas dedicado, componente com MolduraPartida, registro no catálogo, fábrica lazy e tela principal.
- Mãos privadas de Truco e Dominó usam o canal seguro já existente; o parser valida cartas e peças, e a tela do celular mostra seleção e turno.
- Truco Paulista/Mineiro e modo rápido a seis tentos; Dominó individual/duplas, meta de 50 e modo rápido com limite de 150 s.
- Script de testes atualizado. 40 testes focados de regras, catálogo, registro e sala passaram no Node 24; os motores carregam sem erro de sintaxe. Lint/build do repositório completo ainda pendentes.
- Próxima ação: conectar Truco e Dominó a motores visuais, moldura, mãos privadas nos celulares, controles de entrada e resultados da Copa; então seguir com os demais gêneros ausentes.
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
| Batata quente | Adicionado ao catálogo; reaproveita modo Pega-Pega do motor Coroa e oferece sobrevivência contra bots |
| Spleef em camadas | Sumô dos Hexágonos (validar mecânica em camadas) |
| Parkour de precisão | Novo módulo |
| Roguelike de masmorra | Fuga da Masmorra (validar progressão roguelike) |
| Ondas de mortos-vivos | Horda Zumbi |
| FPS de alta mobilidade | Arena Voxel (validar loadout, mobilidade e Copa) |
| Artilharia por turnos | Torres em Colapso (validar que a proposta cobre turnos e terreno destrutível) |
| Tower defense | Defesa de Base |
| Tanques top-down | Tanques de Aço (validar perspectiva/controle) |
| Kart com itens | Kart Turbo & Balões (validar corrida e itens) |
| Corrida de rua/nitro | Caos Urbano (aproveitar apenas o modo de corrida se atender ao loop) |
| Corrida top-down compacta | Novo módulo |
| Futebol arcade 2.5D | Novo módulo |
| Batalha de ritmo | Batalha de Banda |
| Duelo de quebra-blocos | Novo módulo |
| Descarte tático de cartas | Cartas da Virada (regras próprias atuais devem ser preservadas) |
| Truco brasileiro | Novo módulo |
| Dominó | Novo módulo |
| Negócios e propriedades | Novo módulo |
| Cozinha cooperativa | Cozinha Caótica |
| Puzzle de blocos | Encaixe Versus |
| Pesca arcade | Pescaria & Submarino |

Oito jogos atuais sem correspondência direta permanecem no catálogo conforme a decisão do Nick: Duelo ao Meio-Dia, Guerra Naval, Coroa Maldita, Corrida Espacial, Corrida do Ouro, Caos Urbano (além da corrida), Chefão Colossal e Torres em Colapso (se não cobrir artilharia). A lista final cresce com os módulos novos que forem necessários; o cruzamento precisa ser validado ao ler cada ficha do PDF e cada regra existente.

## Estado após retomada (2026-12-03)\n\n- Catálogo: 24 títulos, preservando os 21 originais e adicionando Truco, Dominó e Batata Quente.\n- Batata Quente está disponível como entrada própria, com modos Pega-Pega e Copa, regras de dash, transferência protegida, pavio aleatório e eliminação; tem motor Canvas dedicado integrado à tela e aos controles móveis.\n- Os outros 10 gêneros marcados como novos seguem pendentes.\n- Validação de build, execução no browser e teste em celular ainda pendentes.\n\n## Ordem inicial de implementação

1. Fundação transversal: contrato de módulo/adaptador para `MolduraPartida`, controles por dispositivo e resultados da Copa, sem duplicar salas.
2. Jogos de cartas e mesa: Truco, Dominó e negócios/propriedades.
3. Jogos arcade 2D: Batata Quente, run-and-gun, artilharia, quebra-blocos e corrida compacta.
4. Jogos de plataforma/arena: lutador 2.5D, artefatos e parkour.
5. Jogos esportivos e validação dos jogos existentes contra o PDF.

Truco e Dominó estão registrados e jogáveis pela Central na branch, mas precisam de validação pelo build completo e em dispositivos reais. Os 10 outros gêneros ausentes continuam pendentes. Cada módulo será marcado jogável apenas quando estiver ligado ao catálogo, ao registro, ao motor da tela/celular e à moldura comum, com regras e testes próprios.
