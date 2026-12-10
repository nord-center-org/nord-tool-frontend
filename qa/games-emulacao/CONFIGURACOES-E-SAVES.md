# Nord Games: configurações e saves

- A engrenagem da biblioteca e dos jogos usa categorias. No jogo nativo, **Saves** lista cinco slots por jogo, por conta e por navegador. Um slot vazio é gravado diretamente. Substituir o save ou a partida atual pede confirmação.
- Para carregar um jogo nativo, abra o mesmo modo, mapa e configuração de jogadores/bots. O motor e a rodada/placar são restaurados. Copa e sequência de corridas são progressos externos, não incluídos no slot avulso.
- O anfitrião pode salvar e retomar antes de outros jogadores entrarem. Uma sala com convidados não pausa nem rebobina por causa da engrenagem; slots ficam bloqueados. A retomada de slot não envia um novo resultado ao ranking público.
- Os slots são locais no navegador. Não são sincronizados; os saves anteriores do jogo não são apagados por este recurso.
- Para verificar os motores nativos: rode o Vite local e abra /qa/games-emulacao/nativos-slots-smoke.html. A bancada roda a simulação, captura o estado, joga mais, restaura, compara o estado exato, desenha e continua.
- Teste manual no launcher: abra Tank War, jogue online em uma sala sem convidados, inicie, espere a contagem, abra a engrenagem e salve no Slot 2. Jogue mais, carregue o Slot 2, depois volte ao jogo e confirme que o relógio da partida voltou ao valor salvo. Reabra no mesmo navegador e teste novamente. Com outro jogador já conectado, confira a trava.

## Jogos emulados

- **SNES:** o núcleo captura um estado instantâneo real em cinco slots, com escopo do cartucho, versão e conta. O protocolo online ainda não distribui um estado inicial comum; o carregamento no player fica desabilitado. Restaurar só no anfitrião faria as telas saírem de sincronia. A compatibilidade do núcleo foi testada com ROM de teste.
- **PS2:** cinco slots de cartão de memória. Salve primeiro dentro do jogo, depois faça uma cópia no Nord Games. Carregar um slot reinicia o emulador com os arquivos desse cartão. Não equivale a congelar e rebobinar a CPU, o que o núcleo web fornecido não oferece. A bancada verificou os arquivos dos cartões válidos no runtime com dados sintéticos, não uma campanha comercial completa.
