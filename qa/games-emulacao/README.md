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
