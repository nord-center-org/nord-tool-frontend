# Provas locais sem mídia

Prova inicial de persistência: servir `ps2-save-smoke.html` em loopback,
com `Play.js` e `Play.wasm` oficiais correspondentes, em diretório de teste à parte.
Enviar `Cross-Origin-Opener-Policy: same-origin` e
`Cross-Origin-Embedder-Policy: require-corp` na resposta do player
e servir Wasm como `application/wasm`. Não usar sessão real.

1. Abrir sem selecionar mídia. A prova escreve marcadores sintéticos no FS WASM
   e copia para OPFS.
2. Acrescentar `#restore` e recarregar. `window.cards` deve ser
   `[[6,12,0,230],[6,12,1,230]]`.
3. Encerrar a sessão de demonstração. Usar perfil descartável: o teste
   escreve apenas na pasta local `ps2-prova`.

Não versionar os binários de prova, nem qualquer jogo, ROM, ISO, BIOS ou dump
de memory card. O teste não simula gravação de save por jogo nem é um player de produção.

## Prova de boot pela interface

Use Python 3 para rodar `gerar-diagnostico-ps2.py` em diretório descartável.
O script escreve uma imagem ISO9660 sintética de 64 KiB com um programa MIPS
original que pinta um retângulo azul no GS. Não contém jogo, BIOS, mídia,
asset de terceiros ou save do usuário. Não versione nem publique a imagem.

No build local do NordTool, abra a página do piloto e escolha o arquivo de
diagnóstico. O canvas deve mudar de preto para azul (`#2090e0`), o núcleo
deve mostrar quadros produzidos e o navegador não deve enviar o arquivo
pela rede. O SHA-256 do fixture é
`845b97758577f7acc91a123f6dcc9d309a3f064dbb0172a074b6a4bbd03cda66`.

## Biblioteca local
No Nord Games, abra **Biblioteca → Importar jogo**, selecione um `.sfc`,
`.smc` ou `.iso` e aguarde aparecer a capa. Recarregue, clique em **Jogar**
e confira que não precisa selecionar o arquivo outra vez. Para PS2, use a ISO
de diagnóstico deste repositório, não uma ISO de terceiros no CI.
Na outra conta do mesmo navegador a biblioteca deve aparecer vazia.
A cópia local não sobe ao servidor; não faça backup distribuindo a ROM
por Git. **Alterar capa** é opcional e usa uma imagem do próprio usuário.
Na engrenagem, **Saves** mostra cinco slots locais por jogo e conta.
SNES captura estado binário LakeSnes real em partida (não mostra para espectador),
mas não permite carregar numa sala: o servidor ainda não distribui um estado
inicial a todos os participantes. PS2 tem cópias dos arquivos dos dois memory
cards, não instantâneo da VM: salve pelo menu do jogo antes de copiar; abrir
pelo slot reinicia o disco da biblioteca com aquela cópia. Uma sessão iniciada
por arquivo avulso sem item da biblioteca não oferece cópia/restauração.
Sem sincronização entre dispositivos; limpar dados do site pode perder a
cópia e o save. Console, aparelho físico e compatibilidade de outros títulos
não são cobertos pela prova de navegador.

Em Railway, o frontend é empacotado pelo Railpack Vite e servido por Caddy.
O `Caddyfile` precisa entregar COOP/COEP somente na rota do PS2, CSP sem rede
no SNES, MIME `application/wasm` e 404 (não a SPA) para asset que não existe
em `/games-player/`. Confira isso na URL de Develop após o deploy; os testes
locais e o sucesso do build, sozinhos, não confirmam o serviço publicado.

O player SNES usa LakeSnes MIT compilado para WASM sem imports do host.
O módulo compactado em `lake/bytes.mjs` é regenerável pelo script desta pasta.
O CSP continua com `connect-src 'none'`: o navegador recebe os bytes por um
módulo local e não faz download externo nem usa o arquivo do jogo na rede.
A capa padrão usa nome/plataforma, não faz busca de arte na internet.


## Prova do Multitap SNES

Execute `node --test qa/games-emulacao/test-multitap-snes.mjs`. A prova
gera um programa 65C816 sintético em memória e roda esse programa no WASM
distribuído, sem ROM externa, BIOS ou dados de usuário. Ela verifica o
código de identificação com latch alto, as duas linhas de dados de cada
par, a troca pelo bit 7 de WRIO, a leitura automática e a soltura dos
controles. Também verifica o modo de dois controles e a fila de cinco
controles de uma sala.

O Multitap ocupa a porta 2, com quatro controles além do controle
direto da porta 1. Só cartuchos compatíveis leem os controles 3 a 5.
Referência de registradores e temporização: [Super NES Development Manual,
Livro II, seção 4, capítulo 9](https://floating.muncher.se/bot/manual/book2_text.pdf#page=382).
