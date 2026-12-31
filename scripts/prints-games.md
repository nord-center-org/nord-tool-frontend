# SPEC-41 E025 — regressão visual NordGames

O workflow compara o código da base do PR com a candidata, no mesmo runner Linux, mesmo Chromium Playwright pinado e mesmo renderizador SwiftShader, cinco presets do NordRender em 800x600 e 390x844. O script captura o framebuffer real (não simula imagem), rejeita quadro uniforme, API bloqueada, não depende de conta, dispositivo físico ou serviço pago. Os 10 PNG de cada lado, 10 diferenças vermelhas e relatório ficam no artefato por sete dias. Ainda não é a cobertura de todos os jogos ou a medição de desempenho físico.

## Reproduzir

`npm ci`; `npx --no-install playwright-core install --with-deps chromium` (Linux CI). Para dois checkouts com dependências instaladas:

```sh
node scripts/prints-games.mjs capturar ../base /tmp/prints/base
node scripts/prints-games.mjs capturar . /tmp/prints/atual
node scripts/prints-games.mjs comparar /tmp/prints/base /tmp/prints/atual /tmp/prints/diff
```

Em Windows de QA, os caminhos `NORD_PLAYWRIGHT_LOCAL` e `NORD_CHROMIUM_LOCAL` permitem usar a mesma versão já instalada. Nenhuma configuração especial no CI. O comparador falha ao exceder 0,5% de pixels com diferença de canal >8 ou erro médio RGB >0,75; dimensões diferentes falham. Capture duas vezes a mesma árvore e altere temporariamente uma cor do piso para validar o controle negativo, restaurando a árvore em seguida.

## Mudança de arte intencional

O verificador não tem desativação global. Após o PR apresentar as imagens e a revisão cruzada confirmar a alteração visual intencional, incluir em `prints-games-aceites.json` um registro por captura alterada, com `cena`, `antes` e `depois` (SHA-256 dos PNG exatos gerados no runner) e `justificativa` da alteração aprovada. Não registrar um aceite sem inspeção das imagens. O relatório continua destacando a diferença como mudança revisada; outra mudança em qualquer byte torna a exceção inutilizável. Os hashes locais Windows não são usados para aceitar uma captura de Linux. Remover aceites antigos quando deixarem de ser necessários. Não alterar os limiares para esconder achados.
