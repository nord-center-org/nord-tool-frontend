## Resumo

<O que muda e por quê, em duas ou três frases.>

## Documentação

<Link para o `vN.md` da feature ou para a spec e etapa (ex.: SPEC-01 E06).>

## PRs irmãos

<Os outros PRs da mesma entrega, na ordem de merge SQL → backend → frontend → infra, ou "nenhum".>

## Decisões

<Obrigatório em `refactor-`, `ci-`, `chore-` e `test-`: cada escolha que alguém faria de outro jeito, com o porquê. Decisão de arquitetura vira ADR no `decisions.md` da infra.>

- 

## Validação

<Comandos executados e resultado; o que não foi validado.>

<!-- PR aberto por agente de IA: mantenha a seção abaixo e marque todos os itens (policies/validacao-codigo-ia.md da infra). PR feito à mão por pessoa: pode apagar. -->

## Checklist de IA

- [ ] Escopo: o diff faz só o que foi pedido e o plano aprovado (`vN.md` da feature ou `plano.md` da spec) cobre o que entrou.
- [ ] Código atual conferido: li os arquivos que mudei e os que os chamam; nada foi suposto a partir de nome ou memória.
- [ ] Dependências: toda biblioteca nova ou atualizada existe na versão indicada, está no lockfile e foi justificada em "Decisões".
- [ ] Segurança: autorização decidida no servidor, entrada validada, erro sem detalhe interno (stack, SQL, nome de classe).
- [ ] Segredos e dados pessoais: nenhum segredo, credencial ou dado pessoal real no diff, nos testes, nos logs ou na descrição.
- [ ] Testes: rodei os testes e checagens do repositório e colei abaixo o comando e o resultado; o que não rodei está dito.
- [ ] Compatibilidade: migrações, IDs, contratos de API e dados salvos continuam válidos para quem já usa.
- [ ] Tamanho: até 500 linhas contadas, ou dividido em partes `<mãe>-NNN`, ou mecânico com `Comando:`.
- [ ] Novidades e APK: mudança visível tem entrada em Novidades (`policies/novidades.md`); mudança no app Android gera APK no mesmo PR (`policies/app-android.md`).
- [ ] Documentação: `vN.md`, spec, steering ou README atualizados no mesmo conjunto de PRs.

<!-- Mudança gerada por ferramenta (rótulo `mecanico`): preencha a linha abaixo com o comando exato. Senão, apague. -->

Comando: 
