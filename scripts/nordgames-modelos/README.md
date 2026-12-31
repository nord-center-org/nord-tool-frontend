# Modelos NordGames — E017

Arco original modular de pedra com três níveis, sem modelos ou imagens de terceiros. Geometria autoral Three.js, `meshoptimizer` oficial pinado `67a14bf4845963b35b67f857234ab3baf62260d9` (encoder e simplificador), textura procedural `gerar-textura.py` (128x128) e Basis Universal 1.16.4 (Apache 2.0, release oficial e SHA em proveniência). UASTC KTX2 com mipmaps, `EXT_meshopt_compression` e `KHR_texture_basisu` realmente incorporados nos GLBs. Manifesto registra SHA, bytes, triângulos e buffers descompactados.

Reproduzir: `python scripts/nordgames-modelos/gerar-textura.py <temporario/calcario.png>`; `basisu -ktx2 -uastc -uastc_level 2 -mipmap -file <calcario.png> -output_file <calcario.ktx2>`; `node scripts/nordgames-modelos/gerar-arco.mjs <meshoptimizer/js> <saida> <calcario.ktx2>`.

O `criarBancoModelosNord` usa apenas URL da origem e SHA de manifesto, limite de arquivo e buffers antes do parser, cache de geometria por cena, clones independentes e fallback procedural. Passar `escolherModelo` por perfil, `soltar()` ao remover instância e `encerrar()` ao sair. Mudança de perfil não libera modelo ainda utilizado; bloqueia novas cargas fora do teto e libera ao soltar. KTX2 transcoder da própria dependência Three pinada verifica SHA antes de instanciar worker; falhas/timeouts devolvem fallback, não acionam CDN. Sem alterar regras, slots, colisão ou conteúdo de partidas.

## Proveniência ferramentas/runtime

- Basis Universal 1.16.4 tag `900e40fb5d2502927360fe2f31762bdbb624455f`, arquivo de release oficial `basisu_v1_16_4.7z` SHA256 c5680d596fbc728ed1eeeec9780f39f554b9a0f088c89cf1d0c7d1df204e9100; exe SHA256 292acfa83436b3335bf4f5e74e764101f270b1ce2a63196bdb41ebdf7fa38d61. Encoder só ferramenta local, não distribuído no jogo.
- `codecs/basis-transcoder.js.txt` SHA256 8478b5b6d6b74e7d3082b89f6417321d8d1dc0307f2b30d4484bb11b441696a1; `basis-transcoder.wasm` SHA256 6cf17dc889352c42e9acf8897107978d127005fe3386c36a0e3845e27967630a, arquivos oficiais byte a byte da Three.js r188 pinada no lockfile. Cópia local explícita para Vite respeitar assets binários inclusive em worktree com junction. Licenças MIT/Apache 2.0 junto aos arquivos.
- Nenhum material de amostra foi reaproveitado. Base de testes não representa arte final de cada jogo nem FPS físico. RN-01/E005 e autorização de merge precisam estar satisfeitas antes de promover os recursos.