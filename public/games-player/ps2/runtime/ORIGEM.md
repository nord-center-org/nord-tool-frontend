# Núcleo Play!.js

Base oficial **Play! 0.77-17-g1f272327**,
[1f27232772e484bfb79364b751b84f41f4c87481](https://github.com/jpd002/Play-/tree/1f27232772e484bfb79364b751b84f41f4c87481);
compilação NordTool, sem ROM, ISO, BIOS externa ou mídia.

- Emscripten **4.0.1**, versão do workflow upstream em .github/workflows/build-js.yaml.
- Patch auditável: qa/games-emulacao/play-ps2-state.patch; reprodução: qa/games-emulacao/build-play-ps2-state.py.
- O patch expõe de modo assíncrono o salvamento e a restauração nativos da VM em um ZIP temporário fixo, sem bloquear a linha principal do navegador.
- O núcleo é compilado com -sDYNAMIC_EXECUTION=0. O player continua usando a CSP de produção com wasm-unsafe-eval, sem unsafe-eval JavaScript.
- Licença original em [LICENSE.txt](LICENSE.txt). O script scripts/preparar-play-ps2.mjs serve apenas para reproduzir o *snapshot legado* anterior, não este núcleo.

| Arquivo | SHA-256 |
| --- | --- |
| Play.js | 45445545f6334723ada7b35233b4d0fe894057de7deb4aecb74a1359e62b8d25 |
| Play.wasm | 81f8504e61580166cc390e4b377a53364c9381882a78625bda77fbf00f01dfcb |

QA utiliza a ISO diagnóstica gerada pelo próprio repositório. Foi verificado no navegador que o contador da CPU Emotion Engine avança, retrocede ao carregar e volta a avançar sem reiniciar ou aba adicional.
