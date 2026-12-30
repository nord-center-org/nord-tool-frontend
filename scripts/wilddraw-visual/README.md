# Material procedural do Jardim das Ruínas

Grafo autoral do Wilddraw, elaborado no Material Maker (commit bc8ed144), sem textura ou modelo de exemplo. Funciona no WebGL2 do jogo React/Three: o runtime constrói as texturas de cor, altura e aspereza a partir do GLSL exportado, combina ruído periódico por seed (FastNoiseLite 1.1.1), empacota altura/aspereza e reutiliza as texturas nos lotes instanciados de lajes e tijolos do Jardim. Nada muda na colisão, no mapa lógico ou no RNG da partida. O perfil econômico reduz a intensidade do material e elimina o relevo; Canvas mantém seu desenho anterior.

## Reproduzir sem alterar o repositório da ferramenta

1. Monte uma cópia isolada do checkout oficial Material Maker no commit bc8ed144. Godot 4.8 foi utilizado na validação.
2. Copie `wd_export_shader.gd` para a raiz dessa cópia. Abra o grafo `wilddraw-jardim-material.ptex` no editor para trabalhar os canais autorais (wd_debug_cor, wd_debug_altura, wd_debug_aspereza).
3. Importe a cópia com Godot: `godot --headless --path <copia> --editor --import`.
4. Exporte com o gerador oficial: `godot --headless --path <copia> --script res://wd_export_shader.gd -- <grafo.ptex> <export.json>`.
5. Converta somente a interface GLSL e normalize identificadores: `python scripts/wilddraw-visual/converter-material.py <export.json> src/react-app/components/games/jogos/limiar/materiaisWilddraw`. O resultado deve reproduzir os três shaders para o mesmo grafo e versão.
6. Verifique no motor real: mesma seed, bioma, resolução e fase; não confunda a bancada de material com a cena da partida. Confira desktop, retrato, paisagem e fallback Canvas. Meça chamadas, triângulos e custo de quadro; não afirme FPS de aparelho real a partir de SwiftShader.

A licença MIT do código gerado pelo Material Maker está ao lado dos shaders. FastNoiseLite é uma dependência NPM fixada; o jogo não baixa materiais de CDN. Os assets não incluem imagens exportadas.

## Efeitos de partículas — Effekseer

- Runtime WebGL oficial 1.80.8 fixado no pacote local `vendor/effekseer/nordgames-effekseer-runtime-1.80.8.tgz`, com integridade no lockfile, licença MIT e proveniência dos três arquivos de runtime dentro do pacote. Sem CDN, amostras, texturas externas ou efeitos de terceiros.
- Projeto original `effekseer/impacto-critico-flecha.efkproj`, com anel, fagulhas afiladas e fragmentos ocres; pode ser inspecionado no editor oficial.
- Para reproduzir, use o SDK .NET 9 e o editor oficial 1.80.8: `dotnet build scripts/wilddraw-visual/effekseer/WilddrawEffect.csproj -p:EffekseerEditorDir=<bin-do-editor>`. Execute o DLL passando o diretório bin e o caminho de saída .efkproj. Depois exporte pelo editor (CLI `-cui -in <projeto.efkproj> -o <saida.efkefc> -e <saida.efk>`). O jogo usa o .efk original em `vfxWilddraw`.
- O impacto provém do evento crítico emitido pelo motor real. Perfis médio/alto limitam os handles ativos; econômico e Canvas mantêm a alternativa original. O WebGL reutiliza o contexto existente e restaura o estado de renderização.
- Antes de propagar para outras habilidades, confira quadro real de impacto em desktop e mobile, tempo de frame e fallback, ausência de duplicação/crescimento de recursos, e reset do mapa. Não use amostras do runtime como assets do jogo.

- Projeto original de saque `effekseer-loot/saque-aurora.efkproj`: mesmo fluxo de exportacao oficial, sem imagens externas. Motes e fios ascendentes coloridos pela raridade real; cota 2/1/0, sem retirar o bau ou halo do chao. Compartilha o contexto com os criticos, para ao coletar ou descarregar o mapa.
- O runtime desenha por ultimo; a restauracao automatica de estado GL foi desligada conforme a API oficial recomenda para desempenho, pois Three executa resetState apos init e em finally apos draw. Validar quadros posteriores ao saque/impacto e fallback, sem alterar a logica do motor.

- Projeto original de impacto Fragmento Cadente: "effekseer-meteor/meteoro-impacto.efkproj". Use o mesmo SDK .NET 9/editor 1.80.8 e a exportacao acima. Contato com o solo aciona uma onda quente, fagulhas balisticas, cinzas e pulso de luz. Sem assets externos; somente um novo evento real por vez nos perfis alto/equilibrado. Reutiliza o contexto dos criticos/saques, respeita limites e nao interfere em dano, RNG ou replay. Perfis economico e Canvas mantem os efeitos anteriores. Confira o alvo real e a alternativa sem o binario, com a mesma seed, em desktop e mobile.
