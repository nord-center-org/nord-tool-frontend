# Nord Games: configurações e saves

- A engrenagem da biblioteca e dos jogos usa categorias. No jogo nativo, **Saves** lista cinco slots por jogo, por conta e por navegador. Um slot vazio é gravado diretamente. Substituir o save ou a partida atual pede confirmação.
- Para carregar um jogo nativo, abra o mesmo modo, mapa e configuração de jogadores/bots. O motor e a rodada/placar são restaurados. Copa e sequência de corridas são progressos externos, não incluídos no slot avulso.
- O anfitrião pode salvar e retomar antes de outros jogadores entrarem. Uma sala com convidados não pausa nem rebobina por causa da engrenagem; slots ficam bloqueados. A retomada de slot não envia um novo resultado ao ranking público.
- Os slots são locais no navegador. Não são sincronizados; os saves anteriores do jogo não são apagados por este recurso.
- Para verificar os motores nativos: rode o Vite local e abra /qa/games-emulacao/nativos-slots-smoke.html. A bancada roda a simulação, captura o estado, joga mais, restaura, compara o estado exato, desenha e continua.
- Teste manual no launcher: abra Tank War, jogue online em uma sala sem convidados, inicie, espere a contagem, abra a engrenagem e salve no Slot 2. Jogue mais, carregue o Slot 2, depois volte ao jogo e confirme que o relógio da partida voltou ao valor salvo. Reabra no mesmo navegador e teste novamente. Com outro jogador já conectado, confira a trava.

## Jogos emulados

- **SNES:** cinco slots de estado real por cartucho, versão e conta. Carregar um slot abre uma nova sala; o anfitrião confirma o encerramento da antiga. O servidor guarda o estado durante a vida da nova sala, os aparelhos aplicam os mesmos bytes antes do primeiro quadro e quem chegar depois recebe o mesmo ponto inicial e a sequência de entradas. Não habilita modo solo nem publica o save no catálogo.
- **PS2:** o núcleo Play! recompilado oferece cinco estados instantâneos por disco, conta e navegador, com restauração da VM em execução. Carregar não substitui os memory cards. Se um núcleo antigo ainda estiver no cache, o painel informa a limitação e oferece cópia do cartão como alternativa: use o menu do jogo para salvar, copie o cartão para o slot e reabra pelo slot. Com uma ISO sintética, o teste no navegador gravou três slots, mostrou o contador da CPU retroceder e confirmou retomada sem reinício sob a CSP de produção.
