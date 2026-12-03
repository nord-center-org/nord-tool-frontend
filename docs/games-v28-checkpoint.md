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
- Código de jogo: ainda não alterado.
- Próxima ação: comparar as 26 fichas com os 21 motores existentes e estabelecer quais módulos serão ampliados ou criados antes de codificar os primeiros lotes.
- Não abrir PR nem marcar como concluído antes da implementação funcional e da validação.

## Retomada

Continuar nesta branch. Primeiro revisar o mapeamento dos ids atuais para as 26 fichas e ler o roteiro completo da feature `games`. Implementar em lotes pequenos, preservando os ids atuais e atualizando documentação no repositório `nord-center-infra-agent` na mesma branch.
