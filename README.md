# nord-tool-frontend

As telas do NordTool, no navegador e no app Android. Conversa só com a API do [nord-tool-backend](https://github.com/nord-center-org/nord-tool-backend); as regras dos agentes, as specs e a documentação de cada funcionalidade ficam no [nord-center-infra-agent](https://github.com/nord-center-org/nord-center-infra-agent).

## O que é

Uma aplicação React de página única (SPA) com login, menu por permissão e uma tela por módulo. Entre os módulos estão Apartamentos (termos de reprova, fotos, PDF lado a lado), Controle de chaves, Cronograma semanal, Casamento, Caixinha e Financeiro (Gestão Individual: dashboard do mês, extrato e investimentos); a lista completa está no [catálogo de features](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/features/README.md).

O desenho dos repositórios, serviços e integrações está no [mapa do sistema](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/docs/mapa-do-sistema.md).

## Stack

React 19 · Vite · Tailwind · TypeScript. Servido pelo Caddy no Railway; a imagem do CI usa nginx sem root (veja "Pipeline e deploy no Railway").

## Arquitetura

Código em `src/react-app/`:

| Pasta | Papel |
|---|---|
| `pages/` | uma tela por rota (`App.tsx` liga as rotas) |
| `components/` | componentes reutilizáveis e as partes de cada tela, em subpastas por módulo |
| `services/` | chamadas à API, todas por `services/apiClient.ts` |
| `utils/` | regras puras, cada uma com o seu `*.test.ts` |
| `hooks/` | hooks compartilhados (sincronização, filtros, sessão) |
| `workers/` | Web Workers para processamento pesado fora da tela |
| `config/` | endereço da API (`api.ts`) |

`src/shared/types.ts` tem os tipos compartilhados, e a pasta `android/`, na raiz, tem o projeto do app Android. O backend decide as permissões (403); o menu só esconde o que não se pode usar.

## Padrões

- Regras permanentes: [steering do frontend](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/steering/nord-tool-frontend/), com um arquivo por tipo de arquivo em [`padroes/`](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/steering/nord-tool-frontend/padroes/README.md) e a [política de testes](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/steering/nord-tool-frontend/testing.md).
- Toda entrega visível acrescenta uma entrada no topo de `src/react-app/utils/novidades.ts`: o mascote Lugia Nexus anuncia na tela inicial o que mudou e onde ver (regra em `nord-center-infra-agent/policies/novidades.md`).
- Serviços em `src/react-app/services`, regras puras em `src/react-app/utils` (cada uma com `*.test.ts`, listado no script `test` do `package.json`).
- Tabelas usam o filtro padrão `ColumnFilter` + `useFiltrosColuna`.
- Financeiro: `pages/Financeiro.tsx` (abas Dashboard, Extrato e Investimentos em `components/financeiro/`); regras puras em `utils/financeiro*.ts` e `utils/investimentos.ts`. Gráfico da fatura é SVG próprio (sem biblioteca). Atalhos: `N` novo lançamento (Extrato), `←`/`→`/`T` meses (Dashboard). Exige o módulo `FINANCEIRO` no perfil (403 mostra aviso).
- Casamento e Caixinha usam atualização otimista com rollback (`useSincronizacao` / `executarOtimista`).
- Arquivos protegidos (PDF/imagem) são baixados com token e abertos via `abrirArquivoAutenticado` ou `ImagemAutenticada`.
- Branch, PR e documentação da feature seguem [`policies/features.md`](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/policies/features.md) na infra. Um PR passa de 500 linhas só dividido em partes.

## Como rodar e testar localmente

```
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # tsc -b && vite build
npm run lint
npm test         # testes das funções puras (node --test)
```

Antes do push, rode `scripts/verificar.sh` (ou `scripts/verificar.sh origin/<branch-mãe>` numa parte): ele roda localmente os mesmos gates bloqueantes do CI (`npm ci`, lint, build, testes, Gitleaks e limite de linhas) e lista os que falharam.

A configuração da API para rodar local está em "Configuração da API", abaixo.

## Funcionalidades

Cada funcionalidade tem a sua pasta em [`features/`](https://github.com/nord-center-org/nord-center-infra-agent/blob/develop/features/README.md) na infra, com a ficha, as regras, o contexto deste repositório e as versões.

## Referência

### Configuração da API

A URL base da API vem de `VITE_API_BASE_URL`, **obrigatória no build** (`vite.config.ts` falha sem ela, para um build de produção nunca
apontar para o backend errado). Em `npm run dev`, sem a variável, o app usa o proxy do Vite (`/api` → `localhost:8081`).

Para desenvolvimento local, crie `.env.local` (não commitado):
```
VITE_API_BASE_URL=http://localhost:8081/api/v1/nord-tool
```

A Lugia (chat com Claude, ChatGPT e Gemini e o agente que executa pedidos) fica no backend, em `<API>/lugia`;
`VITE_LUGIA_BASE_URL` só é preciso para apontar para outro servidor. A tela exige a permissão `LUGIA` (Administração → Acessos);
o modo "Executar no NordTool" aparece para quem tem `ADMIN` no módulo e com o agente configurado no backend.

Todas as chamadas à API passam por `src/react-app/services/apiClient.ts` (`apiFetch` / `apiBlob`), que envia o token JWT e um
`X-Request-Id`, e lança `ApiError` (com `status` e `cdErro`; ex.: 409 = conflito de versão). Em erro 500 a mensagem traz o código
de correlação, o mesmo do log do backend.

### Pipeline e deploy no Railway
O `.github/workflows/pipeline.yml` roda o gate completo nos PRs para `develop`, sem deploy; nos PRs de parte para uma branch mãe,
só a checagem leve (Lint, Build & Testes e Secret Scanning). A cada merge em `develop` (ou manualmente) roda o pipeline completo:
as mesmas etapas, Análise de Vulnerabilidades e Container Image (build do `dockerfile`, teste de fumaça `scripts/fumaca-imagem.sh`
e Trivy). O Resumo de Alertas junta tudo e o job CD publica no Railway (`railway up`) só se todas as etapas passarem.

Vulnerabilidades bloqueiam (SPEC-03 E10): `npm audit --omit=dev` com aviso high ou critical e Trivy com falha alta ou crítica com
correção reprovam o PR para `develop`. Quando a correção não pode entrar agora, a exceção vai em `vulnerabilidades-excecoes.json`
(npm audit) ou `.trivyignore` (Trivy), com o GHSA ou CVE, a justificativa e a validade de no máximo 30 dias, renovável uma vez;
`node scripts/vulnerabilidades.mjs excecoes` (também no `scripts/verificar.sh`) reprova exceção vencida, sem motivo ou longa demais.

O Railway monta o site pelo **Railpack**, servido pelo **Caddy** com o `Caddyfile` deste repositório; o `dockerfile` (nginx sem
root, porta em `PORT`, 8080 por padrão) é a imagem do CI e da futura saída do Railway. Mudança de cabeçalho ou rota vale para os
dois arquivos (`Caddyfile` e `nginx.conf`). A versão do Node vem de `.node-version` no Railpack, no CI e no `dockerfile`. O build
no Railway usa as variáveis do serviço (`VITE_API_BASE_URL` etc.).

No environment `develop` do GitHub (Settings → Environments, só a branch `develop` liberada): secret `RAILWAY_TOKEN` (Project Token
do ambiente `develop` no Railway) e variável `RAILWAY_SERVICE` = `nord_tool_frontend`. No serviço do Railway, o auto-deploy pelo
GitHub fica **desligado** (Settings → Source → Disable); senão ele publica sem esperar o pipeline e pede aprovação para commits de
quem não é membro do projeto.

### Login e sessão
- `/login` é a única tela pública; as demais ficam dentro de `RotaProtegida` (sem sessão → login, voltando à tela pedida).
- `components/AuthProvider.tsx` guarda a sessão em `sessionStorage` (por aba), renova o token 2 min antes de expirar se houve
  atividade e encerra a sessão quando a API responde 401 (token expirado ou revogado). Regras puras em `utils/sessao.ts`.
- O menu e as telas seguem as permissões efetivas devolvidas pelo login (`useAuth().pode(modulo, acao)`); quem decide de verdade é
  o backend (403).
- `/conta/senha` troca a senha (10 caracteres a 72 bytes); o backend encerra as outras sessões e devolve um token novo.
- O build injeta uma Content-Security-Policy (só scripts próprios; `connect-src` com a origem da API).

### Documentos
- `docs/QA_E_VIRADA.md`: roteiro de QA, inventário do que ainda vive só no Lugia e plano de virada.
- Banco de dados e migrações de dados: repositório `nord-tool-scripts-sql`. Backend: `nord-tool-backend` (README com variáveis de ambiente).
