# Save states dos jogos nativos

Os slots da engrenagem gravam a **partida**, não apenas o placar. Cada motor fornece um
adaptador com sua configuração de regras e vagas. O snapshot inclui a simulação, as
filas, a rodada e as sementes aleatórias em seu ponto atual. Efeitos efêmeros (como
partículas e sons em reprodução) podem reiniciar. Para reabrir um save, entre no
mesmo jogo com o mesmo modo, cenário e configuração de vagas. A chave da Copa,
preferências e o placar de recordes da conta não fazem parte do snapshot.

## Teste do navegador

1. Execute `npm run dev -- --host 127.0.0.1`.
2. Abra `/qa/games-emulacao/nativos-slots-smoke.html` no endereço do Vite, num navegador com WebGL.
3. Confira os 33 casos: 32 motores nativos e a campanha de Bombas separadamente.
   Cada caso inicia, joga, passa o slot por JSON, avança a simulação,
   cria um motor novo, restaura, compara o snapshot e retoma a partida.
4. Na interface real, o teste recomendado é abrir o jogo, gravar pela engrenagem,
   jogar até que o tempo/placar mude e carregar. Em seguida, saia, abra uma
   partida da mesma configuração e carregue o mesmo slot. Confirme que outro
   usuário, jogo ou cenário não pode substituir o estado dessa partida.

O teste unitário de `estadoSlotNativo.test.ts` valida também RNG, Map, Set, referências
compartilhadas na simulação (a carta comprada do UNO e a mesma carta na mão) e
rejeição de payload inválido.
