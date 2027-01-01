# Materiais NordGames — E016

Sete grafos originais: madeira (veios direcionais), couro (grão fino), tecido (trama), metal (anisotropia), pedra (facetas), vidro (reflexo/transparência) e água (wavelets). Gerados no Material Maker oficial fixado em `bc8ed144edba4229d50913ad485664b7bc40b6af`, sem imagens, texturas externas ou projetos de exemplo. Licença MIT do código de shader em `src/react-app/components/games/render/materiais/LICENSE-MaterialMaker.txt`. Os 21 canais (cor, altura, aspereza) mantêm expressões do grafo; `converter.py` adapta entrada/saída e tipos explícitos GLSL ES (`pow(2.0,...)` e wavelet), normaliza IDs e deduplica o código comum. A paleta sRGB é decodificada para armazenamento linear antes da amostragem, e RepeatWrapping/filtros são configurados antes de alocar o framebuffer.

## Reproduzir

1. `python scripts/nordgames-material/gerar-grafos.py` cria os sete `.ptex`.
2. Use cópia isolada de Material Maker no commit indicado, Godot 4.8 e `exportar.gd` copiado na raiz da cópia. Importar com `godot --headless --path <copia> --editor --import` quando necessário.
3. Para cada grafo, `godot --headless --path <copia> --script res://exportar.gd -- <grafo.ptex> <temporario/nome.json>`.
4. `python scripts/nordgames-material/converter.py <temporario> src/react-app/components/games/render/materiais/materialMakerNord.generated.ts`.
5. `criarMaterialNord(renderer,tipo,nivel,semente)` cria mapas no mesmo WebGL, com limites 64/128/256/512; reutilizar o handle nas peças da mesma identidade e chamar `destruir()` ao sair. Falha de WebGL usa mapas CPU originais de `materiais.ts`. Não introduzir rede/CDN nem alterar colisão ou lógica para trocar a aparência.

A bancada local comparou duas sementes de cada material em desktop e mobile simulado SwiftShader; 7/7 passaram no caminho Material Maker, texturas 4→7→4 e fallback CPU sem vazamento. Não equivale a FPS físico, material final de cada jogo ou validação no Develop. A composição das superfícies, UVs, relevo e acabamento de cada jogo ainda serão conferidos por unidade.