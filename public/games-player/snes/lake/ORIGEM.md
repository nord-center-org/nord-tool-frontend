# Origem do núcleo SNES
- LakeSnes (MIT), [fork de https://github.com/dinkc64/LakeSnes](https://github.com/dinkc64/LakeSnes/tree/048a0d72568668f74e0cdf371dcd9e8efd614965), commit `048a0d72568668f74e0cdf371dcd9e8efd614965`.
- Apenas os arquivos do motor em `snes/`, sem a interface SDL, zip, jogos, BIOS, downloads remotos ou dependências JavaScript.
- WASI SDK 34.0. Build reproduzível: `qa/games-emulacao/build-lakesnes.py` com `lakesnes-bridge.c` e a adaptação local `lakesnes-multitap.patch` aplicada a uma cópia temporária do motor. O bridge local expõe a serialização nativa LakeSnes nos slots. O binário WebAssembly não importa funções do host.
- A licença original está em `LICENSE.txt`. O wrapper mantém controles, biblioteca e save local do NordTool.
