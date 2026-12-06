# Núcleo Play!.js

Runtime oficial **0.77-17-g1f272327** (fonte:
[1f27232772e484bfb79364b751b84f41f4c87481](https://github.com/jpd002/Play-/tree/1f27232772e484bfb79364b751b84f41f4c87481)).
Snapshot obtido em 2026-12-06, sem ROM, ISO, BIOS externa, mídia ou instalador.
WebAssembly oficial, HTTP Last-Modified 2026-10-26.

| Arquivo | Origem HTTPS | SHA-256 oficial |
|---|---|---|
| Play.js | https://playjs.purei.org/Play.js | 5599ff16ae5e3534f9b779736aedfa20661821d57be7f03e587e31ef8d090317 |
| Play.wasm | https://playjs.purei.org/Play.wasm | fb6788e6baa1a7e7af90cb2b8395d91d34d0f2d38d1887610c45fc6e2b149edd |

O WASM local é idêntico ao oficial. O JavaScript distribuído tem **SHA-256
c4be1ce908181d7ab21aa7e4bd5c046a739239018b4e659ef57cc33526879224**:
o script `scripts/preparar-play-ps2.mjs` verifica o hash oficial e substitui apenas
o invocador Embind de funções JS dinâmicas por closures estáticas. Assim o
player mantém CSP que permite WebAssembly, mas não a avaliação de strings JS.
A porta só usa bindings síncronos. Licença em [LICENSE.txt](LICENSE.txt).

O snapshot não foi recompilado localmente a partir da fonte. Não atualizar
automaticamente a partir dos URLs não versionados: revisar a origem,
recalcular os hashes e repetir o diagnóstico. O alvo de uma futura compilação
auditável é Emscripten com `-sDYNAMIC_EXECUTION=0`.
